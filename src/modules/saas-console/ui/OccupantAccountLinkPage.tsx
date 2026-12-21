import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Field, Message } from '@shared/design-system';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

export function OccupantAccountLinkPage() {
  const navigate = useNavigate();
  const session = useAuthStore((state) => state.session);
  const loginDemo = useAuthStore((state) => state.loginDemo);
  const { linkOccupantAccount } = useSaasTenants();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setSaving(true);
    setError(null);
    try {
      const user = await linkOccupantAccount(session.user.id, code.trim().toUpperCase());
      await loginDemo(user.phone);
      navigate('/portal/accueil', { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Le compte n’a pas pu être rattaché.');
    } finally {
      setSaving(false);
    }
  }

  return <main className="mx-auto grid min-h-[calc(100dvh-8rem)] w-full max-w-xl place-items-center p-4">
    <Card className="w-full space-y-4 p-5 sm:p-7">
      <p className="text-sm font-semibold text-primaire">Compte occupant</p>
      <h1 className="text-2xl font-bold text-encre">Rattacher mon compte à un bailleur</h1>
      <p className="text-sm text-encre-douce">Saisis le code de rattachement que ton bailleur t’a transmis. Le numéro de téléphone du compte doit correspondre à celui de l’occupant associé au code.</p>
      {error && <Message ton="erreur" titre="Rattachement impossible">{error}</Message>}
      <form className="space-y-4" onSubmit={(event) => void submit(event)}>
        <Field libelle="Code du bailleur" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} required autoComplete="off" />
        <Button type="submit" chargement={saving} texteChargement="Vérification…">Valider le code</Button>
      </form>
    </Card>
  </main>;
}
