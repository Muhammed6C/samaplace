import { useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  ClipboardCheck,
  MessageSquare,
  Wrench,
} from 'lucide-react';
import type { ExecutionContext } from '@core/contracts/ports';
import { formatLocalizedDate, getActiveLocale } from '@core/i18n';
import {
  Badge,
  Button,
  Card,
  Field,
  Message,
  Modal,
  SelectField,
  Tabs,
  formatMontant,
} from '@shared/design-system';
import {
  loadPaymentClaims,
  loadRepairTickets,
  savePaymentClaims,
  saveRepairTickets,
  type IncidentUrgency,
  type PaymentClaimItem,
  type RepairTicketItem,
  type RepairWorkflowStatus,
} from '../domain/claims-incidents-reminders';
import { OWNER_ICON_BUTTON, OwnerPageHeader } from './OwnerPageHeader';

const URGENCY_BADGE: Record<IncidentUrgency, 'nouveau' | 'attente' | 'retard'> = {
  LOW: 'nouveau',
  MEDIUM: 'nouveau',
  HIGH: 'attente',
  URGENT: 'retard',
};

const REPAIR_STATUS_BADGE: Record<RepairWorkflowStatus, 'retard' | 'attente' | 'nouveau' | 'paye'> = {
  OPEN: 'retard',
  IN_PROGRESS: 'attente',
  AWAITING_CONFIRMATION: 'nouveau',
  RESOLVED: 'paye',
};

const PROVIDER_LABELS: Record<PaymentClaimItem['provider'], string> = {
  WAVE: 'Wave',
  ORANGE_MONEY: 'Orange Money',
  FREE_MONEY: 'Free Money',
};

export interface ProprietaireReclamationsPageProps {
  ctx: ExecutionContext;
}

export function ProprietaireReclamationsPage({ ctx }: ProprietaireReclamationsPageProps) {
  const { t, i18n } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');
  const activeLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();
  const tenantKey = ctx.tenantId ?? 'default';

  const [activeTab, setActiveTab] = useState<'claims' | 'repairs'>('claims');
  const [claims, setClaims] = useState<PaymentClaimItem[]>(() => loadPaymentClaims(tenantKey));
  const [repairs, setRepairs] = useState<RepairTicketItem[]>(() => loadRepairTickets(tenantKey));
  const [urgencyFilter, setUrgencyFilter] = useState<'ALL' | IncidentUrgency>('ALL');
  const [notice, setNotice] = useState<string | null>(null);

  // Modal réponse réclamation (#5)
  const [replyClaim, setReplyClaim] = useState<PaymentClaimItem | null>(null);
  const [claimReplyText, setClaimReplyText] = useState('');

  // Modal suivi réparation (#6)
  const [editRepair, setEditRepair] = useState<RepairTicketItem | null>(null);
  const [repairUrgency, setRepairUrgency] = useState<IncidentUrgency>('MEDIUM');
  const [repairStatus, setRepairStatus] = useState<RepairWorkflowStatus>('IN_PROGRESS');
  const [repairReply, setRepairReply] = useState('');

  const pendingClaimsCount = useMemo(
    () => claims.filter((c) => c.status === 'PENDING').length,
    [claims]
  );

  const openRepairsCount = useMemo(
    () => repairs.filter((r) => r.status !== 'RESOLVED').length,
    [repairs]
  );

  const filteredRepairs = useMemo(() => {
    if (urgencyFilter === 'ALL') return repairs;
    return repairs.filter((r) => r.urgency === urgencyFilter);
  }, [repairs, urgencyFilter]);

  function handleConfirmClaim(claim: PaymentClaimItem) {
    const updated = claims.map((item) =>
      item.id === claim.id
        ? {
            ...item,
            status: 'CONFIRMED' as const,
            resolvedAt: new Date().toISOString(),
          }
        : item
    );
    setClaims(updated);
    savePaymentClaims(tenantKey, updated);
    setNotice(
      t('reclamations.claimConfirmedNotice', {
        name: claim.occupantName,
        ref: claim.reference,
      })
    );
  }

  function handleSubmitClaimReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!replyClaim || !claimReplyText.trim()) return;
    const updated = claims.map((item) =>
      item.id === replyClaim.id
        ? {
            ...item,
            status: 'REJECTED' as const,
            ownerResponse: claimReplyText.trim(),
            resolvedAt: new Date().toISOString(),
          }
        : item
    );
    setClaims(updated);
    savePaymentClaims(tenantKey, updated);
    setNotice(t('reclamations.claimRejectedNotice', { name: replyClaim.occupantName }));
    setReplyClaim(null);
    setClaimReplyText('');
  }

  function openRepairModal(ticket: RepairTicketItem) {
    setEditRepair(ticket);
    setRepairUrgency(ticket.urgency);
    setRepairStatus(ticket.status);
    setRepairReply(ticket.ownerReply ?? '');
  }

  function handleSaveRepair(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editRepair) return;
    const updated = repairs.map((item) =>
      item.id === editRepair.id
        ? {
            ...item,
            urgency: repairUrgency,
            status: repairStatus,
            ownerReply: repairReply.trim() || item.ownerReply,
            occupantConfirmedAt:
              repairStatus === 'RESOLVED' ? new Date().toISOString() : item.occupantConfirmedAt,
          }
        : item
    );
    setRepairs(updated);
    saveRepairTickets(tenantKey, updated);
    setEditRepair(null);
    setNotice(t('reclamations.repairUpdatedNotice'));
  }

  function handleQuickConfirmRepair(ticket: RepairTicketItem) {
    const updated = repairs.map((item) =>
      item.id === ticket.id
        ? {
            ...item,
            status: 'RESOLVED' as const,
            occupantConfirmedAt: new Date().toISOString(),
          }
        : item
    );
    setRepairs(updated);
    saveRepairTickets(tenantKey, updated);
    setNotice(t('reclamations.repairUpdatedNotice'));
  }

  function urgencyLabel(u: IncidentUrgency) {
    if (u === 'URGENT') return t('reclamations.repairUrgencyUrgent');
    if (u === 'HIGH') return t('reclamations.repairUrgencyHigh');
    if (u === 'MEDIUM') return t('reclamations.repairUrgencyMedium');
    return t('reclamations.repairUrgencyLow');
  }

  function repairStatusLabel(s: RepairWorkflowStatus) {
    if (s === 'OPEN') return t('reclamations.repairStatusOpen');
    if (s === 'IN_PROGRESS') return t('reclamations.repairStatusInProgress');
    if (s === 'AWAITING_CONFIRMATION') return t('reclamations.repairStatusAwaiting');
    return t('reclamations.repairStatusResolved');
  }

  return (
    <div className="space-y-6">
      <OwnerPageHeader
        icon={ClipboardCheck}
        title={t('reclamations.title')}
        subtitle={t('reclamations.subtitle')}
      />

      {notice && <Message ton="succes" titre={tCommon('feedback.successTitle')}>{notice}</Message>}

      <Tabs
        label={t('reclamations.title')}
        actif={activeTab}
        onChange={(id) => setActiveTab(id as 'claims' | 'repairs')}
        items={[
          {
            id: 'claims',
            libelle: `${t('reclamations.tabClaims')} (${pendingClaimsCount})`,
            icone: 'accueil',
            contenu: (
              <div className="space-y-3">
                {claims.map((claim) => (
                  <Card
                    key={claim.id}
                    className="flex flex-col gap-4 border border-bordure bg-carte p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-corps-fort font-bold text-primaire">
                          {claim.occupantName} · {claim.spaceCode}
                        </p>
                        <Badge
                          statut={
                            claim.status === 'CONFIRMED'
                              ? 'paye'
                              : claim.status === 'REJECTED'
                                ? 'retard'
                                : 'attente'
                          }
                        >
                          {claim.status === 'CONFIRMED'
                            ? t('reclamations.claimConfirmed')
                            : claim.status === 'REJECTED'
                              ? t('reclamations.claimRejected')
                              : t('reclamations.claimPending')}
                        </Badge>
                      </div>
                      <p className="text-aide text-encre">
                        <strong>{PROVIDER_LABELS[claim.provider]}</strong> · Réf :{' '}
                        <code className="rounded bg-glace-50 px-1.5 py-0.5 font-mono text-xs font-bold text-primaire">
                          {claim.reference}
                        </code>{' '}
                        ·{' '}
                        <strong className="tabular-nums text-primaire">
                          {formatMontant(claim.amountFcfa)}
                        </strong>{' '}
                        ({claim.periodLabel})
                      </p>
                      <p className="text-xs text-encre-douce">
                        {claim.occupantPhone} ·{' '}
                        {formatLocalizedDate(claim.submittedAt, { dateStyle: 'medium' }, activeLocale)}
                      </p>
                      {claim.ownerResponse && (
                        <p className="rounded-petit bg-glace-50 px-3 py-1.5 text-aide text-encre-douce">
                          {claim.ownerResponse}
                        </p>
                      )}
                    </div>

                    {claim.status === 'PENDING' && (
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          aria-label={t('reclamations.claimConfirmBtn')}
                          title={t('reclamations.claimConfirmBtn')}
                          onClick={() => handleConfirmClaim(claim)}
                          className="inline-flex size-11 items-center justify-center rounded-bouton bg-succes-doux text-succes-texte transition hover:bg-menthe-100"
                        >
                          <CheckCircle2 size={18} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={t('reclamations.claimReplyBtn')}
                          title={t('reclamations.claimReplyBtn')}
                          onClick={() => {
                            setReplyClaim(claim);
                            setClaimReplyText('');
                          }}
                          className={OWNER_ICON_BUTTON}
                        >
                          <MessageSquare size={18} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            ),
          },
          {
            id: 'repairs',
            libelle: `${t('reclamations.tabRepairs')} (${openRepairsCount})`,
            icone: 'biens',
            contenu: (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {(['ALL', 'URGENT', 'HIGH', 'MEDIUM', 'LOW'] as const).map((level) => {
                    const active = urgencyFilter === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setUrgencyFilter(level)}
                        className={`inline-flex h-9 items-center rounded-full border px-3.5 text-aide font-bold transition ${
                          active
                            ? 'border-primaire bg-primaire text-white'
                            : 'border-bordure bg-carte text-encre-douce hover:border-primaire hover:text-primaire'
                        }`}
                      >
                        {level === 'ALL' ? t('reclamations.filterAll') : urgencyLabel(level)}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3">
                  {filteredRepairs.map((ticket) => (
                    <Card
                      key={ticket.id}
                      className="flex flex-col gap-4 border border-bordure bg-carte p-4 shadow-sm sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-accent-doux p-1.5 text-primaire" aria-hidden="true">
                            <Wrench size={15} />
                          </span>
                          <p className="text-corps-fort font-bold text-primaire">{ticket.title}</p>
                          <Badge statut={URGENCY_BADGE[ticket.urgency]}>
                            {urgencyLabel(ticket.urgency)}
                          </Badge>
                          <Badge statut={REPAIR_STATUS_BADGE[ticket.status]}>
                            {repairStatusLabel(ticket.status)}
                          </Badge>
                        </div>
                        <p className="text-aide text-encre">{ticket.description}</p>
                        <p className="text-xs text-encre-douce">
                          {ticket.spaceCode} · {ticket.occupantName} ({ticket.occupantPhone}) ·{' '}
                          {formatLocalizedDate(ticket.createdAt, { dateStyle: 'medium' }, activeLocale)}
                        </p>
                        {ticket.ownerReply && (
                          <p className="rounded-petit bg-glace-50 px-3 py-1.5 text-aide text-primaire">
                            {ticket.ownerReply}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          aria-label={t('reclamations.repairRespondBtn')}
                          title={t('reclamations.repairRespondBtn')}
                          onClick={() => openRepairModal(ticket)}
                          className={OWNER_ICON_BUTTON}
                        >
                          <MessageSquare size={18} aria-hidden="true" />
                        </button>
                        {ticket.status !== 'RESOLVED' && (
                          <button
                            type="button"
                            aria-label={t('reclamations.repairConfirmBtn')}
                            title={t('reclamations.repairConfirmBtn')}
                            onClick={() => handleQuickConfirmRepair(ticket)}
                            className="inline-flex size-11 items-center justify-center rounded-bouton bg-succes-doux text-succes-texte transition hover:bg-menthe-100"
                          >
                            <CheckCircle2 size={18} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            ),
          },
        ]}
      />

      {/* Modal réponse réclamation Mobile Money (#5) */}
      <Modal
        open={replyClaim !== null}
        titre={replyClaim ? t('reclamations.claimModalTitle', { name: replyClaim.occupantName }) : ''}
        closeLabel={t('properties.close')}
        onClose={() => setReplyClaim(null)}
      >
        {replyClaim && (
          <form onSubmit={handleSubmitClaimReply} className="grid gap-3">
            <Field
              libelle={t('reclamations.claimReplyLabel')}
              placeholder={t('reclamations.claimReplyPlaceholder')}
              required
              maxLength={220}
              value={claimReplyText}
              onChange={(event) => setClaimReplyText(event.target.value)}
            />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Button
                type="button"
                taille="compact"
                variante="secondaire"
                onClick={() => setReplyClaim(null)}
              >
                {t('properties.cancel')}
              </Button>
              <Button type="submit" taille="compact">
                {t('reclamations.claimSendReply')}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal suivi réparation (#6) */}
      <Modal
        open={editRepair !== null}
        titre={editRepair ? t('reclamations.repairModalTitle', { space: editRepair.spaceCode }) : ''}
        closeLabel={t('properties.close')}
        onClose={() => setEditRepair(null)}
      >
        {editRepair && (
          <form onSubmit={handleSaveRepair} className="grid gap-3">
            <SelectField
              libelle={t('reclamations.repairUrgencyLabel')}
              value={repairUrgency}
              onChange={(event) => setRepairUrgency(event.target.value as IncidentUrgency)}
              options={[
                { valeur: 'LOW', libelle: t('reclamations.repairUrgencyLow') },
                { valeur: 'MEDIUM', libelle: t('reclamations.repairUrgencyMedium') },
                { valeur: 'HIGH', libelle: t('reclamations.repairUrgencyHigh') },
                { valeur: 'URGENT', libelle: t('reclamations.repairUrgencyUrgent') },
              ]}
            />
            <SelectField
              libelle={t('reclamations.repairStatusLabel')}
              value={repairStatus}
              onChange={(event) => setRepairStatus(event.target.value as RepairWorkflowStatus)}
              options={[
                { valeur: 'OPEN', libelle: t('reclamations.repairStatusOpen') },
                { valeur: 'IN_PROGRESS', libelle: t('reclamations.repairStatusInProgress') },
                { valeur: 'AWAITING_CONFIRMATION', libelle: t('reclamations.repairStatusAwaiting') },
                { valeur: 'RESOLVED', libelle: t('reclamations.repairStatusResolved') },
              ]}
            />
            <Field
              libelle={t('reclamations.repairReplyLabel')}
              placeholder={t('reclamations.repairReplyPlaceholder')}
              maxLength={220}
              value={repairReply}
              onChange={(event) => setRepairReply(event.target.value)}
            />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Button
                type="button"
                taille="compact"
                variante="secondaire"
                onClick={() => setEditRepair(null)}
              >
                {t('properties.cancel')}
              </Button>
              <Button type="submit" taille="compact">
                {t('reclamations.repairSave')}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
