import { useEffect, useState, type FormEvent } from 'react';
import { Check, Clock3, MailPlus, UserRound, UserRoundX } from 'lucide-react';
import type { TeamMember } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { Button, Card, Message, Skeleton } from '@shared/design-system';
import { useInstitutionSetup } from '@modules/institution-setup/application/useInstitutionSetup';

const STATUS_LABELS: Record<TeamMember['status'], string> = {
  INVITED: 'Invitation en attente',
  ACTIVE: 'Accès actif',
  REVOKED: 'Accès révoqué',
};

const STATUS_STYLES: Record<TeamMember['status'], string> = {
  INVITED: 'bg-attente-doux text-attente',
  ACTIVE: 'bg-succes-doux text-succes-texte',
  REVOKED: 'bg-desactive text-encre-douce',
};

export function TeamSettingsPage({ ctx }: { ctx: ExecutionContext }) {
  const { listTeamMembers, inviteAccountant, updateTeamMemberStatus } = useInstitutionSetup(ctx);
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);

  async function refresh() {
    setMembers(await listTeamMembers());
  }

  useEffect(() => {
    let active = true;
    void listTeamMembers().then((result) => { if (active) setMembers(result); })
      .catch(() => { if (active) setError('Impossible de charger les membres de l’équipe.'); });
    return () => { active = false; };
  }, [ctx.tenantId]);

  async function handleInvite() {
    setError(null); setNotice(null);
    try {
      await inviteAccountant({ fullName, phone });
      setFullName(''); setPhone('');
      setNotice('Invitation simulée enregistrée. Aucun SMS n’a été envoyé.');
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Invitation impossible.'); }
  }

  async function updateStatus(member: TeamMember, status: 'ACTIVE' | 'REVOKED') {
    const action = status === 'REVOKED' ? 'révoquer définitivement cet accès' : 'confirmer l’activation de ce membre';
    if (!window.confirm(`Voulez-vous ${action} ?`)) return;
    setBusyMemberId(member.id); setError(null); setNotice(null);
    try {
      const updated = await updateTeamMemberStatus(member.id, status);
      setMembers((current) => current?.map((item) => item.id === updated.id ? updated : item) ?? [updated]);
      setNotice(status === 'ACTIVE' ? 'Accès du comptable activé.' : 'Accès du comptable révoqué.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Modification impossible.'); }
    finally { setBusyMemberId(null); }
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <header>
        <p className="text-sm font-semibold text-primaire">Configuration de l’espace</p>
        <h1 className="mt-1 text-2xl font-bold text-encre">Membres de l’équipe</h1>
        <p className="mt-2 max-w-2xl text-sm text-encre-douce">Invitez un comptable à consulter les échéances et les paiements. L’invitation est simulée dans ce prototype.</p>
      </header>

      {error && <Message ton="erreur" titre="Action impossible">{error}</Message>}
      {notice && <Message ton="succes" titre="Mise à jour enregistrée">{notice}</Message>}

      <Card className="p-5 sm:p-6">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void handleInvite(); }}>
          <div className="sm:col-span-2"><h2 className="font-bold text-encre">Inviter un comptable</h2><p className="mt-1 text-sm text-encre-douce">Un compte en attente ne peut pas encore se connecter.</p></div>
          <label className="block space-y-1 text-sm font-medium text-encre">Nom complet<input className="min-h-11 w-full rounded-champ border border-bordure-champ bg-carte px-3" required value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" /></label>
          <label className="block space-y-1 text-sm font-medium text-encre">Téléphone sénégalais<input className="min-h-11 w-full rounded-champ border border-bordure-champ bg-carte px-3" required placeholder="+221 77 123 45 67" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" /></label>
          <div className="sm:col-span-2"><Button type="submit" icone="plus">Enregistrer l’invitation</Button></div>
        </form>
      </Card>

      <section aria-labelledby="team-list-title" className="space-y-3">
        <div className="flex items-end justify-between gap-3"><div><p className="text-sm text-encre-douce">Accès à cet espace</p><h2 id="team-list-title" className="mt-1 text-xl font-bold text-encre">Invitations et membres</h2></div>{members && <span className="rounded-full bg-accent-doux px-3 py-1 text-sm font-semibold text-primaire">{members.length}</span>}</div>
        {members === null ? <Skeleton forme="carte" className="h-28" /> : members.length === 0 ? (
          <Card className="p-6 text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-accent-doux text-primaire"><UserRound size={22} aria-hidden="true" /></span><p className="mt-3 font-semibold text-encre">Aucun membre invité</p><p className="mt-1 text-sm text-encre-douce">Les invitations enregistrées apparaîtront ici.</p></Card>
        ) : members.map((member) => (
          <Card key={member.id} as="article" className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent-doux text-primaire" aria-hidden="true"><UserRound size={20} /></span>
            <div className="min-w-0 flex-1"><p className="truncate font-semibold text-encre">{member.fullName}</p><p className="mt-1 text-sm text-encre-douce">Comptable · {member.phone}</p><p className="mt-1 text-xs text-encre-douce">Ajouté le {new Intl.DateTimeFormat('fr-SN', { dateStyle: 'medium' }).format(new Date(member.createdAt))}</p></div>
            <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${STATUS_STYLES[member.status]}`}>
              {member.status === 'INVITED' ? <Clock3 size={14} aria-hidden="true" /> : member.status === 'ACTIVE' ? <Check size={14} aria-hidden="true" /> : <UserRoundX size={14} aria-hidden="true" />}{STATUS_LABELS[member.status]}
            </span>
            <div className="flex flex-wrap gap-2">
              {member.status === 'INVITED' && <Button taille="compact" icone="coche" chargement={busyMemberId === member.id} onClick={() => void updateStatus(member, 'ACTIVE')}>Activer</Button>}
              {member.status === 'ACTIVE' && <Button taille="compact" variante="danger" icone="croix" chargement={busyMemberId === member.id} onClick={() => void updateStatus(member, 'REVOKED')}>Révoquer l’accès</Button>}
              {member.status === 'INVITED' && <Button taille="compact" variante="discret" icone="croix" chargement={busyMemberId === member.id} onClick={() => void updateStatus(member, 'REVOKED')}>Annuler</Button>}
            </div>
          </Card>
        ))}
      </section>
      <p className="text-xs text-encre-douce"><MailPlus size={14} className="mr-1 inline" aria-hidden="true" />Aucune invitation SMS n’est envoyée ; les statuts et accès sont simulés localement.</p>
    </main>
  );
}
