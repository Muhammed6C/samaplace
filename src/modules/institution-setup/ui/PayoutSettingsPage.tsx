import { useEffect, useState, type FormEvent } from 'react';
import type { PayoutConfiguration } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { Button, Card, Message } from '@shared/design-system';
import { useInstitutionSetup } from '@modules/institution-setup/application/useInstitutionSetup';

export function PayoutSettingsPage({ ctx }: { ctx: ExecutionContext }) {
  const { getPayoutConfiguration, savePayoutConfiguration, verifyPayoutConfiguration } = useInstitutionSetup(ctx);
  const [configuration, setConfiguration] = useState<PayoutConfiguration | null>(null);
  const [provider, setProvider] = useState<PayoutConfiguration['provider']>('WAVE');
  const [accountHolder, setAccountHolder] = useState('');
  const [accountIdentifier, setAccountIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void getPayoutConfiguration().then((result) => { if (active) setConfiguration(result); })
      .catch(() => { if (active) setError('Impossible de charger le compte d’encaissement.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [ctx.tenantId]);

  async function save() {
    setError(null); setNotice(null);
    try {
      const saved = await savePayoutConfiguration({ provider, accountHolder, accountIdentifier });
      setConfiguration(saved); setAccountIdentifier(''); setCode('');
      setNotice('Compte enregistré. Confirmez-le avec le code de démonstration pour activer les paiements.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Enregistrement impossible.'); }
  }

  async function verify() {
    setError(null); setNotice(null);
    try { setConfiguration(await verifyPayoutConfiguration(code)); setCode(''); setNotice('Compte vérifié. Les paiements de démonstration sont activés si les autres étapes sont complétées.'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Vérification impossible.'); }
  }

  return (
    <main className="mx-auto w-full max-w-2xl space-y-5 p-4 sm:p-6">
      <header><p className="text-sm font-semibold text-primaire">Configuration de l’espace</p><h1 className="mt-1 text-2xl font-bold text-encre">Compte d’encaissement</h1><p className="mt-2 text-sm text-encre-douce">Enregistrez le compte qui recevra les loyers. La vérification est simulée pour ce prototype.</p></header>
      {error && <Message ton="erreur" titre="Action impossible">{error}</Message>}
      {notice && <Message ton="succes" titre="Mise à jour enregistrée">{notice}</Message>}
      {loading ? <Card className="p-5" aria-busy="true"><p>Chargement…</p></Card> : (
        <>
          {configuration && <Card className="space-y-2 p-5"><p className="font-semibold">Compte enregistré</p><p>{configuration.provider} · {configuration.accountHolder} · •••• {configuration.accountLast4}</p><p className="text-sm">Statut : <strong>{configuration.status === 'VERIFIED' ? 'Vérifié' : 'Vérification requise'}</strong></p></Card>}
          <Card className="p-5"><form className="space-y-4" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void save(); }}>
            <h2 className="font-bold">{configuration ? 'Remplacer le compte' : 'Ajouter un compte'}</h2>
            <label className="block space-y-1 text-sm font-medium">Moyen d’encaissement<select className="min-h-11 w-full rounded-lg border border-bordure-champ bg-carte px-3" value={provider} onChange={(event) => setProvider(event.target.value as PayoutConfiguration['provider'])}><option value="WAVE">Wave</option><option value="ORANGE_MONEY">Orange Money</option><option value="FREE_MONEY">Free Money</option><option value="BANK">Compte bancaire</option></select></label>
            <label className="block space-y-1 text-sm font-medium">Nom du titulaire<input className="min-h-11 w-full rounded-lg border border-bordure-champ px-3" required value={accountHolder} onChange={(event) => setAccountHolder(event.target.value)} autoComplete="name" /></label>
            <label className="block space-y-1 text-sm font-medium">Numéro ou identifiant du compte<input className="min-h-11 w-full rounded-lg border border-bordure-champ px-3" required inputMode="numeric" minLength={8} maxLength={34} value={accountIdentifier} onChange={(event) => setAccountIdentifier(event.target.value)} autoComplete="off" /><span className="block text-xs text-encre-douce">La valeur complète n’est pas conservée ; seuls les quatre derniers chiffres sont enregistrés.</span></label>
            <Button onClick={() => void save()}>Enregistrer le compte</Button>
          </form></Card>
          {configuration?.status !== 'VERIFIED' && configuration && <Card className="p-5"><form className="space-y-4" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void verify(); }}><h2 className="font-bold">Vérification en deux étapes</h2><p className="text-sm text-encre-douce">Code de démonstration : <strong>123456</strong></p><label className="block space-y-1 text-sm font-medium">Code de vérification<input className="min-h-11 w-full rounded-lg border border-bordure-champ px-3" required inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value)} /></label><Button onClick={() => void verify()}>Vérifier le compte</Button></form></Card>}
        </>
      )}
      <p className="text-xs text-encre-douce">Prototype uniquement : aucune transaction ni donnée bancaire réelle n’est envoyée.</p>
    </main>
  );
}
