import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { PlatformAuditDomain, PlatformAuditEvent } from '@core/contracts/domain-types';
import { Card, Field, SelectField } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';
import { TooltipIconButton } from '@shared/ui-primitives/TooltipIconButton';

const domains: { value: PlatformAuditDomain | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Tous les domaines' }, { value: 'CLIENTS', label: 'Clients' },
  { value: 'SUBSCRIPTIONS', label: 'Abonnements' }, { value: 'PROMOTIONS', label: 'Promotions' },
  { value: 'PAYMENTS', label: 'Paiements' }, { value: 'ACCOUNTS', label: 'Comptes' },
  { value: 'ROLES', label: 'Rôles' }, { value: 'SETTINGS', label: 'Paramètres' }, { value: 'AUTH', label: 'Authentification' },
];
const PAGE_SIZE = 25;

export function SaasAuditLogsPage() {
  const { listPlatformAuditEvents } = useSaasTenants();
  const [events, setEvents] = useState<PlatformAuditEvent[]>([]);
  const [domain, setDomain] = useState<PlatformAuditDomain | 'ALL'>('ALL');
  const [result, setResult] = useState<'ALL' | PlatformAuditEvent['result']>('ALL');
  const [action, setAction] = useState('');
  const [actorUserId, setActorUserId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true; setLoading(true); setError(null);
    void listPlatformAuditEvents({ domain: domain === 'ALL' ? undefined : domain, result: result === 'ALL' ? undefined : result,
      action: action.trim() || undefined, actorUserId: actorUserId.trim() || undefined, targetId: targetId.trim() || undefined,
      from: from ? new Date(`${from}T00:00:00`).toISOString() : undefined,
      to: to ? new Date(`${to}T23:59:59.999`).toISOString() : undefined, page, pageSize: PAGE_SIZE })
      .then((rows) => { if (active) setEvents(rows); })
      .catch(() => { if (active) setError('Les journaux plateforme ne sont pas disponibles.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [action, actorUserId, domain, from, listPlatformAuditEvents, page, result, targetId, to]);

  function resetFilters() { setDomain('ALL'); setResult('ALL'); setAction(''); setActorUserId(''); setTargetId(''); setFrom(''); setTo(''); setPage(1); }
  function changeFilter<T>(setter: (value: T) => void, value: T) { setter(value); setPage(1); }

  return <main className="mx-auto w-full max-w-6xl space-y-6">
    <header><p className="text-sm font-semibold text-primaire">Administration</p><h1 className="mt-1 text-2xl font-bold text-encre">Journal d’activité</h1><p className="mt-1 text-sm text-encre-douce">Événements plateforme en lecture seule. Les résumés masquent les champs sensibles connus.</p></header>
    <Card className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3"><SelectField libelle="Domaine" value={domain} onChange={(event) => changeFilter(setDomain, event.target.value as typeof domain)} options={domains.map(({ value, label }) => ({ valeur: value, libelle: label }))} /><SelectField libelle="Résultat" value={result} onChange={(event) => changeFilter(setResult, event.target.value as typeof result)} options={[{ valeur: 'ALL', libelle: 'Tous les résultats' }, { valeur: 'SUCCESS', libelle: 'Réussi' }, { valeur: 'FAILURE', libelle: 'Échec' }]} /><Field libelle="Action" placeholder="Ex. PLATFORM_ROLE" value={action} onChange={(event) => changeFilter(setAction, event.target.value)} /><Field libelle="Identifiant acteur" value={actorUserId} onChange={(event) => changeFilter(setActorUserId, event.target.value)} /><Field libelle="Identifiant cible" value={targetId} onChange={(event) => changeFilter(setTargetId, event.target.value)} /><div className="grid grid-cols-2 gap-3"><label className="grid gap-1.5 text-xs font-semibold text-encre-douce">Du<input className="min-h-11 rounded-xl border border-bordure-champ px-3 text-sm text-encre" type="date" value={from} onChange={(event) => changeFilter(setFrom, event.target.value)} /></label><label className="grid gap-1.5 text-xs font-semibold text-encre-douce">Au<input className="min-h-11 rounded-xl border border-bordure-champ px-3 text-sm text-encre" type="date" value={to} onChange={(event) => changeFilter(setTo, event.target.value)} /></label></div><button type="button" onClick={resetFilters} className="min-h-10 self-end rounded-lg px-3 text-sm font-semibold text-lien hover:bg-accent-doux">Effacer les filtres</button></Card>
    {error && <Card className="border-alerte bg-alerte-doux p-4 text-sm text-alerte">{error}</Card>}
    <Card as="section" className="overflow-hidden" aria-label="Événements d’audit plateforme">
      {loading ? <p className="p-5 text-sm text-encre-douce" aria-busy="true">Chargement du journal…</p> : events.length === 0 ? <p className="p-6 text-sm text-encre-douce">Aucun événement ne correspond aux filtres.</p> : <div className="divide-y divide-bordure">{events.map((event) => <article key={event.id} className="p-4 sm:px-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-encre">{event.action}</h2><span className="rounded-full bg-accent-doux px-2 py-1 text-[11px] font-semibold text-primaire">{domains.find((item) => item.value === event.domain)?.label ?? event.domain}</span><span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${event.result === 'SUCCESS' ? 'bg-succes-doux text-succes-texte' : 'bg-alerte-doux text-alerte'}`}>{event.result === 'SUCCESS' ? 'Réussi' : 'Échec'}</span></div><p className="mt-1 text-sm text-encre-douce">Acteur {event.actorUserId} · Cible {event.targetId ?? '—'}</p><time className="mt-1 block text-xs text-encre-douce" dateTime={event.occurredAt}>{new Date(event.occurredAt).toLocaleString('fr-SN')}</time>{event.reason && <p className="mt-2 text-sm text-encre-douce">Motif : {event.reason}</p>}</div><TooltipIconButton label={expandedId === event.id ? 'Masquer le détail de l’activité' : 'Voir le détail de l’activité'} onClick={() => setExpandedId(expandedId === event.id ? null : event.id)} icon={expandedId === event.id ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />} className="self-end sm:self-start" /></div>{expandedId === event.id && <dl className="mt-4 grid gap-3 border-t border-bordure pt-4 text-xs sm:grid-cols-2"><div><dt className="font-semibold text-encre-douce">Avant</dt><dd className="mt-1 whitespace-pre-wrap break-all rounded-lg bg-fond p-3 font-mono text-encre">{event.beforeSummary ?? '—'}</dd></div><div><dt className="font-semibold text-encre-douce">Après</dt><dd className="mt-1 whitespace-pre-wrap break-all rounded-lg bg-fond p-3 font-mono text-encre">{event.afterSummary ?? '—'}</dd></div></dl>}</article>)}</div>}
      <footer className="flex items-center justify-between border-t border-bordure px-4 py-3"><button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} className="min-h-10 rounded-lg px-3 text-sm font-semibold text-lien disabled:opacity-40">Précédent</button><span className="text-xs text-encre-douce">Page {page} · {events.length} événement(s)</span><button type="button" disabled={loading || events.length < PAGE_SIZE} onClick={() => setPage((value) => value + 1)} className="min-h-10 rounded-lg px-3 text-sm font-semibold text-lien disabled:opacity-40">Suivant</button></footer>
    </Card>
  </main>;
}
