import { useEffect, useMemo, useState } from 'react';
import { Pencil } from 'lucide-react';
import type { PlatformSetting, PlatformSettingCategory } from '@core/contracts/domain-types';
import { Button, Card, ConfirmDialog, Field, Message, Modal, SelectField } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';
import { TooltipIconButton } from '@shared/ui-primitives/TooltipIconButton';

const categories: { value: PlatformSettingCategory | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Tous les thèmes' }, { value: 'IDENTITY', label: 'Identité' },
  { value: 'BILLING', label: 'Facturation' }, { value: 'NOTIFICATIONS', label: 'Notifications' },
  { value: 'SECURITY', label: 'Sécurité' }, { value: 'INTEGRATIONS', label: 'Intégrations' },
];
const labels: Record<string, string> = {
  'identity.name': 'Nom de la plateforme', 'identity.supportPhone': 'Téléphone du support',
  'billing.currencyCode': 'Devise', 'billing.timezone': 'Fuseau horaire',
  'notifications.paymentFailureSms': 'SMS en cas d’échec de paiement',
  'notifications.renewalReminderDays': 'Rappel avant renouvellement (jours)',
  'security.trialDurationDays': 'Durée d’essai par défaut (jours)',
};
const descriptions: Record<string, string> = {
  'identity.name': 'Nom affiché dans les interfaces et communications.',
  'identity.supportPhone': 'Numéro public du support SamaPlace.',
  'billing.currencyCode': 'Devise de référence des montants d’abonnement.',
  'billing.timezone': 'Fuseau utilisé pour les dates et échéances de la plateforme.',
  'notifications.paymentFailureSms': 'Active les rappels simulés après un échec de paiement.',
  'notifications.renewalReminderDays': 'Nombre de jours avant échéance pour le rappel.',
  'security.trialDurationDays': 'Durée proposée aux nouveaux comptes en période d’essai.',
};

export function SaasPlatformSettingsPage() {
  const { listPlatformSettings, savePlatformSetting } = useSaasTenants();
  const [settings, setSettings] = useState<PlatformSetting[]>([]);
  const [category, setCategory] = useState<PlatformSettingCategory | 'ALL'>('ALL');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<PlatformSetting | null>(null);
  const [draft, setDraft] = useState<string | number | boolean>('');
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() { setSettings(await listPlatformSettings()); }
  useEffect(() => { void refresh().catch(() => setError('Les paramètres ne sont pas disponibles.')).finally(() => setLoading(false)); }, [listPlatformSettings]);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('fr');
    return settings.filter((setting) => (category === 'ALL' || setting.category === category)
      && (!term || `${labels[setting.key] ?? setting.key} ${setting.key} ${descriptions[setting.key] ?? ''}`.toLocaleLowerCase('fr').includes(term)));
  }, [category, query, settings]);

  function beginEdit(setting: PlatformSetting) { setEditing(setting); setDraft(Array.isArray(setting.value) ? setting.value.join(', ') : setting.value as string | number | boolean); setError(null); }
  function draftValue(): PlatformSetting['value'] {
    if (!editing) return null;
    if (typeof editing.value === 'boolean') return Boolean(draft);
    if (typeof editing.value === 'number') return Number(draft);
    if (Array.isArray(editing.value)) return String(draft).split(',').map((item) => item.trim()).filter(Boolean);
    return String(draft);
  }

  async function save() {
    if (!editing) return;
    setSaving(true); setError(null); setNotice(null);
    try { await savePlatformSetting({ key: editing.key, category: editing.category, value: draftValue() }); await refresh(); setNotice(`${labels[editing.key] ?? editing.key} a été mis à jour.`); setEditing(null); setConfirm(false); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Le paramètre n’a pas pu être enregistré.'); }
    finally { setSaving(false); }
  }

  return <main className="mx-auto w-full max-w-6xl space-y-6">
    <header><p className="text-sm font-semibold text-primaire">Gestion de la plateforme</p><h1 className="mt-1 text-2xl font-bold text-encre">Paramètres de la plateforme</h1><p className="mt-1 text-sm text-encre-douce">Valeurs de configuration locales au prototype, validées et journalisées à chaque changement.</p></header>
    {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}{notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}
    <Card className="grid gap-4 p-4 md:grid-cols-[minmax(14rem,.6fr)_minmax(18rem,1fr)]"><SelectField libelle="Thème" value={category} onChange={(event) => setCategory(event.target.value as typeof category)} options={categories.map(({ value, label }) => ({ valeur: value, libelle: label }))} /><Field libelle="Rechercher un paramètre" type="search" placeholder="Nom, thème ou description" value={query} onChange={(event) => setQuery(event.target.value)} /></Card>
    {loading ? <Card className="p-5" aria-busy="true">Chargement des paramètres…</Card> : filtered.length === 0 ? <Card className="p-6 text-sm text-encre-douce">Aucun paramètre ne correspond à ces critères.</Card> : <Card as="section" className="p-0" aria-label="Paramètres disponibles">{filtered.map((setting, index) => <div key={setting.key}>
      {index > 0 && <hr className="border-0 border-t border-bordure" />}
      <article className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1.1fr)_auto] sm:items-center sm:px-5">
        <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-encre">{labels[setting.key] ?? setting.key}</h2><span className="rounded-full bg-ardoise-100 px-2 py-0.5 text-[10px] font-semibold text-encre-douce">{categories.find((item) => item.value === setting.category)?.label}</span></div><p className="mt-1 text-sm text-encre-douce">{descriptions[setting.key] ?? 'Paramètre de plateforme.'}</p></div>
        <div className="min-w-0"><p className="break-words text-sm font-semibold text-encre">{typeof setting.value === 'boolean' ? setting.value ? 'Activé' : 'Désactivé' : Array.isArray(setting.value) ? setting.value.join(', ') || 'Aucune valeur' : String(setting.value ?? '—')}</p><p className="mt-1 text-[11px] text-encre-douce">Modifié : {new Date(setting.updatedAt).getTime() ? new Date(setting.updatedAt).toLocaleString('fr-SN') : 'Valeur par défaut'}</p></div>
        <div className="flex justify-end"><TooltipIconButton label={`Modifier ${labels[setting.key] ?? setting.key}`} onClick={() => beginEdit(setting)} icon={<Pencil size={16} aria-hidden="true" />} /></div>
      </article>
    </div>)}</Card>}
    {editing && <Modal open={editing !== null} titre={`Modifier : ${labels[editing.key] ?? editing.key}`} onClose={() => setEditing(null)} className="!fixed !left-1/2 !top-1/2 !m-0 !-translate-x-1/2 !-translate-y-1/2 max-w-xl">
      <div className="mx-auto grid w-full max-w-md gap-4">
        {typeof editing.value === 'boolean' ? <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-encre"><input type="checkbox" checked={Boolean(draft)} onChange={(event) => setDraft(event.target.checked)} />Activer ce paramètre</label> : <Field libelle="Nouvelle valeur" type={typeof editing.value === 'number' ? 'number' : 'text'} min={typeof editing.value === 'number' ? '0' : undefined} step={typeof editing.value === 'number' ? '1' : undefined} value={String(draft)} onChange={(event) => setDraft(typeof editing.value === 'number' ? Number(event.target.value) : event.target.value)} required maxLength={120} />}
        <p className="text-xs text-encre-douce">La valeur sera validée, puis l’ancienne et la nouvelle valeur seront consignées dans le journal d’audit.</p>
        <div className="flex flex-wrap justify-end gap-2"><Button variante="secondaire" onClick={() => setEditing(null)}>Annuler</Button><Button onClick={() => setConfirm(true)}>Prévisualiser et enregistrer</Button></div>
      </div>
    </Modal>}    <ConfirmDialog open={confirm} titre="Confirmer ce paramètre ?" message={editing ? `${labels[editing.key] ?? editing.key} : ${String(draftValue())}. La modification sera journalisée.` : ''} confirmation="Confirmer la modification" chargement={saving} onClose={() => setConfirm(false)} onConfirm={() => void save()} />
  </main>;
}
