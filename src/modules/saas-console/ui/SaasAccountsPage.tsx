import { useEffect, useMemo, useState } from 'react';
import { Card, ConfirmDialog, Field, Message, SelectField } from '@shared/design-system';
import type { PlatformAdminAccount } from '@core/contracts/domain-types';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

const statusLabels: Record<PlatformAdminAccount['status'], string> = { ACTIVE: 'Actif', INVITED: 'Invitation en attente', DISABLED: 'Désactivé' };

export function SaasAccountsPage() {
  const { listPlatformAccounts, updatePlatformAccountStatus } = useSaasTenants();
  const currentUserId = useAuthStore((state) => state.session?.user.id);
  const [accounts, setAccounts] = useState<PlatformAdminAccount[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | PlatformAdminAccount['status']>('ALL');
  const [target, setTarget] = useState<PlatformAdminAccount | null>(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function refresh() { setAccounts(await listPlatformAccounts()); }
  useEffect(() => { void refresh().catch(() => setError('Les comptes administrateurs sont indisponibles.')).finally(() => setLoading(false)); }, [listPlatformAccounts]);

  const rows = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('fr');
    return accounts.filter((account) => (filter === 'ALL' || account.status === filter)
      && (!term || `${account.fullName} ${account.phone} ${account.email ?? ''}`.toLocaleLowerCase('fr').includes(term)));
  }, [accounts, filter, query]);

  async function confirmStatusChange() {
    if (!target) return;
    setSaving(true); setError(null); setNotice(null);
    try {
      const next = target.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
      await updatePlatformAccountStatus(target.id, next, reason);
      await refresh();
      setNotice(next === 'DISABLED' ? `${target.fullName} ne pourra plus ouvrir de session.` : `Le compte de ${target.fullName} est réactivé.`);
      setTarget(null); setReason('');
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Le statut du compte n’a pas pu être modifié.'); }
    finally { setSaving(false); }
  }

  return <main className="mx-auto w-full max-w-6xl space-y-6">
    <header><p className="text-sm font-semibold text-primaire">Gestion de la plateforme</p><h1 className="mt-1 text-2xl font-bold text-encre">Comptes administrateurs</h1><p className="mt-1 text-sm text-encre-douce">Recherchez les opérateurs, consultez leur dernière connexion et gérez leur accès.</p></header>
    {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}{notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}
    <Card className="grid gap-4 p-4 md:grid-cols-[minmax(16rem,1fr)_minmax(12rem,.5fr)]"><Field libelle="Rechercher un administrateur" type="search" placeholder="Nom, téléphone ou courriel" value={query} onChange={(event) => setQuery(event.target.value)} /><SelectField libelle="Statut" value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)} options={[{ valeur: 'ALL', libelle: 'Tous les statuts' }, ...Object.entries(statusLabels).map(([valeur, libelle]) => ({ valeur, libelle }))]} /></Card>
    {loading ? <Card className="p-5" aria-busy="true">Chargement des comptes…</Card> : rows.length === 0 ? <Card className="p-6 text-sm text-encre-douce">Aucun compte ne correspond à cette recherche.</Card> : <section className="space-y-3" aria-label="Comptes administrateurs">{rows.map((account) => <Card as="article" key={account.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-encre">{account.fullName}</h2><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${account.status === 'ACTIVE' ? 'bg-succes-doux text-succes-texte' : 'bg-ardoise-100 text-encre-douce'}`}>{statusLabels[account.status]}</span>{account.userId === currentUserId && <span className="rounded-full bg-accent-doux px-2.5 py-1 text-xs font-semibold text-primaire">Votre compte</span>}</div><p className="mt-1 text-sm text-encre-douce">{account.phone}{account.email ? ` · ${account.email}` : ''}</p><p className="mt-1 text-xs text-encre-douce">Dernière connexion : {account.lastLoginAt ? new Date(account.lastLoginAt).toLocaleString('fr-SN') : 'Aucune connexion enregistrée'}</p><p className="mt-1 text-xs text-encre-douce">Créé : {new Date(account.createdAt).getTime() ? new Date(account.createdAt).toLocaleDateString('fr-SN') : 'Compte existant avant le suivi détaillé'}</p></div><button type="button" disabled={account.status === 'INVITED' || (account.userId === currentUserId && account.status === 'ACTIVE')} onClick={() => { setTarget(account); setReason(''); setError(null); }} className="min-h-11 shrink-0 rounded-xl border border-bordure px-4 text-sm font-semibold text-encre transition hover:bg-fond disabled:cursor-not-allowed disabled:opacity-50">{account.status === 'ACTIVE' ? 'Désactiver' : 'Réactiver'}</button></Card>)}</section>}
    <p className="text-xs text-encre-douce">La création d’invitations et l’affectation de rôles seront disponibles avec la gestion des rôles et permissions.</p>
    <ConfirmDialog open={target !== null} titre={target?.status === 'ACTIVE' ? 'Désactiver ce compte ?' : 'Réactiver ce compte ?'} message={target?.status === 'ACTIVE' ? `L’accès de ${target.fullName} sera bloqué. Les données d’activité sont conservées.` : `${target?.fullName} pourra de nouveau ouvrir une session.`} confirmation={target?.status === 'ACTIVE' ? 'Désactiver le compte' : 'Réactiver le compte'} danger={target?.status === 'ACTIVE'} chargement={saving} onClose={() => setTarget(null)} onConfirm={() => void confirmStatusChange()}>{target?.status === 'ACTIVE' && <Field libelle="Motif (obligatoire)" required minLength={5} maxLength={200} value={reason} onChange={(event) => setReason(event.target.value)} />}</ConfirmDialog>
  </main>;
}
