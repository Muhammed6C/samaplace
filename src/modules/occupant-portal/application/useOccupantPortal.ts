import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AuthSession,
  BillingRule,
  Incident,
  Installment,
  Lease,
  MobileMoneyProvider,
  Occupant,
  PaymentIntent,
  Receipt,
  Site,
  Space,
  Zone,
} from '@core/contracts/domain-types';
import type {
  ExecutionContext,
  IncidentPort,
  OccupantLeasePort,
  PaymentPort,
  SetupPort,
} from '@core/contracts/ports';
import { buildPaymentIdempotencyKey, generateAttemptNonce } from '@core/domain-engines/idempotency';
import { useSandboxStore } from '@core/sandbox';
import { findJoinCode, isJoinCodeExpired } from '@modules/occupant-portal/domain/join-code';
import {
  buildInstallmentView,
  buildReminders,
  pickCurrentInstallment,
  type PortalLeaseView,
  type ReminderView,
} from '@modules/occupant-portal/domain/rent-view';
import {
  addJoinedLeaseId,
  readJoinedLeaseIds,
  readSelectedLeaseId,
  writeSelectedLeaseId,
} from '@modules/occupant-portal/infrastructure/portal-store';

/** Ports injectés : en L2, il suffit de fournir les adaptateurs HTTP. */
export interface OccupantPortalPorts {
  leases: OccupantLeasePort;
  payments: PaymentPort;
  incidents: IncidentPort;
  setup: SetupPort;
}

export type PaymentErrorCode =
  | 'DISABLED'
  | 'ALREADY_PAID'
  | 'AMOUNT_TOO_HIGH'
  | 'AMOUNT_INVALID'
  | 'GENERIC';

export interface PaymentState {
  phase: 'idle' | 'submitting' | 'success' | 'pending' | 'error';
  installmentId?: string;
  leaseId?: string;
  provider?: MobileMoneyProvider;
  amountFcfa?: number;
  intent?: PaymentIntent;
  receipt?: Receipt;
  errorCode?: PaymentErrorCode;
}

export type JoinFailure = 'INVALID' | 'ALREADY' | 'NO_OCCUPANT';
export type JoinResult = { ok: true; leaseId: string } | { ok: false; reason: JoinFailure };

export type ReportFailure = 'OFFLINE' | 'GENERIC';
export type ReportResult = { ok: true; incidentId: string } | { ok: false; reason: ReportFailure };

interface RawData {
  occupants: Occupant[];
  leases: Lease[];
  installments: Installment[];
  spaces: Space[];
  sites: Site[];
  zones: Zone[];
  billingRule: BillingRule | null;
  intents: PaymentIntent[];
  receipts: Receipt[];
  incidents: Incident[];
  paymentsEnabled: boolean;
}

interface UseOccupantPortalArgs {
  session: AuthSession;
  ctx: ExecutionContext;
  ports: OccupantPortalPorts;
}

const NO_REMINDERS: ReminderView[] = [];
const NO_RECEIPTS: Receipt[] = [];
const NO_INCIDENTS: Incident[] = [];
const NO_INTENTS: PaymentIntent[] = [];

function isOfflineError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : '';
  return message.includes('NETWORK_OFFLINE') || message.toLowerCase().includes('network');
}

function readPaymentErrorCode(rawMessage: string): PaymentErrorCode {
  if (rawMessage.includes('désactivés')) return 'DISABLED';
  if (rawMessage.includes('déjà soldée')) return 'ALREADY_PAID';
  if (rawMessage.includes('dépasse')) return 'AMOUNT_TOO_HIGH';
  if (rawMessage.includes('plus grand que 0')) return 'AMOUNT_INVALID';
  return 'GENERIC';
}

export function useOccupantPortal({ session, ctx, ports }: UseOccupantPortalArgs) {
  const userId = session.user.id;
  const tenantId = ctx.tenantId;
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;

  const [data, setData] = useState<RawData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [joinedIds, setJoinedIds] = useState<string[]>(() => readJoinedLeaseIds(userId));
  const [preferredLeaseId, setPreferredLeaseId] = useState<string | null>(() => readSelectedLeaseId(userId));
  const [payment, setPayment] = useState<PaymentState>({ phase: 'idle' });

  const refresh = useCallback(() => setReloadTick((value) => value + 1), []);
  const resetPayment = useCallback(() => setPayment({ phase: 'idle' }), []);

  // Changement de personne connectée : on relit ses espaces et on repart d'un paiement neutre.
  useEffect(() => {
    setJoinedIds(readJoinedLeaseIds(userId));
    setPreferredLeaseId(readSelectedLeaseId(userId));
    setPayment({ phase: 'idle' });
  }, [userId]);

  useEffect(() => {
    if (!tenantId) {
      setData(null);
      setLoading(false);
      return;
    }
    let active = true;
    setLoadError(null);
    const c = ctxRef.current;

    void Promise.all([
      ports.leases.listOccupants(c),
      ports.leases.listLeases(c),
      ports.leases.listInstallments(c),
      ports.setup.listSpaces(c),
      ports.setup.listSites(c),
      ports.setup.listZones(c),
      ports.setup.getBillingRule(c),
      ports.payments.listPaymentIntents(c),
      ports.payments.listReceipts(c),
      ports.incidents.listIncidents(c),
      ports.payments.canInitiatePayments(c),
    ])
      .then(([occupants, leases, installments, spaces, sites, zones, billingRule, intents, receipts, incidents, paymentsEnabled]) => {
        if (!active) return;
        setData({ occupants, leases, installments, spaces, sites, zones, billingRule, intents, receipts, incidents, paymentsEnabled });
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : 'LOAD_ERROR');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tenantId, userId, reloadTick, ports]);

  const occupant = useMemo<Occupant | null>(() => {
    if (!data) return null;
    const digits = session.user.phone.replace(/\D/g, '');
    return data.occupants.find((candidate) => candidate.phone.replace(/\D/g, '') === digits) ?? null;
  }, [data, session.user.phone]);

  const occupantIds = useMemo(() => {
    if (!data) return new Set<string>();
    const digits = session.user.phone.replace(/\D/g, '');
    return new Set(data.occupants.filter((candidate) => candidate.phone.replace(/\D/g, '') === digits).map((candidate) => candidate.id));
  }, [data, session.user.phone]);

  const myLeases = useMemo<Lease[]>(() => {
    if (!data || occupantIds.size === 0) return [];
    return data.leases.filter((lease) => occupantIds.has(lease.occupantId) && lease.status === 'ACTIVE');
  }, [data, occupantIds]);

  const spaceViews = useMemo<PortalLeaseView[]>(() => {
    if (!data || !occupant) return [];
    const now = new Date();
    const spacesById = new Map(data.spaces.map((space) => [space.id, space]));
    const sitesById = new Map(data.sites.map((site) => [site.id, site]));
    const zonesById = new Map(data.zones.map((zone) => [zone.id, zone]));
    const sortedReceipts = [...data.receipts].sort((a, b) => Date.parse(b.issuedAt) - Date.parse(a.issuedAt));
    const latestReceiptByInstallment = new Map<string, Receipt>();
    for (const receipt of sortedReceipts) {
      if (!latestReceiptByInstallment.has(receipt.installmentId)) {
        latestReceiptByInstallment.set(receipt.installmentId, receipt);
      }
    }

    const views: PortalLeaseView[] = [];
    for (const lease of myLeases) {
      const space = spacesById.get(lease.spaceId);
      if (!space || space.archivedAt) continue;

      const installments = data.installments
        .filter((inst) => inst.leaseId === lease.id)
        .map((inst) => buildInstallmentView(inst, now));
      const installmentIds = new Set(installments.map((view) => view.installment.id));
      const receipts = sortedReceipts.filter((receipt) => installmentIds.has(receipt.installmentId));
      const current = pickCurrentInstallment(installments);
      const currentReceipt = current ? latestReceiptByInstallment.get(current.installment.id) ?? null : null;
      const zone = zonesById.get(space.zoneId) ?? null;
      const site = zone ? sitesById.get(zone.siteId) ?? null : null;

      views.push({
        lease,
        space,
        site,
        zone,
        installments,
        current,
        currentReceipt,
        receipts,
        reminders: buildReminders(installments, now),
      });
    }
    views.sort((a, b) => a.space.code.localeCompare(b.space.code, 'fr'));
    return views;
  }, [data, occupant, myLeases, joinedIds]);

  const selectedLeaseId = useMemo(() => {
    if (preferredLeaseId && spaceViews.some((view) => view.lease.id === preferredLeaseId)) {
      return preferredLeaseId;
    }
    return spaceViews[0]?.lease.id ?? null;
  }, [preferredLeaseId, spaceViews]);

  const selectedView = useMemo(
    () => spaceViews.find((view) => view.lease.id === selectedLeaseId) ?? null,
    [spaceViews, selectedLeaseId]
  );

  // Si l'espace mémorisé a disparu (ou avant le premier choix), on persiste le premier espace.
  useEffect(() => {
    if (selectedLeaseId && selectedLeaseId !== preferredLeaseId) {
      setPreferredLeaseId(selectedLeaseId);
      writeSelectedLeaseId(userId, selectedLeaseId);
    }
  }, [selectedLeaseId, preferredLeaseId, userId]);

  const incidents = useMemo<Incident[]>(() => {
    if (!data || !selectedView) return NO_INCIDENTS;
    return data.incidents
      .filter(
        (incident) => incident.spaceId === selectedView.space.id && incident.reporterUserId === userId
      )
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }, [data, selectedView, userId]);

  const currentInstallmentId = selectedView?.current?.installment.id ?? null;

  const pendingIntent = useMemo<PaymentIntent | null>(() => {
    if (!data || !currentInstallmentId) return null;
    const candidates = data.intents
      .filter(
        (intent) =>
          intent.installmentId === currentInstallmentId &&
          (intent.status === 'INITIATED' || intent.status === 'PENDING_24H')
      )
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return candidates[0] ?? null;
  }, [data, currentInstallmentId]);

  const hasPendingPayment = useMemo(() => {
    if (selectedView?.current?.status === 'PAID') return false;
    if (pendingIntent) return true;
    return payment.phase === 'pending' && payment.installmentId === currentInstallmentId;
  }, [selectedView, pendingIntent, payment.phase, payment.installmentId, currentInstallmentId]);

  const selectSpace = useCallback(
    (leaseId: string) => {
      setPreferredLeaseId(leaseId);
      writeSelectedLeaseId(userId, leaseId);
      setPayment({ phase: 'idle' });
    },
    [userId]
  );

  const joinWithCode = useCallback(
    (rawCode: string): JoinResult => {
      const c = ctxRef.current;
      if (!occupant) return { ok: false, reason: 'NO_OCCUPANT' };

      const target = findJoinCode(rawCode);
      const targetOccupant = data?.occupants.find((candidate) => candidate.id === target?.occupantId);
      if (
        !target ||
        isJoinCodeExpired(target) ||
        !targetOccupant ||
        targetOccupant.phone.replace(/\D/g, '') !== occupant.phone.replace(/\D/g, '') ||
        target.tenantId !== c.tenantId
      ) {
        return { ok: false, reason: 'INVALID' };
      }
      if (!myLeases.some((lease) => lease.id === target.leaseId)) {
        return { ok: false, reason: 'INVALID' };
      }
      if (joinedIds.includes(target.leaseId)) {
        setPreferredLeaseId(target.leaseId);
        writeSelectedLeaseId(userId, target.leaseId);
        setPayment({ phase: 'idle' });
        return { ok: true, leaseId: target.leaseId };
      }

      const next = addJoinedLeaseId(userId, target.leaseId);
      setJoinedIds(next);
      setPreferredLeaseId(target.leaseId);
      writeSelectedLeaseId(userId, target.leaseId);
      setPayment({ phase: 'idle' });
      return { ok: true, leaseId: target.leaseId };
    },
    [data, occupant, myLeases, joinedIds, userId]
  );

  const pay = useCallback(
    async (input: { amountFcfa: number; provider: MobileMoneyProvider; payerPhone?: string }) => {
      const c = ctxRef.current;
      const view = selectedView;
      const current = view?.current;
      if (!view || !current || !occupant) return;

      const payerPhone = (input.payerPhone ?? occupant.phone).trim() || occupant.phone;
      const amount = input.amountFcfa;
      if (!Number.isInteger(amount) || amount <= 0) {
        setPayment({
          phase: 'error',
          installmentId: current.installment.id,
          leaseId: view.lease.id,
          provider: input.provider,
          amountFcfa: amount,
          errorCode: 'AMOUNT_INVALID',
        });
        return;
      }

      setPayment({
        phase: 'submitting',
        installmentId: current.installment.id,
        leaseId: view.lease.id,
        provider: input.provider,
        amountFcfa: amount,
      });

      try {
        const idempotencyKey = buildPaymentIdempotencyKey(
          c.tenantId ?? 'tenant',
          current.installment.id,
          generateAttemptNonce()
        );
        const intent = await ports.payments.initiatePayment(c, {
          installmentId: current.installment.id,
          provider: input.provider,
          payerPhone,
          amountFcfa: amount,
          idempotencyKey,
          initiatedByRole: session.user.role,
        });

        if (intent.status === 'SUCCEEDED') {
          const receipts = await ports.payments.listReceipts(c, current.installment.id);
          const receipt = receipts.find((item) => item.paymentIntentId === intent.id);
          setPayment({
            phase: 'success',
            installmentId: current.installment.id,
            leaseId: view.lease.id,
            provider: input.provider,
            amountFcfa: amount,
            intent,
            receipt,
          });
        } else if (intent.status === 'FAILED') {
          setPayment({
            phase: 'error',
            installmentId: current.installment.id,
            leaseId: view.lease.id,
            provider: input.provider,
            amountFcfa: amount,
            intent,
            errorCode: 'GENERIC',
          });
        } else {
          setPayment({
            phase: 'pending',
            installmentId: current.installment.id,
            leaseId: view.lease.id,
            provider: input.provider,
            amountFcfa: amount,
            intent,
          });
        }
        refresh();
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : '';
        if (isOfflineError(error) || message.includes('Double clic')) {
          // Réseau coupé avant confirmation : l'utilisateur ne doit pas repayer.
          setPayment({
            phase: 'pending',
            installmentId: current.installment.id,
            leaseId: view.lease.id,
            provider: input.provider,
            amountFcfa: amount,
          });
        } else {
          setPayment({
            phase: 'error',
            installmentId: current.installment.id,
            leaseId: view.lease.id,
            provider: input.provider,
            amountFcfa: amount,
            errorCode: readPaymentErrorCode(message),
          });
        }
        refresh();
      }
    },
    [occupant, ports, refresh, selectedView, session.user.role]
  );

  /**
   * Vérifie un paiement en attente. En L1, le webhook différé est rejoué :
   * le bac à sable décide d'un succès (ou d'un échec s'il est réglé sur FAILED).
   */
  const refreshPending = useCallback(async () => {
    const c = ctxRef.current;
    const view = selectedView;
    const installmentId = view?.current?.installment.id;
    if (!view || !installmentId) return;

    if (!pendingIntent) {
      // Panne réseau avant création : rien n'a été débité, on rend la main.
      setPayment({ phase: 'idle' });
      refresh();
      return;
    }

    try {
      const configuredOutcome = useSandboxStore.getState().nextWebhookOutcome;
      const outcome = configuredOutcome === 'FAILED' ? 'FAILED' : 'SUCCESS';
      const settled = await ports.payments.simulateWebhook(c, pendingIntent.id, outcome);
      if (settled.status === 'SUCCEEDED') {
        const receipts = await ports.payments.listReceipts(c, installmentId);
        const receipt = receipts.find((item) => item.paymentIntentId === settled.id);
        setPayment({
          phase: 'success',
          installmentId,
          leaseId: view.lease.id,
          provider: settled.provider,
          amountFcfa: settled.principalFcfa,
          intent: settled,
          receipt,
        });
      } else if (settled.status === 'FAILED') {
        setPayment({
          phase: 'error',
          installmentId,
          leaseId: view.lease.id,
          provider: settled.provider,
          amountFcfa: settled.principalFcfa,
          intent: settled,
          errorCode: 'GENERIC',
        });
      } else {
        setPayment({
          phase: 'pending',
          installmentId,
          leaseId: view.lease.id,
          provider: settled.provider,
          amountFcfa: settled.principalFcfa,
          intent: settled,
        });
      }
    } catch (error: unknown) {
      if (!isOfflineError(error)) {
        setPayment({
          phase: 'pending',
          installmentId,
          leaseId: view.lease.id,
          amountFcfa: view.current?.remainingFcfa,
        });
      }
    }
    refresh();
  }, [pendingIntent, ports, refresh, selectedView]);

  const submitReport = useCallback(
    async (input: { description: string; photo: Blob | null }): Promise<ReportResult> => {
      const c = ctxRef.current;
      const view = selectedView;
      if (!view) return { ok: false, reason: 'GENERIC' };
      try {
        const incident = await ports.incidents.createIncident(
          c,
          {
            spaceId: view.space.id,
            reporterUserId: userId,
            category: 'INFRASTRUCTURE',
            description: input.description.trim(),
          },
          input.photo ?? undefined
        );
        refresh();
        return { ok: true, incidentId: incident.id };
      } catch (error: unknown) {
        return { ok: false, reason: isOfflineError(error) ? 'OFFLINE' : 'GENERIC' };
      }
    },
    [ports, refresh, selectedView, userId]
  );

  const updateIncidentStatus = useCallback(
    async (incidentId: string, status: Incident['status']): Promise<boolean> => {
      try {
        await ports.incidents.updateIncidentStatus(ctxRef.current, incidentId, status);
        refresh();
        return true;
      } catch {
        return false;
      }
    },
    [ports, refresh]
  );

  const loadMediaBlob = useCallback(
    async (mediaBlobId: string): Promise<Blob | null> => {
      if (!ports.incidents.getMediaBlob) return null;
      try {
        return await ports.incidents.getMediaBlob(ctxRef.current, mediaBlobId);
      } catch {
        return null;
      }
    },
    [ports]
  );

  return {
    loading,
    loadError,
    refresh,
    occupant,
    spaceViews,
    selectedLeaseId,
    selectedView,
    reminders: selectedView?.reminders ?? NO_REMINDERS,
    receipts: selectedView?.receipts ?? NO_RECEIPTS,
    incidents,
    intents: data?.intents ?? NO_INTENTS,
    paymentsEnabled: data?.paymentsEnabled ?? false,
    feeBp: data?.billingRule?.aggregatorFeePercentBp ?? 100,
    payment,
    hasPendingPayment,
    resetPayment,
    refreshPending,
    selectSpace,
    joinWithCode,
    pay,
    submitReport,
    updateIncidentStatus,
    loadMediaBlob,
  };
}

export type OccupantPortalController = ReturnType<typeof useOccupantPortal>;
