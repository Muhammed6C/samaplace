import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Eye } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import type { PlatformPaymentStatus, PlatformPaymentTransaction, Tenant } from '@core/contracts/domain-types';
import { Card, Message, SelectField } from '@shared/design-system';
import { Pagination } from '@shared/ui-primitives/Pagination';
import { PaymentProviderLogo } from '@shared/ui-primitives/PaymentProviderLogo';
import { TooltipIconButton } from '@shared/ui-primitives/TooltipIconButton';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

const statusLabels: Record<PlatformPaymentStatus, string> = { PENDING: 'En attente', SUCCEEDED: 'Réussi', FAILED: 'Échoué', REFUNDED: 'Remboursé', DISPUTED: 'Contesté' };
const statusClasses: Record<PlatformPaymentStatus, string> = { PENDING: 'bg-attente-doux text-attente', SUCCEEDED: 'bg-succes-doux text-succes-texte', FAILED: 'bg-alerte-doux text-alerte', REFUNDED: 'bg-ardoise-100 text-encre-douce', DISPUTED: 'bg-amber-100 text-amber-900' };
const providerLabels: Record<PlatformPaymentTransaction['provider'], ReactNode> = {
  WAVE: <span className="inline-flex items-center gap-2"><PaymentProviderLogo provider="WAVE" className="h-9 w-9 rounded-full bg-white p-1" />Wave</span>,
  ORANGE_MONEY: <span className="inline-flex items-center gap-2"><PaymentProviderLogo provider="ORANGE_MONEY" className="h-9 w-9 rounded-full bg-white p-1" />Orange Money</span>,
  FREE_MONEY: <span className="inline-flex items-center gap-2"><PaymentProviderLogo provider="FREE_MONEY" className="h-9 w-9 rounded-full bg-white p-1" />Free Money</span>,
  BANK: <span className="inline-flex items-center gap-2"><PaymentProviderLogo provider="BANK" className="h-9 w-9 rounded-full bg-white p-1" />Virement bancaire</span>,
  CARD: <span className="inline-flex items-center gap-2"><PaymentProviderLogo provider="CARD" className="h-9 w-9 rounded-full bg-white p-1" />Carte bancaire</span>,
};
const money = (amount: number) => `${new Intl.NumberFormat('fr-SN').format(amount)} FCFA`;

const VALID_STATUSES: PlatformPaymentStatus[] = ['PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED', 'DISPUTED'];
const PAGE_SIZE = 10;

export function SaasPaymentsPage() {
  const [searchParams] = useSearchParams();
  const { listPlatformPayments, listTenants } = useSaasTenants();
  const [payments, setPayments] = useState<PlatformPaymentTransaction[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const requestedStatus = searchParams.get('status') as PlatformPaymentStatus | null;
  const [status, setStatus] = useState<'ALL' | PlatformPaymentStatus>(
    requestedStatus && VALID_STATUSES.includes(requestedStatus) ? requestedStatus : 'ALL'
  );
  const [tenantId, setTenantId] = useState(searchParams.get('tenantId') || 'ALL');
  const [from, setFrom] = useState(searchParams.get('from') || '');
  const [to, setTo] = useState(searchParams.get('to') || '');
  const [selected, setSelected] = useState<PlatformPaymentTransaction | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([listPlatformPayments(), listTenants()])
      .then(([rows, clients]) => { if (active) { setPayments(rows); setTenants(clients); } })
      .catch(() => { if (active) setError('Les transactions n’ont pas pu être chargées.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [listPlatformPayments, listTenants]);

  const filtered = useMemo(() => payments.filter((payment) =>
    (status === 'ALL' || payment.status === status)
    && (tenantId === 'ALL' || payment.tenantId === tenantId)
    && (!from || payment.occurredAt >= new Date(`${from}T00:00:00`).toISOString())
    && (!to || payment.occurredAt < new Date(`${to}T23:59:59.999`).toISOString())
  ), [from, payments, status, tenantId, to]);
  useEffect(() => { setPage(1); }, [status, tenantId, from, to]);
  const visiblePayments = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return <main className="mx-auto w-full max-w-6xl space-y-6">
    <header><p className="text-sm font-semibold text-primaire">Administration SamaPlace</p><h1 className="mt-1 text-2xl font-bold text-encre">Paiements d’abonnement</h1><p className="mt-1 text-sm text-encre-douce">Transactions de démonstration associées aux clients et abonnements, sans données de paiement sensibles.</p></header>
    {error && <Message ton="erreur" titre="Chargement impossible">{error}</Message>}
    <Card className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-4">
      <SelectField libelle="Statut" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} options={[{ valeur: 'ALL', libelle: 'Tous les statuts' }, ...Object.entries(statusLabels).map(([value, libelle]) => ({ valeur: value, libelle }))]} />
      <SelectField libelle="Client" value={tenantId} onChange={(e) => setTenantId(e.target.value)} options={[{ valeur: 'ALL', libelle: 'Tous les clients' }, ...tenants.map((tenant) => ({ valeur: tenant.id, libelle: tenant.name }))]} />
      <label className="grid gap-1.5 text-xs font-semibold text-encre-douce">Du<input className="min-h-11 rounded-xl border border-bordure-champ bg-carte px-3 text-sm text-encre" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
      <label className="grid gap-1.5 text-xs font-semibold text-encre-douce">Au<input className="min-h-11 rounded-xl border border-bordure-champ bg-carte px-3 text-sm text-encre" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
    </Card>
    {selected && <Card as="section" className="space-y-3 border-primaire/30 p-5" aria-labelledby="payment-detail-title"><div className="flex items-center justify-between gap-3"><h2 id="payment-detail-title" className="font-bold text-encre">Détail de la transaction</h2><button type="button" className="rounded-lg px-3 py-2 text-sm font-semibold text-lien" onClick={() => setSelected(null)}>Fermer</button></div><dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3"><div><dt className="text-encre-douce">Référence démo</dt><dd className="font-semibold text-encre">{selected.id}</dd></div><div><dt className="text-encre-douce">Client</dt><dd className="font-semibold text-encre">{tenants.find((tenant) => tenant.id === selected.tenantId)?.name ?? selected.tenantId}</dd></div><div><dt className="text-encre-douce">Abonnement</dt><dd className="font-semibold text-encre">{selected.subscriptionId ?? 'Non associé'}</dd></div><div><dt className="text-encre-douce">Montant · frais</dt><dd className="font-semibold text-encre">{money(selected.amountFcfa)} · {money(selected.feeFcfa)}</dd></div><div><dt className="text-encre-douce">Moyen de paiement</dt><dd className="font-semibold text-encre">{providerLabels[selected.provider]}</dd></div><div><dt className="text-encre-douce">Statut</dt><dd className="font-semibold text-encre">{statusLabels[selected.status]}</dd></div><div><dt className="text-encre-douce">Date de règlement</dt><dd className="font-semibold text-encre">{selected.settledAt ? new Date(selected.settledAt).toLocaleString('fr-SN') : 'Aucun règlement enregistré'}</dd></div><div><dt className="text-encre-douce">Code d’état</dt><dd className="font-semibold text-encre">{selected.failureCode ?? 'Aucun'}</dd></div></dl></Card>}
    <Card as="section" className="overflow-hidden" aria-label="Liste des paiements">
      {loading ? <p className="p-5 text-sm text-encre-douce" aria-busy="true">Chargement des transactions…</p> : error ? null : filtered.length === 0 ? <p className="p-6 text-sm text-encre-douce">Aucune transaction pour ces filtres.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] border-collapse text-left text-sm"><thead className="bg-fond text-xs uppercase tracking-wide text-encre-douce"><tr><th className="px-5 py-3">Date</th><th className="px-4 py-3">Client / abonnement</th><th className="px-4 py-3">Moyen</th><th className="px-4 py-3">Montant</th><th className="px-4 py-3">Statut</th><th className="px-5 py-3 text-right">Détail</th></tr></thead><tbody className="divide-y divide-bordure">{visiblePayments.map((payment) => <tr key={payment.id} className="hover:bg-fond/60"><td className="px-5 py-4 text-encre-douce">{new Date(payment.occurredAt).toLocaleString('fr-SN')}</td><td className="px-4 py-4"><p className="font-semibold text-encre">{tenants.find((tenant) => tenant.id === payment.tenantId)?.name ?? payment.tenantId}</p><p className="text-xs text-encre-douce">{payment.subscriptionId}</p></td><td className="px-4 py-4 text-encre-douce">{providerLabels[payment.provider]}</td><td className="px-4 py-4"><p className="font-semibold text-encre">{money(payment.amountFcfa)}</p><p className="text-xs text-encre-douce">Frais : {money(payment.feeFcfa)}</p></td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[payment.status]}`}>{statusLabels[payment.status]}</span></td><td className="px-5 py-4 text-right"><TooltipIconButton label={`Consulter le paiement ${payment.id}`} onClick={() => setSelected(payment)} icon={<Eye size={17} aria-hidden="true" />} /></td></tr>)}</tbody></table></div>}
      {!loading && filtered.length > PAGE_SIZE && <Pagination page={page} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />}
    </Card>
    <p className="text-xs text-encre-douce">Ces lignes sont des données simulées pour le prototype. Elles ne déclenchent aucun paiement, remboursement ou contestation réelle.</p>
  </main>;
}
