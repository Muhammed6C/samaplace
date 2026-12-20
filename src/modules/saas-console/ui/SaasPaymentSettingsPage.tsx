import { useEffect, useState } from 'react';
import type { PlatformPaymentProvider, PlatformPaymentSettings } from '@core/contracts/domain-types';
import { Button, Card, ConfirmDialog, Message } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';
import { PaymentProviderLogo } from '@shared/ui-primitives/PaymentProviderLogo';

const providers: { id: PlatformPaymentProvider; label: string }[] = [
  { id: 'WAVE', label: 'Wave' }, { id: 'ORANGE_MONEY', label: 'Orange Money' },
  { id: 'FREE_MONEY', label: 'Free Money' }, { id: 'BANK', label: 'Virement bancaire' }, { id: 'CARD', label: 'Carte bancaire' },
];

export function SaasPaymentSettingsPage() {
  const { getPaymentSettings, savePaymentSettings } = useSaasTenants();
  const [settings, setSettings] = useState<PlatformPaymentSettings | null>(null);
  const [draft, setDraft] = useState({ enabledProviders: ['WAVE', 'ORANGE_MONEY', 'FREE_MONEY'] as PlatformPaymentProvider[], gracePeriodDays: 3, feePercent: '0' });
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void getPaymentSettings().then((value) => {
      setSettings(value);
      setDraft({ enabledProviders: value.enabledProviders, gracePeriodDays: value.gracePeriodDays, feePercent: String(value.feePercentBasisPoints / 100) });
    }).catch(() => setError('Les règles de paiement sont indisponibles.')).finally(() => setLoading(false));
  }, [getPaymentSettings]);

  function toggleProvider(provider: PlatformPaymentProvider) {
    setDraft((current) => ({ ...current, enabledProviders: current.enabledProviders.includes(provider)
      ? current.enabledProviders.filter((item) => item !== provider)
      : [...current.enabledProviders, provider] }));
  }

  async function save() {
    setSaving(true); setError(null); setNotice(null);
    try {
      const updated = await savePaymentSettings({ enabledProviders: draft.enabledProviders, gracePeriodDays: draft.gracePeriodDays, feePercentBasisPoints: Math.round(Number(draft.feePercent) * 100) });
      setSettings(updated); setDraft({ enabledProviders: updated.enabledProviders, gracePeriodDays: updated.gracePeriodDays, feePercent: String(updated.feePercentBasisPoints / 100) });
      setNotice(`Règles enregistrées le ${new Date(updated.updatedAt).toLocaleString('fr-SN')}.`); setConfirm(false);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Enregistrement impossible.'); }
    finally { setSaving(false); }
  }

  return <main className="mx-auto w-full max-w-4xl space-y-6">
    <header><p className="text-sm font-semibold text-primaire">Paiements</p><h1 className="mt-1 text-2xl font-bold text-encre">Règles de paiement</h1><p className="mt-1 text-sm text-encre-douce">Configuration de démonstration conservée dans ce navigateur.</p></header>
    {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}{notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}
    {loading ? <Card className="p-5" aria-busy="true">Chargement des règles…</Card> : <Card className="p-5 sm:p-6"><form className="space-y-6" onSubmit={(event) => { event.preventDefault(); setConfirm(true); }}>
      <fieldset><legend className="font-bold text-encre">Moyens activés</legend><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{providers.map((provider) => { const checked = draft.enabledProviders.includes(provider.id); return <label key={provider.id} className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm font-semibold text-encre transition-colors ${checked ? 'border-primaire/40 bg-accent-doux/40' : 'border-bordure bg-carte hover:bg-fond'}`}><input className="accent-primaire" type="checkbox" checked={checked} onChange={() => toggleProvider(provider.id)} /><PaymentProviderLogo provider={provider.id} /><span>{provider.label}</span></label>; })}</div></fieldset>
      <label className="grid max-w-sm gap-1.5 text-xs font-semibold text-encre-douce">Délai de grâce après échéance (jours)<input className="min-h-11 rounded-xl border border-bordure-champ bg-carte px-3 text-sm text-encre" type="number" min="0" max="90" step="1" required value={draft.gracePeriodDays} onChange={(event) => setDraft({ ...draft, gracePeriodDays: Number(event.target.value) })} /></label>
      <label className="grid max-w-sm gap-1.5 text-xs font-semibold text-encre-douce">Frais plateforme (%)<input className="min-h-11 rounded-xl border border-bordure-champ bg-carte px-3 text-sm text-encre" type="number" min="0" max="100" step="0.01" required value={draft.feePercent} onChange={(event) => setDraft({ ...draft, feePercent: event.target.value })} /></label>
      {settings && <p className="text-xs text-encre-douce">Dernière mise à jour : {new Date(settings.updatedAt).getTime() ? new Date(settings.updatedAt).toLocaleString('fr-SN') : 'valeurs par défaut'}.</p>}
      <Button type="submit">Prévisualiser les changements</Button>
    </form></Card>}
    <ConfirmDialog open={confirm} titre="Enregistrer ces règles ?" message={`${draft.enabledProviders.length} moyen(s) activé(s) · délai de grâce de ${draft.gracePeriodDays} jour(s) · frais de ${draft.feePercent} %. Ces paramètres sont une configuration de démonstration.`} confirmation="Confirmer l’enregistrement" chargement={saving} onClose={() => setConfirm(false)} onConfirm={() => void save()} />
  </main>;
}
