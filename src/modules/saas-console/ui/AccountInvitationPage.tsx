import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { User } from '@core/contracts/domain-types';
import { Button, Card, Message } from '@shared/design-system';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

export function AccountInvitationPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const loginDemo = useAuthStore((state) => state.loginDemo);
  const { verifyUserInvitation } = useSaasTenants();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void verifyUserInvitation(token)
      .then((verified) => { if (active) setUser(verified); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : 'Le lien ne peut pas être vérifié.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, verifyUserInvitation]);

  async function continueToAccount() {
    if (!user) return;
    if (user.role === 'INSTITUTION_ADMIN') {
      navigate('/register', { replace: true, state: { invitedUser: user } });
      return;
    }
    await loginDemo(user.phone);
    navigate('/portal/link', { replace: true });
  }

  return <main className="mx-auto grid min-h-[calc(100dvh-8rem)] w-full max-w-xl place-items-center p-4">
    <Card className="w-full space-y-4 p-5 sm:p-7">
      <p className="text-sm font-semibold text-primaire">Invitation SamaPlace</p>
      <h1 className="text-2xl font-bold text-encre">{loading ? 'Vérification du lien…' : error ? 'Invitation indisponible' : 'Adresse email vérifiée'}</h1>
      {error ? <Message ton="erreur" titre="Lien invalide ou expiré">{error}</Message> : user && <>
        <p className="text-sm text-encre-douce">Bonjour {user.fullName}, ton adresse email est vérifiée. Tu peux continuer vers ton espace SamaPlace.</p>
        <dl className="grid gap-2 rounded-xl bg-fond p-3 text-sm sm:grid-cols-2"><div><dt className="text-xs text-encre-douce">Téléphone</dt><dd className="font-semibold text-encre">{user.phone}</dd></div><div><dt className="text-xs text-encre-douce">Email</dt><dd className="break-all font-semibold text-encre">{user.email}</dd></div></dl>
        <Button onClick={() => void continueToAccount()}>{user.role === 'INSTITUTION_ADMIN' ? 'Terminer la création de mon espace' : 'Rattacher mon compte avec un code'}</Button>
      </>}
      {!loading && error && <Link className="text-sm font-semibold text-lien" to="/login">Retour à la connexion</Link>}
    </Card>
  </main>;
}
