import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Copy, Mail, Power, Shield } from 'lucide-react';
import { Button, Card, ConfirmDialog, Field, Message, Modal, SelectField } from '@shared/design-system';
import type { PlatformAdminAccount, PlatformAdminRole, Tenant, User } from '@core/contracts/domain-types';
import { normalizeSenegalPhone } from '@shared/utils/sn-phone';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';
import { TooltipIconButton } from '@shared/ui-primitives/TooltipIconButton';
import { Pagination } from '@shared/ui-primitives/Pagination';

const MEMBER_PAGE_SIZE = 10;

const statusLabels: Record<PlatformAdminAccount['status'], string> = {
  ACTIVE: 'Actif',
  INVITED: 'Invitation en attente',
  DISABLED: 'Désactivé',
};

type InviteForm = {
  fullName: string;
  phone: string;
  email: string;
  roleIds: string[];
};
type MemberInviteForm = { firstName: string; lastName: string; phone: string; email: string; role: 'INSTITUTION_ADMIN' | 'OCCUPANT' };

const EMPTY_INVITE: InviteForm = { fullName: '', phone: '', email: '', roleIds: [] };
const EMPTY_MEMBER_INVITE: MemberInviteForm = { firstName: '', lastName: '', phone: '', email: '', role: 'OCCUPANT' };

export function SaasAccountsPage() {
  const {
    listPlatformAccounts, listPlatformRoles, invitePlatformAccount, updatePlatformAccountStatus, assignPlatformRoles,
    createUserInvitation, updateUserRole, listUsers, listTenants,
  } = useSaasTenants();
  const currentUserId = useAuthStore((state) => state.session?.user.id);
  const [accounts, setAccounts] = useState<PlatformAdminAccount[]>([]);
  const [roles, setRoles] = useState<PlatformAdminRole[]>([]);
  const [memberUsers, setMemberUsers] = useState<User[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | PlatformAdminAccount['status']>('ALL');
  const [target, setTarget] = useState<PlatformAdminAccount | null>(null);
  const [reason, setReason] = useState('');
  const [inviteForm, setInviteForm] = useState<InviteForm | null>(null);
  const [roleTarget, setRoleTarget] = useState<PlatformAdminAccount | null>(null);
  const [roleDraft, setRoleDraft] = useState<string[]>([]);
  const [memberInvite, setMemberInvite] = useState<MemberInviteForm | null>(null);
  const [memberInviteError, setMemberInviteError] = useState<string | null>(null);
  const [createdInvitation, setCreatedInvitation] = useState<{ user: User; url: string } | null>(null);
  const [memberRoleTarget, setMemberRoleTarget] = useState<User | null>(null);
  const [memberRoleDraft, setMemberRoleDraft] = useState<'INSTITUTION_ADMIN' | 'OCCUPANT'>('OCCUPANT');
  const [memberPage, setMemberPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const [nextAccounts, nextRoles, nextUsers, nextTenants] = await Promise.all([listPlatformAccounts(), listPlatformRoles(), listUsers(null), listTenants()]);
    setAccounts(nextAccounts);
    setRoles(nextRoles);
    setMemberUsers(nextUsers.filter((user) => user.role !== 'SAMAPLACE_ADMIN'));
    setTenants(nextTenants);
  }

  useEffect(() => {
    void refresh()
      .catch(() => setError('Les comptes administrateurs sont indisponibles.'))
      .finally(() => setLoading(false));
  }, [listPlatformAccounts, listPlatformRoles, listUsers, listTenants]);

  const activeRoles = useMemo(() => roles.filter((role) => role.status === 'ACTIVE'), [roles]);
  const roleNameById = useMemo(() => new Map(roles.map((role) => [role.id, role.name])), [roles]);

  const rows = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('fr');
    return accounts.filter((account) =>
      (filter === 'ALL' || account.status === filter)
      && (!term || `${account.fullName} ${account.phone} ${account.email ?? ''}`.toLocaleLowerCase('fr').includes(term))
    );
  }, [accounts, filter, query]);

  const filteredMemberUsers = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('fr');
    return memberUsers.filter((user) => `${user.fullName} ${user.phone} ${user.email ?? ''}`.toLocaleLowerCase('fr').includes(term));
  }, [memberUsers, query]);
  const visibleMemberUsers = filteredMemberUsers.slice((memberPage - 1) * MEMBER_PAGE_SIZE, memberPage * MEMBER_PAGE_SIZE);

  useEffect(() => setMemberPage(1), [query]);

  function openInvite() {
    setError(null);
    setNotice(null);
    setInviteForm({
      ...EMPTY_INVITE,
      roleIds: activeRoles[0] ? [activeRoles[0].id] : [],
    });
  }

  function toggleInviteRole(roleId: string) {
    if (!inviteForm) return;
    setInviteForm({
      ...inviteForm,
      roleIds: inviteForm.roleIds.includes(roleId)
        ? inviteForm.roleIds.filter((id) => id !== roleId)
        : [...inviteForm.roleIds, roleId],
    });
  }

  async function submitInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!inviteForm) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const created = await invitePlatformAccount({
        fullName: inviteForm.fullName,
        phone: inviteForm.phone,
        email: inviteForm.email || undefined,
        roleIds: inviteForm.roleIds,
      });
      setInviteForm(null);
      setNotice(`L’invitation de ${created.fullName} a été enregistrée. Activez son compte lorsqu’il est prêt.`);
      try {
        await refresh();
      } catch {
        setError('Invitation enregistrée, mais la liste des comptes n’a pas pu être actualisée.');
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'L’invitation n’a pas pu être créée.');
    } finally {
      setSaving(false);
    }
  }

  async function submitMemberInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!memberInvite) return;
    setSaving(true);
    setMemberInviteError(null);
    setError(null);
    setNotice(null);
    try {
      const user = await createUserInvitation(memberInvite);
      const url = `${window.location.origin}/invitation/${user.invitationToken}`;
      setMemberInvite(null);
      setCreatedInvitation({ user, url });
      setNotice(`Le compte de ${user.fullName} est créé et actif. Son email reste à vérifier.`);
      try {
        await refresh();
      } catch {
        setError('Compte créé, mais la liste des comptes n’a pas pu être actualisée.');
      }
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : 'Le compte n’a pas pu être créé.';
      setMemberInviteError(message);
    } finally {
      setSaving(false);
    }
  }

  function invitationMailto() {
    if (!createdInvitation?.user.email) return '#';
    const { user, url } = createdInvitation;
    const roleLabel = user.role === 'INSTITUTION_ADMIN' ? 'propriétaire' : 'occupant';
    const subject = encodeURIComponent('Votre invitation SamaPlace');
    const body = encodeURIComponent(`Bonjour ${user.fullName},\n\nVotre compte ${roleLabel} SamaPlace est prêt. Ouvrez ce lien pour vérifier votre adresse email et continuer :\n${url}\n\nTéléphone : ${user.phone}\nEmail : ${user.email}\n\nCe lien expire dans 7 jours.`);
    return `mailto:${encodeURIComponent(user.email ?? '')}?subject=${subject}&body=${body}`;
  }

  async function confirmStatusChange() {
    if (!target) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const next = target.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
      await updatePlatformAccountStatus(target.id, next, reason);
      await refresh();
      setNotice(
        next === 'DISABLED'
          ? `${target.fullName} ne pourra plus ouvrir de session.`
          : target.status === 'INVITED'
            ? `Le compte de ${target.fullName} est activé.`
            : `Le compte de ${target.fullName} est réactivé.`
      );
      setTarget(null);
      setReason('');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Le statut du compte n’a pas pu être modifié.');
    } finally {
      setSaving(false);
    }
  }

  async function saveAccountRoles() {
    if (!roleTarget) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await assignPlatformRoles(roleTarget.id, roleDraft);
      await refresh();
      setNotice(`Les rôles de ${roleTarget.fullName} sont mis à jour.`);
      setRoleTarget(null);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Les rôles du compte n’ont pas pu être modifiés.');
    } finally {
      setSaving(false);
    }
  }

  async function saveMemberRole() {
    if (!memberRoleTarget) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await updateUserRole(memberRoleTarget.id, memberRoleDraft);
      await refresh();
      setNotice(`Le rôle de ${memberRoleTarget.fullName} est modifié.`);
      setMemberRoleTarget(null);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Le rôle du compte n’a pas pu être modifié.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primaire">Gestion de la plateforme</p>
          <h1 className="mt-1 text-2xl font-bold text-encre">Comptes</h1>
          <p className="mt-1 text-sm text-encre-douce">
            Consultez les comptes administrateurs, propriétaires et occupants, puis gérez leurs accès.
          </p>
        </div>
        <div className="flex flex-wrap gap-2"><Button taille="compact" variante="secondaire" icone="plus" onClick={() => { setError(null); setMemberInviteError(null); setMemberInvite({ ...EMPTY_MEMBER_INVITE }); }}>Créer un compte propriétaire / occupant</Button><Button taille="compact" icone="plus" onClick={openInvite}>Créer un compte administrateur</Button></div>
      </header>

      {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}
      {notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}

      {createdInvitation && <Card className="grid gap-3 border border-succes/30 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"><div><h2 className="font-bold text-encre">Invitation de {createdInvitation.user.fullName}</h2><Field libelle="Lien d’invitation (valable 7 jours)" readOnly value={createdInvitation.url} onFocus={(event) => event.currentTarget.select()} /></div><div className="flex justify-end gap-1"><TooltipIconButton label="Copier le lien d’invitation" onClick={() => void navigator.clipboard?.writeText(createdInvitation.url)} icon={<Copy size={17} aria-hidden="true" />} /><TooltipIconButton label="Préparer l’email d’invitation" onClick={() => { window.location.href = invitationMailto(); }} icon={<Mail size={17} aria-hidden="true" />} /><TooltipIconButton label="Fermer le lien d’invitation" onClick={() => setCreatedInvitation(null)} icon={<span aria-hidden="true">×</span>} /></div></Card>}

      <Card className="grid gap-4 p-4 md:grid-cols-[minmax(16rem,1fr)_minmax(12rem,.5fr)]">
        <Field
          libelle="Rechercher un compte"
          type="search"
          placeholder="Nom, téléphone ou courriel"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <SelectField
          libelle="Statut"
          value={filter}
          onChange={(event) => setFilter(event.target.value as typeof filter)}
          options={[
            { valeur: 'ALL', libelle: 'Tous les statuts' },
            ...Object.entries(statusLabels).map(([valeur, libelle]) => ({ valeur, libelle })),
          ]}
        />
      </Card>

      {loading ? (
        <Card className="p-5" aria-busy="true">Chargement des comptes…</Card>
      ) : rows.length === 0 ? (
        <Card className="p-6 text-sm text-encre-douce">Aucun compte ne correspond à cette recherche.</Card>
      ) : (
        <section className="space-y-3" aria-label="Comptes administrateurs">
          {rows.map((account) => {
            const assignedRoleNames = account.roleIds
              .map((id) => roleNameById.get(id) ?? id)
              .filter(Boolean);
            return (
              <Card as="article" key={account.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-encre">{account.fullName}</h2>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${account.status === 'ACTIVE' ? 'bg-succes-doux text-succes-texte' : account.status === 'INVITED' ? 'bg-attente-doux text-attente' : 'bg-ardoise-100 text-encre-douce'}`}>
                      {statusLabels[account.status]}
                    </span>
                    {account.userId === currentUserId && (
                      <span className="rounded-full bg-accent-doux px-2.5 py-1 text-xs font-semibold text-primaire">Votre compte</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-encre-douce">{account.phone}{account.email ? ` · ${account.email}` : ''}</p>
                  <p className="mt-1 text-xs text-encre-douce">
                    Rôle(s) : {assignedRoleNames.length ? assignedRoleNames.join(', ') : 'Aucun rôle attribué'}
                  </p>
                  <p className="mt-1 text-xs text-encre-douce">
                    Dernière connexion : {account.lastLoginAt ? new Date(account.lastLoginAt).toLocaleString('fr-SN') : 'Aucune connexion enregistrée'}
                    {' · '}Créé : {new Date(account.createdAt).getTime() ? new Date(account.createdAt).toLocaleDateString('fr-SN') : 'Compte initial'}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <TooltipIconButton
                    label={`Modifier les rôles de ${account.fullName}`}
                    onClick={() => { setRoleTarget(account); setRoleDraft([...account.roleIds]); setError(null); }}
                    icon={<Shield size={17} aria-hidden="true" />}
                  />
                  <TooltipIconButton
                    label={account.status === 'ACTIVE' ? 'Désactiver le compte' : account.status === 'INVITED' ? 'Activer le compte' : 'Réactiver le compte'}
                    disabled={account.userId === currentUserId && account.status === 'ACTIVE'}
                    onClick={() => { setTarget(account); setReason(''); setError(null); }}
                    icon={<Power size={17} aria-hidden="true" />}
                  />
                </div>
              </Card>
            );
          })}
        </section>
      )}

      {!loading && <section className="space-y-3" aria-label="Autres comptes de la plateforme">
        <h2 className="font-bold text-encre">Propriétaires, occupants et autres comptes</h2>
        {filteredMemberUsers.length === 0 ? <Card className="p-5 text-sm text-encre-douce">Aucun autre compte utilisateur.</Card> : <><Card className="overflow-x-auto p-0"><table className="w-full min-w-[860px] border-collapse text-left text-sm"><thead className="bg-fond text-xs uppercase tracking-wide text-encre-douce"><tr><th className="px-4 py-3">Nom</th><th className="px-4 py-3">Téléphone</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Rôle</th><th className="px-4 py-3">Tenant</th><th className="px-4 py-3">État</th><th className="px-4 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-bordure">{visibleMemberUsers.map((user) => <tr key={user.id} className="hover:bg-fond/60"><td className="px-4 py-3 font-semibold text-encre">{user.fullName}</td><td className="px-4 py-3 text-encre-douce">{user.phone}</td><td className="px-4 py-3 text-encre-douce">{user.email ?? '—'}</td><td className="px-4 py-3 text-encre">{user.role === 'INSTITUTION_ADMIN' ? 'Propriétaire' : user.role === 'OCCUPANT' ? 'Occupant' : user.role === 'DECIDER' ? 'Décideur' : user.role === 'FIELD_AGENT' ? 'Agent terrain' : user.role}</td><td className="px-4 py-3 text-encre-douce">{user.tenantId ? tenants.find((tenant) => tenant.id === user.tenantId)?.name ?? user.tenantId : 'À rattacher'}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${(!user.contactVerificationRequired || user.emailVerifiedAt || user.phoneVerifiedAt) ? 'bg-succes-doux text-succes-texte' : 'bg-attente-doux text-attente'}`}>{user.status === 'DISABLED' ? 'Désactivé' : (!user.contactVerificationRequired || user.emailVerifiedAt || user.phoneVerifiedAt) ? 'Vérifié' : 'Actif · à vérifier'}</span></td><td className="px-4 py-3 text-right">{(user.role === 'INSTITUTION_ADMIN' || user.role === 'OCCUPANT') && <TooltipIconButton label={`Modifier le rôle de ${user.fullName}`} onClick={() => { setMemberRoleTarget(user); setMemberRoleDraft(user.role === 'INSTITUTION_ADMIN' ? 'INSTITUTION_ADMIN' : 'OCCUPANT'); }} icon={<Shield size={17} aria-hidden="true" />} />}</td></tr>)}</tbody></table></Card>{filteredMemberUsers.length > MEMBER_PAGE_SIZE && <Pagination page={memberPage} totalItems={filteredMemberUsers.length} pageSize={MEMBER_PAGE_SIZE} onPageChange={setMemberPage} />}</>}
      </section>}

      <Modal open={inviteForm !== null} titre="Créer un compte administrateur" onClose={() => setInviteForm(null)} className="!fixed !left-1/2 !top-1/2 !m-0 !-translate-x-1/2 !-translate-y-1/2 max-w-lg">
        {inviteForm && (
          <form onSubmit={(event) => void submitInvite(event)} className="space-y-4">
            <Field
              libelle="Nom complet"
              required
              maxLength={80}
              value={inviteForm.fullName}
              onChange={(event) => setInviteForm({ ...inviteForm, fullName: event.target.value })}
            />
            <Field
              libelle="Téléphone mobile sénégalais"
              type="tel"
              required
              placeholder="+221 77 123 45 67"
              value={inviteForm.phone}
              onChange={(event) => setInviteForm({ ...inviteForm, phone: normalizeSenegalPhone(event.target.value) })}
            />
            <Field
              libelle="Courriel (facultatif)"
              type="email"
              maxLength={120}
              value={inviteForm.email}
              onChange={(event) => setInviteForm({ ...inviteForm, email: event.target.value })}
            />
            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold text-encre-douce">Rôles à attribuer</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {activeRoles.map((role) => (
                  <label key={role.id} className="flex min-h-10 items-center gap-2 rounded-xl border border-bordure px-3 text-sm text-encre">
                    <input
                      type="checkbox"
                      checked={inviteForm.roleIds.includes(role.id)}
                      onChange={() => toggleInviteRole(role.id)}
                    />
                    <span>{role.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" chargement={saving} texteChargement="Création…">Créer le compte</Button>
              <Button type="button" variante="secondaire" disabled={saving} onClick={() => setInviteForm(null)}>Annuler</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={memberInvite !== null} titre="Créer un compte propriétaire ou occupant" onClose={() => setMemberInvite(null)} className="!fixed !left-1/2 !top-1/2 !m-0 !-translate-x-1/2 !-translate-y-1/2 max-w-lg">
        {memberInvite && <form className="mx-auto grid w-full max-w-md gap-4" onSubmit={(event) => void submitMemberInvite(event)}>
          <p className="text-sm text-encre-douce">Le compte sera actif, sans tenant associé. L’utilisateur vérifiera son email avec le lien d’invitation, puis pourra terminer son rattachement depuis son interface.</p>
          <SelectField libelle="Type de compte" value={memberInvite.role} onChange={(event) => setMemberInvite({ ...memberInvite, role: event.target.value as MemberInviteForm['role'] })} options={[{ valeur: 'OCCUPANT', libelle: 'Occupant' }, { valeur: 'INSTITUTION_ADMIN', libelle: 'Propriétaire' }]} />
          <div className="grid gap-3 sm:grid-cols-2"><Field libelle="Prénom" required maxLength={60} value={memberInvite.firstName} onChange={(event) => setMemberInvite({ ...memberInvite, firstName: event.target.value })} /><Field libelle="Nom" required maxLength={60} value={memberInvite.lastName} onChange={(event) => setMemberInvite({ ...memberInvite, lastName: event.target.value })} /></div>
          <Field libelle="Téléphone mobile sénégalais" type="tel" required placeholder="+221 77 123 45 67" value={memberInvite.phone} onChange={(event) => setMemberInvite({ ...memberInvite, phone: normalizeSenegalPhone(event.target.value) })} />
          <Field libelle="Email" type="email" required maxLength={120} value={memberInvite.email} onChange={(event) => setMemberInvite({ ...memberInvite, email: event.target.value })} />
          {memberInviteError && <Message ton="erreur" titre="Compte non créé">{memberInviteError}</Message>}
          <div className="flex justify-end gap-2"><Button type="button" variante="secondaire" disabled={saving} onClick={() => setMemberInvite(null)}>Annuler</Button><Button type="submit" chargement={saving} texteChargement="Création…">Créer le compte</Button></div>
        </form>}
      </Modal>

      <Modal open={memberRoleTarget !== null} titre={memberRoleTarget ? `Modifier le rôle de ${memberRoleTarget.fullName}` : 'Modifier le rôle'} onClose={() => setMemberRoleTarget(null)} className="!fixed !left-1/2 !top-1/2 !m-0 !-translate-x-1/2 !-translate-y-1/2 max-w-lg"><div className="mx-auto grid w-full max-w-md gap-4"><p className="text-sm text-encre-douce">Ce rôle détermine l’espace auquel ce compte peut accéder. Les rôles de permissions du back-office restent réservés aux administrateurs.</p><SelectField libelle="Rôle du compte" value={memberRoleDraft} onChange={(event) => setMemberRoleDraft(event.target.value as typeof memberRoleDraft)} options={[{ valeur: 'INSTITUTION_ADMIN', libelle: 'Propriétaire' }, { valeur: 'OCCUPANT', libelle: 'Occupant' }]} /><div className="flex justify-end gap-2"><Button variante="secondaire" disabled={saving} onClick={() => setMemberRoleTarget(null)}>Annuler</Button><Button disabled={!memberRoleTarget || memberRoleTarget.role === memberRoleDraft} chargement={saving} texteChargement="Enregistrement…" onClick={() => void saveMemberRole()}>Enregistrer le rôle</Button></div></div></Modal>

      <Modal open={roleTarget !== null} titre={roleTarget ? `Rôles de ${roleTarget.fullName}` : 'Modifier les rôles'} onClose={() => setRoleTarget(null)} className="!fixed !left-1/2 !top-1/2 !m-0 !-translate-x-1/2 !-translate-y-1/2 max-w-lg">
        {roleTarget && <div className="space-y-4">
          <p className="text-sm text-encre-douce">Coche les rôles à attribuer à ce compte. Ses droits seront mis à jour avec ces rôles.</p>
          {activeRoles.length === 0 ? <p className="text-sm text-encre-douce">Aucun rôle actif disponible.</p> : <fieldset className="grid gap-2 sm:grid-cols-2"><legend className="sr-only">Rôles du compte</legend>{activeRoles.map((role) => <label key={role.id} className="flex min-h-11 items-center gap-3 rounded-xl border border-bordure px-3 text-sm text-encre"><input type="checkbox" checked={roleDraft.includes(role.id)} disabled={roleTarget.userId === currentUserId && role.systemProtected} onChange={(event) => setRoleDraft(event.target.checked ? [...roleDraft, role.id] : roleDraft.filter((id) => id !== role.id))} /><span>{role.name}</span>{role.systemProtected && <span className="ml-auto text-xs text-encre-douce">Protégé</span>}</label>)}</fieldset>}
          <div className="flex flex-wrap justify-end gap-2"><Button variante="secondaire" disabled={saving} onClick={() => setRoleTarget(null)}>Annuler</Button><Button disabled={roleDraft.length === 0} chargement={saving} texteChargement="Enregistrement…" onClick={() => void saveAccountRoles()}>Enregistrer les rôles</Button></div>
        </div>}
      </Modal>

      <ConfirmDialog
        open={target !== null}
        titre={target?.status === 'ACTIVE' ? 'Désactiver ce compte ?' : target?.status === 'INVITED' ? 'Activer ce compte invité ?' : 'Réactiver ce compte ?'}
        message={target?.status === 'ACTIVE'
          ? `L’accès de ${target.fullName} sera bloqué. Les données d’activité sont conservées.`
          : `${target?.fullName} pourra ouvrir une session avec les droits de ses rôles attribués.`}
        confirmation={target?.status === 'ACTIVE' ? 'Désactiver le compte' : target?.status === 'INVITED' ? 'Activer le compte' : 'Réactiver le compte'}
        danger={target?.status === 'ACTIVE'}
        chargement={saving}
        onClose={() => setTarget(null)}
        onConfirm={() => void confirmStatusChange()}
      >
        {target?.status === 'ACTIVE' && (
          <Field
            libelle="Motif (obligatoire)"
            required
            minLength={5}
            maxLength={200}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        )}
      </ConfirmDialog>
    </main>
  );
}
