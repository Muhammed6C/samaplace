import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import type { PlatformAdminAccount, PlatformAdminRole, PlatformPermissionCode, PlatformPermissionDefinition } from '@core/contracts/domain-types';
import { Button, Card, ConfirmDialog, Field, Message, SelectField } from '@shared/design-system';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';
import { TooltipIconButton } from '@shared/ui-primitives/TooltipIconButton';

type RoleDraft = { id?: string; name: string; description: string; permissionCodes: PlatformPermissionCode[]; status: PlatformAdminRole['status'] };
const DOMAIN_LABELS: Record<PlatformPermissionDefinition['domain'], string> = { dashboard: 'Pilotage', clients: 'Clients', subscriptions: 'Abonnements', promotions: 'Promotions', payments: 'Paiements', accounts: 'Comptes', roles: 'Rôles', audit: 'Journaux', settings: 'Paramètres' };
const PERMISSION_LABELS: Record<PlatformPermissionCode, string> = {
  'dashboard:read': 'Consulter le tableau de bord',
  'clients:read': 'Consulter les clients', 'clients:manage': 'Gérer les clients',
  'subscriptions:read': 'Consulter les abonnements', 'subscriptions:manage': 'Gérer les abonnements',
  'promotions:read': 'Consulter les promotions', 'promotions:manage': 'Gérer les promotions et codes promo',
  'payments:read': 'Consulter les paiements', 'payments:manage': 'Gérer les paiements',
  'accounts:read': 'Consulter les comptes administrateurs', 'accounts:manage': 'Gérer les comptes administrateurs',
  'roles:read': 'Consulter les rôles et permissions', 'roles:manage': 'Gérer les rôles et permissions',
  'audit:read': 'Consulter le journal d’activité',
  'settings:read': 'Consulter les paramètres plateforme', 'settings:manage': 'Modifier les paramètres plateforme',
};
const EMPTY_DRAFT: RoleDraft = { name: '', description: '', permissionCodes: ['dashboard:read'], status: 'ACTIVE' };

export function SaasRolesPage() {
  const location = useLocation();
  const permissionsOnly = location.pathname.endsWith('/permissions');
  const { listPlatformRoles, listPlatformPermissions, savePlatformRole, updatePlatformRoleStatus, listPlatformAccounts, assignPlatformRoles } = useSaasTenants();
  const currentUserId = useAuthStore((state) => state.session?.user.id);
  const [roles, setRoles] = useState<PlatformAdminRole[]>([]);
  const [permissions, setPermissions] = useState<PlatformPermissionDefinition[]>([]);
  const [accounts, setAccounts] = useState<PlatformAdminAccount[]>([]);
  const [draft, setDraft] = useState<RoleDraft | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [assignedRoleIds, setAssignedRoleIds] = useState<string[]>([]);
  const [confirmation, setConfirmation] = useState<'role' | 'assignment' | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<PlatformAdminRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() {
    const [nextRoles, nextPermissions, nextAccounts] = await Promise.all([listPlatformRoles(), listPlatformPermissions(), listPlatformAccounts()]);
    setRoles(nextRoles.sort((a, b) => a.name.localeCompare(b.name, 'fr'))); setPermissions(nextPermissions); setAccounts(nextAccounts);
    const firstAccount = nextAccounts[0];
    if (!selectedAccountId && firstAccount) setSelectedAccountId(firstAccount.id);
  }
  useEffect(() => { void refresh().catch(() => setError('Les rôles et permissions ne sont pas disponibles.')).finally(() => setLoading(false)); }, [listPlatformRoles, listPlatformPermissions, listPlatformAccounts]);
  useEffect(() => { const account = accounts.find((item) => item.id === selectedAccountId); setAssignedRoleIds(account?.roleIds ?? []); }, [accounts, selectedAccountId]);

  const permissionGroups = useMemo(() => permissions.reduce<Record<string, PlatformPermissionDefinition[]>>((groups, permission) => {
    (groups[permission.domain] ??= []).push(permission); return groups;
  }, {}), [permissions]);

  function togglePermission(code: PlatformPermissionCode) {
    if (!draft) return;
    setDraft({ ...draft, permissionCodes: draft.permissionCodes.includes(code) ? draft.permissionCodes.filter((item) => item !== code) : [...draft.permissionCodes, code] });
  }

  async function confirmRoleSave() {
    if (!draft) return;
    setSaving(true); setError(null); setNotice(null);
    try { await savePlatformRole(draft); await refresh(); setDraft(null); setConfirmation(null); setNotice('Le rôle est enregistré et journalisé.'); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Le rôle n’a pas pu être enregistré.'); }
    finally { setSaving(false); }
  }

  async function saveAssignment() {
    if (!selectedAccountId) return;
    setSaving(true); setError(null); setNotice(null);
    try { await assignPlatformRoles(selectedAccountId, assignedRoleIds); await refresh(); setConfirmation(null); setNotice('Les rôles du compte sont mis à jour.'); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Les rôles n’ont pas pu être affectés.'); }
    finally { setSaving(false); }
  }

  async function archiveRole() {
    if (!archiveTarget) return;
    setSaving(true); setError(null);
    try { await updatePlatformRoleStatus(archiveTarget.id, 'ARCHIVED'); await refresh(); setNotice(`Le rôle « ${archiveTarget.name} » est archivé.`); setArchiveTarget(null); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Le rôle n’a pas pu être archivé.'); }
    finally { setSaving(false); }
  }

  function submitRole(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setConfirmation('role'); }
  const selectedAccount = accounts.find((item) => item.id === selectedAccountId);

  return <main className="mx-auto w-full max-w-6xl space-y-6">
    <header><p className="text-sm font-semibold text-primaire">Comptes et accès</p><h1 className="mt-1 text-2xl font-bold text-encre">{permissionsOnly ? 'Permissions de plateforme' : 'Rôles et permissions'}</h1><p className="mt-1 text-sm text-encre-douce">Un droit autorise une action. Un rôle rassemble plusieurs droits. Ensuite, on attribue ce rôle à un compte administrateur.</p></header>
    {!permissionsOnly && <Card className="grid gap-3 p-4 text-sm sm:grid-cols-3"><div><span className="font-bold text-primaire">1. Définir</span><p className="mt-1 text-encre-douce">Créer un rôle et choisir ses droits.</p></div><div><span className="font-bold text-primaire">2. Attribuer</span><p className="mt-1 text-encre-douce">Choisir un compte puis cocher ses rôles.</p></div><div><span className="font-bold text-primaire">3. Accéder</span><p className="mt-1 text-encre-douce">Le compte obtient les actions autorisées par ses rôles.</p></div></Card>}
    {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}{notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}
    {loading ? <Card className="p-5" aria-busy="true">Chargement des accès…</Card> : <>
      {!permissionsOnly && <>
        <section className="space-y-3" aria-label="Rôles configurés"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold text-encre">Rôles configurés</h2><Button taille="compact" onClick={() => setDraft({ ...EMPTY_DRAFT })}>Créer un rôle</Button></div>{roles.map((role) => <Card key={role.id} as="article" className="flex flex-wrap items-center justify-between gap-3 p-4"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-encre">{role.name}</h3><span className="rounded-full bg-ardoise-100 px-2.5 py-1 text-xs text-encre-douce">{role.status === 'ACTIVE' ? 'Actif' : 'Archivé'}</span>{role.systemProtected && <span className="rounded-full bg-accent-doux px-2.5 py-1 text-xs font-semibold text-primaire">Protégé</span>}</div><p className="mt-1 text-sm text-encre-douce">{role.description || 'Aucune description'} · {role.permissionCodes.length} permission(s)</p></div><div className="flex items-center gap-2"><TooltipIconButton label={`Modifier le rôle ${role.name}`} onClick={() => setDraft({ id: role.id, name: role.name, description: role.description, permissionCodes: [...role.permissionCodes], status: role.status })} icon={<Pencil size={16} aria-hidden="true" />} />{!role.systemProtected && role.status === 'ACTIVE' && <Button taille="compact" variante="secondaire" onClick={() => setArchiveTarget(role)}>Archiver</Button>}</div></Card>)}</section>
        <Card as="section" className="space-y-4 p-4 sm:p-5"><div><h2 className="font-bold text-encre">Affecter les rôles</h2><p className="mt-1 text-sm text-encre-douce">Un compte peut recevoir plusieurs rôles actifs. Le dernier accès complet est protégé.</p></div><p className="text-xs text-encre-douce">Sélectionner le compte, puis choisir les rôles à lui attribuer.</p><SelectField libelle="Compte administrateur" value={selectedAccountId} onChange={(event) => setSelectedAccountId(event.target.value)} options={accounts.map((account) => ({ valeur: account.id, libelle: `${account.fullName} · ${account.status === 'ACTIVE' ? 'Actif' : account.status}` }))} />{selectedAccount && <div className="grid gap-2 sm:grid-cols-2">{roles.filter((role) => role.status === 'ACTIVE').map((role) => <label key={role.id} className="flex min-h-11 items-center gap-3 rounded-xl border border-bordure px-3 text-sm text-encre"><input type="checkbox" checked={assignedRoleIds.includes(role.id)} disabled={selectedAccount.userId === currentUserId && role.systemProtected} onChange={(event) => setAssignedRoleIds(event.target.checked ? [...assignedRoleIds, role.id] : assignedRoleIds.filter((id) => id !== role.id))} />{role.name}{role.systemProtected && <span className="text-xs text-encre-douce">(protégé)</span>}</label>)}</div>}<Button disabled={!selectedAccountId} onClick={() => setConfirmation('assignment')}>Enregistrer les rôles du compte</Button></Card>
      </>}
      <Card as="section" className="space-y-4 p-4 sm:p-5"><div><h2 className="font-bold text-encre">Référentiel des permissions</h2><p className="mt-1 text-sm text-encre-douce">Droits explicites par domaine et niveau de risque.</p></div><div className="grid gap-4 md:grid-cols-2">{Object.entries(permissionGroups).map(([domain, items]) => <section key={domain} className="rounded-xl border border-bordure p-4"><h3 className="font-semibold text-encre">{DOMAIN_LABELS[domain as PlatformPermissionDefinition['domain']]}</h3><ul className="mt-2 space-y-2">{items.map((permission) => <li key={permission.code} className="flex flex-wrap items-center justify-between gap-2 text-sm"><div><p className="text-sm font-semibold text-encre">{PERMISSION_LABELS[permission.code]}</p><code className="text-xs text-encre-douce">{permission.code}</code></div><span className="text-xs text-encre-douce">{permission.risk === 'SENSITIVE' ? 'Sensible' : permission.risk === 'WRITE' ? 'Modification' : 'Lecture'}</span></li>)}</ul></section>)}</div></Card>
      {draft && <Card className="p-4 sm:p-5"><form onSubmit={submitRole} className="space-y-4"><div className="flex items-center justify-between"><h2 className="font-bold text-encre">{draft.id ? 'Modifier le rôle' : 'Nouveau rôle'}</h2><button type="button" onClick={() => setDraft(null)} className="text-sm font-semibold text-lien">Fermer</button></div><div className="grid gap-4 sm:grid-cols-2"><Field libelle="Nom du rôle" required maxLength={60} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /><Field libelle="Description" maxLength={200} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></div><fieldset className="grid gap-4 md:grid-cols-2"><legend className="mb-3 font-semibold text-encre">Permissions à accorder</legend>{Object.entries(permissionGroups).map(([domain, items]) => <section key={domain} className="rounded-xl border border-bordure p-3"><h3 className="mb-2 text-sm font-semibold text-encre">{DOMAIN_LABELS[domain as PlatformPermissionDefinition['domain']]}</h3>{items.map((permission) => <label key={permission.code} className="flex min-h-10 items-center gap-2 text-sm text-encre-douce"><input type="checkbox" checked={draft.permissionCodes.includes(permission.code)} disabled={roles.find((role) => role.id === draft.id)?.systemProtected && permission.code === 'roles:manage'} onChange={() => togglePermission(permission.code)} />{PERMISSION_LABELS[permission.code]}<code className="ml-auto text-[10px] text-encre-douce">{permission.code}</code><span className="text-[10px]">{permission.risk === 'SENSITIVE' ? 'Sensible' : permission.risk === 'WRITE' ? 'Modification' : 'Lecture'}</span></label>)}</section>)}</fieldset><div className="flex gap-2"><Button type="submit">Prévisualiser le rôle</Button><Button type="button" variante="secondaire" onClick={() => setDraft(null)}>Annuler</Button></div></form></Card>}
    </>}
    <ConfirmDialog open={confirmation === 'role'} titre="Enregistrer ce rôle ?" message={draft ? `${draft.name} · ${draft.permissionCodes.length} permission(s). Les droits s’appliqueront dès la prochaine vérification d’accès.` : ''} confirmation="Confirmer le rôle" chargement={saving} onClose={() => setConfirmation(null)} onConfirm={() => void confirmRoleSave()} />
    <ConfirmDialog open={confirmation === 'assignment'} titre="Confirmer les rôles du compte ?" message={`${selectedAccount?.fullName ?? 'Ce compte'} recevra ${assignedRoleIds.length} rôle(s). Toute perte du dernier accès complet sera refusée.`} confirmation="Confirmer l’affectation" chargement={saving} onClose={() => setConfirmation(null)} onConfirm={() => void saveAssignment()} />
    <ConfirmDialog open={archiveTarget !== null} titre="Archiver ce rôle ?" message={`Le rôle « ${archiveTarget?.name ?? ''} » ne pourra plus être affecté. Les comptes actifs doivent être réaffectés.`} confirmation="Archiver le rôle" danger chargement={saving} onClose={() => setArchiveTarget(null)} onConfirm={() => void archiveRole()} />
  </main>;
}
