import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Power, Shield } from 'lucide-react';
import { Button, Card, ConfirmDialog, Field, Message, Modal, SelectField } from '@shared/design-system';
import type { PlatformAdminAccount, PlatformAdminRole } from '@core/contracts/domain-types';
import { normalizeSenegalPhone } from '@shared/utils/sn-phone';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';
import { TooltipIconButton } from '@shared/ui-primitives/TooltipIconButton';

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

const EMPTY_INVITE: InviteForm = { fullName: '', phone: '', email: '', roleIds: [] };

export function SaasAccountsPage() {
  const {
    listPlatformAccounts, listPlatformRoles, invitePlatformAccount, updatePlatformAccountStatus, assignPlatformRoles,
  } = useSaasTenants();
  const currentUserId = useAuthStore((state) => state.session?.user.id);
  const [accounts, setAccounts] = useState<PlatformAdminAccount[]>([]);
  const [roles, setRoles] = useState<PlatformAdminRole[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | PlatformAdminAccount['status']>('ALL');
  const [target, setTarget] = useState<PlatformAdminAccount | null>(null);
  const [reason, setReason] = useState('');
  const [inviteForm, setInviteForm] = useState<InviteForm | null>(null);
  const [roleTarget, setRoleTarget] = useState<PlatformAdminAccount | null>(null);
  const [roleDraft, setRoleDraft] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const [nextAccounts, nextRoles] = await Promise.all([listPlatformAccounts(), listPlatformRoles()]);
    setAccounts(nextAccounts);
    setRoles(nextRoles);
  }

  useEffect(() => {
    void refresh()
      .catch(() => setError('Les comptes administrateurs sont indisponibles.'))
      .finally(() => setLoading(false));
  }, [listPlatformAccounts, listPlatformRoles]);

  const activeRoles = useMemo(() => roles.filter((role) => role.status === 'ACTIVE'), [roles]);
  const roleNameById = useMemo(() => new Map(roles.map((role) => [role.id, role.name])), [roles]);

  const rows = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('fr');
    return accounts.filter((account) =>
      (filter === 'ALL' || account.status === filter)
      && (!term || `${account.fullName} ${account.phone} ${account.email ?? ''}`.toLocaleLowerCase('fr').includes(term))
    );
  }, [accounts, filter, query]);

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
      await refresh();
      setInviteForm(null);
      setNotice(`L’invitation de ${created.fullName} a été enregistrée. Activez son compte lorsqu’il est prêt.`);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'L’invitation n’a pas pu être créée.');
    } finally {
      setSaving(false);
    }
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

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primaire">Gestion de la plateforme</p>
          <h1 className="mt-1 text-2xl font-bold text-encre">Comptes administrateurs</h1>
          <p className="mt-1 text-sm text-encre-douce">
            Invitez des opérateurs, consultez leurs rôles, leur dernière connexion et gérez leur accès.
          </p>
        </div>
        <Button taille="compact" icone="plus" onClick={openInvite}>Créer un compte administrateur</Button>
      </header>

      {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}
      {notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}

      <Card className="grid gap-4 p-4 md:grid-cols-[minmax(16rem,1fr)_minmax(12rem,.5fr)]">
        <Field
          libelle="Rechercher un administrateur"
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
