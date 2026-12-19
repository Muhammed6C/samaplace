import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Installment } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { useOccupantsLeases } from '@modules/occupants-leases/application/useOccupantsLeases';
import { computeRemainingInstallmentFcfa } from '@modules/occupants-leases/domain/installment-balance';
import {
  computePaymentReminders,
  type PaymentReminder,
} from '@modules/occupants-leases/domain/payment-reminders';
import {
  getActiveJoinedSpaceId,
  listJoinedSpaces,
  setActiveJoinedSpaceId,
  type JoinedSpace,
} from '@modules/occupants-leases/infrastructure/local-space-invite.adapter';
import {
  getClaimedInstallmentIds,
} from '@modules/occupants-leases/infrastructure/local-payment-claim.adapter';
import { leasesFr, leasesWo } from '@modules/occupants-leases/i18n/dictionaries';
import { JoinSpaceForm } from '@modules/occupants-leases/ui/JoinSpaceForm';
import { OccupantIncidentPanel } from '@modules/occupants-leases/ui/OccupantIncidentPanel';
import { PaymentClaimForm } from '@modules/occupants-leases/ui/PaymentClaimForm';
import { SpaceSwitcher } from '@modules/occupants-leases/ui/SpaceSwitcher';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  List,
  ListItem,
  Message,
  formatMontant,
} from '@shared/design-system';

type BadgeStatut = 'paye' | 'attente' | 'retard' | 'nouveau';

function mapStatusToBadge(
  status: Installment['status'],
  dueDate: string,
  t: typeof leasesFr,
): { statut: BadgeStatut; label: string } {
  if (status === 'PAID') {
    return { statut: 'paye', label: t.statusPaid };
  }
  const today = new Date().toISOString().slice(0, 10);
  if (status === 'OVERDUE' || dueDate < today) {
    return { statut: 'retard', label: t.statusOverdue };
  }
  if (status === 'PENDING' && dueDate > today) {
    return { statut: 'nouveau', label: t.statusUpcoming };
  }
  return { statut: 'attente', label: t.statusDue };
}

function formatReminderText(reminder: PaymentReminder, t: typeof leasesFr): string {
  const amount = formatMontant(reminder.remainingAmountFcfa);
  const periodWithSpace = reminder.spaceLabel
    ? `${reminder.periodLabel} · ${reminder.spaceLabel}`
    : reminder.periodLabel;
  if (reminder.kind === 'OVERDUE') {
    return t.reminderOverdueBody
      .replace('{{period}}', periodWithSpace)
      .replace('{{amount}}', amount)
      .replace('{{days}}', String(reminder.daysOverdue));
  }
  if (reminder.daysUntilDue === 0) {
    return t.reminderDueTodayBody
      .replace('{{period}}', periodWithSpace)
      .replace('{{amount}}', amount);
  }
  return t.reminderDueSoonBody
    .replace('{{period}}', periodWithSpace)
    .replace('{{amount}}', amount)
    .replace('{{days}}', String(reminder.daysUntilDue))
    .replace('{{date}}', reminder.dueDate);
}

export function OccupantBalancePage({ ctx }: { ctx: ExecutionContext }) {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const isOccupantView = useAuthStore((s) => s.session?.user.role === 'OCCUPANT');
  const [joinedSpaces, setJoinedSpaces] = useState<JoinedSpace[]>(() =>
    listJoinedSpaces(ctx.actorUserId),
  );
  const [activeSpaceId, setActiveSpaceId] = useState<string | null>(() =>
    getActiveJoinedSpaceId(ctx.actorUserId),
  );
  const effectiveTenantId = isOccupantView ? (activeSpaceId ?? ctx.tenantId) : ctx.tenantId;
  const effectiveCtx = useMemo(
    () => ({ ...ctx, tenantId: effectiveTenantId }),
    [ctx, effectiveTenantId],
  );
  const { listInstallments, listLeases, listSpaces } = useOccupantsLeases(effectiveCtx);
  const [items, setItems] = useState<Installment[]>([]);
  const [spaceLabelByLeaseId, setSpaceLabelByLeaseId] = useState<Map<string, string>>(() => new Map());
  const [spaceIdByLeaseId, setSpaceIdByLeaseId] = useState<Map<string, string>>(() => new Map());
  const [claimedIds, setClaimedIds] = useState<Set<string>>(() =>
    getClaimedInstallmentIds(ctx.actorUserId, effectiveTenantId),
  );
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [showIncidentPanel, setShowIncidentPanel] = useState(false);
  const [loading, setLoading] = useState(true);

  const t = i18n.language === 'wo' ? leasesWo : leasesFr;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setItems([]);
    setSpaceLabelByLeaseId(new Map());
    setSpaceIdByLeaseId(new Map());
    setClaimedIds(getClaimedInstallmentIds(ctx.actorUserId, effectiveTenantId));
    setShowClaimForm(false);
    setShowIncidentPanel(false);
    void Promise.all([listInstallments(), listLeases(), listSpaces()]).then(
      ([installmentsData, leasesData, spacesData]) => {
        if (!active) return;
        const spaceById = new Map(spacesData.map((s) => [s.id, s]));
        const leaseMap = new Map<string, string>();
        const leaseSpaceIdMap = new Map<string, string>();
        for (const lease of leasesData) {
          leaseSpaceIdMap.set(lease.id, lease.spaceId);
          const space = spaceById.get(lease.spaceId);
          if (space) {
            leaseMap.set(lease.id, `${space.code} (${space.category})`);
          }
        }
        setSpaceLabelByLeaseId(leaseMap);
        setSpaceIdByLeaseId(leaseSpaceIdMap);
        setItems(installmentsData);
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [effectiveTenantId]);

  function handleSelectSpace(tenantId: string) {
    setActiveJoinedSpaceId(ctx.actorUserId, tenantId);
    setActiveSpaceId(tenantId);
  }

  function handleSpaceJoined(space: JoinedSpace) {
    setJoinedSpaces(listJoinedSpaces(ctx.actorUserId));
    setActiveJoinedSpaceId(ctx.actorUserId, space.tenantId);
    setActiveSpaceId(space.tenantId);
    setShowJoinForm(false);
  }

  const currentInstallment = useMemo(() => {
    if (items.length === 0) return null;
    const unpaid = items.find((i) => i.status !== 'PAID');
    return unpaid ?? items[0];
  }, [items]);

  const reminders = useMemo(
    () => computePaymentReminders(items, new Date(), claimedIds, spaceLabelByLeaseId),
    [items, claimedIds, spaceLabelByLeaseId],
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-lg space-y-6 p-4">
        <p className="text-[17px] text-encre-douce">{t.loading}</p>
      </div>
    );
  }

  if (!currentInstallment) {
    return (
      <div className="mx-auto max-w-lg space-y-6 p-4">
        {isOccupantView && (
          <SpaceSwitcher
            spaces={joinedSpaces}
            activeTenantId={effectiveTenantId}
            onSelectSpace={handleSelectSpace}
            onAddSpace={() => setShowJoinForm((prev) => !prev)}
          />
        )}
        <EmptyState icone="biens" titre={t.emptyTitle} texte={t.emptyDescription} />
        {isOccupantView && (joinedSpaces.length === 0 || showJoinForm) && (
          <JoinSpaceForm actorUserId={ctx.actorUserId} onJoined={handleSpaceJoined} />
        )}
      </div>
    );
  }

  const remainingAmount = computeRemainingInstallmentFcfa(currentInstallment);
  const currentBadge = mapStatusToBadge(currentInstallment.status, currentInstallment.dueDate, t);
  const currentSpaceLabel = spaceLabelByLeaseId.get(currentInstallment.leaseId);
  const currentSpaceId = spaceIdByLeaseId.get(currentInstallment.leaseId) ?? effectiveTenantId ?? '';
  const isCurrentClaimed = claimedIds.has(currentInstallment.id);
  const canPay = currentInstallment.status !== 'PAID' && remainingAmount > 0;

  return (
    <div className="mx-auto max-w-lg space-y-6 p-4 pb-nav">
      <header className="space-y-1">
        <h1 className="text-[28px] leading-[34px] font-bold text-primaire">{t.portalTitle}</h1>
        <p className="text-[16px] leading-[24px] text-encre-douce">{t.portalSubtitle}</p>
      </header>

      {isOccupantView && (
        <SpaceSwitcher
          spaces={joinedSpaces}
          activeTenantId={effectiveTenantId}
          onSelectSpace={handleSelectSpace}
          onAddSpace={() => setShowJoinForm(true)}
        />
      )}

      {isOccupantView && (joinedSpaces.length === 0 || showJoinForm) && (
        <div className="space-y-3">
          <JoinSpaceForm actorUserId={ctx.actorUserId} onJoined={handleSpaceJoined} />
          {joinedSpaces.length > 0 && (
            <Button variante="discret" taille="compact" onClick={() => setShowJoinForm(false)}>
              {t.hideAddSpaceAction}
            </Button>
          )}
        </div>
      )}

      {isOccupantView && reminders.length > 0 && (
        <div className="space-y-3">
          {reminders.map((reminder) => {
            const isOverdue = reminder.kind === 'OVERDUE';
            return (
              <div
                key={reminder.installmentId}
                role={isOverdue ? 'alert' : 'status'}
              >
                <Message
                  ton={isOverdue ? 'erreur' : 'attente'}
                  titre={
                    <span className="flex flex-wrap items-center gap-2">
                      <Icon nom="rappel" className="h-5 w-5 shrink-0" />
                      <span>{isOverdue ? t.reminderOverdueTitle : t.reminderDueSoonTitle}</span>
                      <Badge statut={isOverdue ? 'retard' : 'attente'}>
                        {isOverdue ? t.statusOverdue : t.statusDue}
                      </Badge>
                    </span>
                  }
                >
                  <span className="tabular-nums">{formatReminderText(reminder, t)}</span>
                </Message>
              </div>
            );
          })}
        </div>
      )}

      <Card className="space-y-5 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[16px] font-medium text-encre-douce">
              {currentSpaceLabel ? `${t.rentDueLabel} · ${currentSpaceLabel}` : t.rentDueLabel}
            </p>
            <p className="text-[40px] leading-[44px] font-extrabold tabular-nums text-primaire">
              {formatMontant(remainingAmount)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge statut={currentBadge.statut}>{currentBadge.label}</Badge>
            {isOccupantView && isCurrentClaimed && (
              <Badge statut="attente">{t.claimPendingBadge}</Badge>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-[16px] bg-fond p-4">
          <div className="space-y-0.5">
            <p className="text-[14px] font-semibold text-encre-douce">{t.dueDateLabel}</p>
            <p className="text-[17px] font-semibold tabular-nums text-encre">
              {currentInstallment.dueDate}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[14px] font-semibold text-encre-douce">{t.spacePeriodLabel}</p>
            <p className="text-[17px] font-semibold text-encre">{currentInstallment.periodLabel}</p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-bordure pt-3 text-[16px]">
          <span className="flex items-center gap-2 text-encre-douce">
            <Icon nom="biens" className="h-5 w-5 text-primaire" />
            {t.spacePaidLabel}
          </span>
          <span className="font-bold tabular-nums text-encre">
            {formatMontant(currentInstallment.paidAmountFcfa)}
          </span>
        </div>

        {isOccupantView && canPay && (
          <div className="space-y-3">
            <Button
              variante="primaire"
              icone="payer"
              onClick={() => navigate('/portal/pay')}
            >
              {t.payRentAction}
            </Button>
            {!isCurrentClaimed && (
              <Button
                variante="secondaire"
                taille="compact"
                icone="securite"
                onClick={() => setShowClaimForm((prev) => !prev)}
              >
                {showClaimForm ? t.claimCloseAction : t.claimOpenAction}
              </Button>
            )}
          </div>
        )}
      </Card>

      {isOccupantView && showClaimForm && effectiveTenantId && canPay && !isCurrentClaimed && (
        <PaymentClaimForm
          actorUserId={ctx.actorUserId}
          tenantId={effectiveTenantId}
          installmentId={currentInstallment.id}
          onSubmitted={() => {
            setClaimedIds(getClaimedInstallmentIds(ctx.actorUserId, effectiveTenantId));
            setShowClaimForm(false);
          }}
        />
      )}

      <Message ton="info" titre={t.privacyTitle}>
        {t.privacyNotice}
      </Message>

      {isOccupantView && effectiveTenantId && (
        <div className="space-y-4">
          <Button
            variante="secondaire"
            taille="compact"
            icone="signaler"
            onClick={() => setShowIncidentPanel((prev) => !prev)}
          >
            {showIncidentPanel ? t.incidentCloseAction : t.incidentOpenAction}
          </Button>
          {showIncidentPanel && (
            <OccupantIncidentPanel ctx={effectiveCtx} spaceId={currentSpaceId} />
          )}
        </div>
      )}

      {items.length > 1 && (
        <List titre={t.historyTitle}>
          {items.map((inst) => {
            const badge = mapStatusToBadge(inst.status, inst.dueDate, t);
            const rest = computeRemainingInstallmentFcfa(inst);
            const itemSpace = spaceLabelByLeaseId.get(inst.leaseId);
            return (
              <ListItem
                key={inst.id}
                nom={itemSpace ? `${inst.periodLabel} · ${itemSpace}` : inst.periodLabel}
                sousTitre={`${t.dueDateLabel} : ${inst.dueDate}`}
                debut={<Icon nom="recu" className="h-5 w-5 text-primaire" />}
                montant={rest}
                statut={badge.statut}
              />
            );
          })}
        </List>
      )}
    </div>
  );
}
