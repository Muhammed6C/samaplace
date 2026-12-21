import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import type { PlatformPromoCode, PlatformPromotion, SubscriptionPlan } from '@core/contracts/domain-types';
import { Button, Card, ConfirmDialog, Message, Tabs } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';
import { TooltipIconButton } from '@shared/ui-primitives/TooltipIconButton';
import { Pagination } from '@shared/ui-primitives/Pagination';

type PromotionDraft = {
  id?: string; name: string; description: string; discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: string; planIds: string[]; startsAt: string; endsAt: string; maxRedemptions: string;
  perClientLimit: string; status: PlatformPromotion['status'];
};
type CodeDraft = {
  id?: string; code: string; status: PlatformPromoCode['status']; discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: string; planIds: string[]; maxRedemptions: string; perClientLimit: string; startsAt: string; endsAt: string;
};
const localDateTime = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
const toLocalInput = (value: string) => new Date(Date.parse(value) - new Date(value).getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
const EMPTY_PROMOTION: PromotionDraft = { name: '', description: '', discountType: 'PERCENTAGE', discountValue: '10', planIds: [], startsAt: localDateTime(), endsAt: '', maxRedemptions: '', perClientLimit: '', status: 'ACTIVE' };
const EMPTY_CODE: CodeDraft = { code: '', status: 'ACTIVE', discountType: 'PERCENTAGE', discountValue: '10', planIds: [], maxRedemptions: '', perClientLimit: '', startsAt: localDateTime(), endsAt: '' };
const promotionLabels: Record<PlatformPromotion['status'], string> = { DRAFT: 'Brouillon', SCHEDULED: 'Programmée', ACTIVE: 'Active', PAUSED: 'En pause', EXPIRED: 'Terminée', ARCHIVED: 'Clôturée' };
const codeLabels: Record<PlatformPromoCode['status'], string> = { ACTIVE: 'Actif', PAUSED: 'En pause', EXPIRED: 'Expiré', ARCHIVED: 'Clôturé' };
const PAGE_SIZE = 8;
const formatDate = (value: string | null) => value ? new Date(value).toLocaleString('fr-SN', { dateStyle: 'short', timeStyle: 'short' }) : 'Sans date de fin';

const fieldClass = 'min-h-11 w-full rounded-xl border border-bordure-champ bg-carte px-3 text-sm text-encre';
const labelClass = 'grid gap-1.5 text-xs font-semibold text-encre-douce';
const optionalInteger = (value: string) => value.trim() ? Number(value) : null;

function PlanMultiSelect({ label, plans, value, onChange }: {
  label: string;
  plans: SubscriptionPlan[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const selected = plans.filter((plan) => value.includes(plan.id));
  return <details className="group relative md:col-span-2">
    <summary className={`${labelClass} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
      <span>{label}</span>
      <span className={`${fieldClass} flex items-center justify-between gap-3`}>
        <span className="truncate text-encre">{selected.length ? selected.map((plan) => plan.name).join(', ') : 'Sélectionner les offres'}</span>
        <span className="shrink-0 text-encre-douce">{selected.length} sélectionnée(s)⌄</span>
      </span>
    </summary>
    <div className="absolute inset-x-0 top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-xl border border-bordure bg-carte p-2 shadow-lg">
      {plans.map((plan) => <label key={plan.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm text-encre hover:bg-fond">
        <input type="checkbox" className="size-4 accent-primaire" checked={value.includes(plan.id)} onChange={(event) => onChange(event.target.checked ? [...value, plan.id] : value.filter((id) => id !== plan.id))} />
        <span className="min-w-0 flex-1">{plan.name}</span>
        <span className="shrink-0 text-xs text-encre-douce">{plan.priceFcfa.toLocaleString('fr-SN')} FCFA</span>
      </label>)}
    </div>
  </details>;
}

export function SaasPromotionsPage() {
  const { listPromotions, savePromotion, listPromoCodes, savePromoCode, listPlans } = useSaasTenants();
  const [promotions, setPromotions] = useState<PlatformPromotion[]>([]);
  const [codes, setCodes] = useState<PlatformPromoCode[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [promotionDraft, setPromotionDraft] = useState<PromotionDraft | null>(null);
  const [codeDraft, setCodeDraft] = useState<CodeDraft | null>(null);
  const [preview, setPreview] = useState<{ kind: 'promotion' | 'code'; value: PromotionDraft | CodeDraft } | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewPlanId, setPreviewPlanId] = useState('');
  const [previewPrice, setPreviewPrice] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('promotions');
  const [promotionPage, setPromotionPage] = useState(1);
  const [codePage, setCodePage] = useState(1);

  async function refresh() {
    const [nextPromotions, nextCodes, nextPlans] = await Promise.all([listPromotions(), listPromoCodes(), listPlans(true)]);
    setPromotions(nextPromotions.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    setCodes(nextCodes.sort((a, b) => a.code.localeCompare(b.code)));
    setPlans(nextPlans.filter((plan) => plan.status === 'ACTIVE'));
  }
  useEffect(() => { void refresh().catch(() => setError('Les promotions n’ont pas pu être chargées.')).finally(() => setLoading(false)); }, []);

  const chosenPlan = useMemo(() => plans.find((plan) => plan.id === previewPlanId), [plans, previewPlanId]);
  const previewDiscount = useMemo(() => {
    if (!chosenPlan || !promotionDraft) return null;
    const value = Number(promotionDraft.discountValue);
    const amount = promotionDraft.discountType === 'PERCENTAGE' ? Math.round(chosenPlan.priceFcfa * value / 100) : value;
    return Math.max(0, chosenPlan.priceFcfa - Math.min(chosenPlan.priceFcfa, amount));
  }, [chosenPlan, promotionDraft]);

  function submitPromotion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!promotionDraft) return; setPreviewError(null); setPreview({ kind: 'promotion', value: promotionDraft });
  }
  function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!codeDraft) return;
    if (!codeDraft.planIds.length) { setError('Sélectionnez au moins une offre pour ce code.'); return; }
    setError(null); setPreviewError(null); setPreview({ kind: 'code', value: codeDraft });
  }
  async function confirmSave() {
    if (!preview) return;
    setSaving(true); setError(null); setPreviewError(null); setNotice(null);
    try {
      if (preview.kind === 'promotion') {
        const value = preview.value as PromotionDraft;
        await savePromotion({ id: value.id, name: value.name.trim(), description: value.description.trim(),
          discount: value.discountType === 'PERCENTAGE' ? { type: 'PERCENTAGE', valueBasisPoints: Math.round(Number(value.discountValue) * 100) } : { type: 'FIXED_AMOUNT', valueFcfa: Number(value.discountValue) },
          planIds: value.planIds, startsAt: new Date(value.startsAt).toISOString(), endsAt: value.endsAt ? new Date(value.endsAt).toISOString() : null,
          maxRedemptions: optionalInteger(value.maxRedemptions), perClientLimit: optionalInteger(value.perClientLimit), status: value.status });
        setPromotionDraft(null);
      } else {
        const value = preview.value as CodeDraft;
        await savePromoCode({ id: value.id, code: value.code, status: value.status,
          discount: value.discountType === 'PERCENTAGE' ? { type: 'PERCENTAGE', valueBasisPoints: Math.round(Number(value.discountValue) * 100) } : { type: 'FIXED_AMOUNT', valueFcfa: Number(value.discountValue) },
          planIds: value.planIds, maxRedemptions: optionalInteger(value.maxRedemptions), perClientLimit: optionalInteger(value.perClientLimit), startsAt: new Date(value.startsAt).toISOString(), endsAt: value.endsAt ? new Date(value.endsAt).toISOString() : null });
        setCodeDraft(null);
      }
      setPreview(null);
      setNotice('Les paramètres promotionnels sont enregistrés.');
      try {
        await refresh();
      } catch {
        setError('Enregistrement effectué, mais la liste n’a pas pu être actualisée.');
      }
    } catch (reason) { setPreviewError(reason instanceof Error ? reason.message : 'Enregistrement impossible.'); }
    finally { setSaving(false); }
  }

  function editPromotion(promotion: PlatformPromotion) {
    setPromotionDraft({ id: promotion.id, name: promotion.name, description: promotion.description,
      discountType: promotion.discount.type, discountValue: String(promotion.discount.type === 'PERCENTAGE' ? promotion.discount.valueBasisPoints / 100 : promotion.discount.valueFcfa),
      planIds: promotion.planIds, startsAt: toLocalInput(promotion.startsAt), endsAt: promotion.endsAt ? toLocalInput(promotion.endsAt) : '',
      maxRedemptions: promotion.maxRedemptions?.toString() ?? '', perClientLimit: promotion.perClientLimit?.toString() ?? '', status: promotion.status });
  }
  function editCode(code: PlatformPromoCode) {
    setCodeDraft({ id: code.id, code: code.code, status: code.status,
      discountType: code.discount.type, discountValue: String(code.discount.type === 'PERCENTAGE' ? code.discount.valueBasisPoints / 100 : code.discount.valueFcfa),
      planIds: code.planIds, maxRedemptions: code.maxRedemptions?.toString() ?? '', perClientLimit: code.perClientLimit?.toString() ?? '', startsAt: toLocalInput(code.startsAt), endsAt: code.endsAt ? toLocalInput(code.endsAt) : '' });
  }

  function openNewCode() {
    setCodeDraft({ ...EMPTY_CODE, startsAt: localDateTime() });
    setPromotionDraft(null);
    setError(null);
  }

  return <main className="mx-auto w-full max-w-6xl space-y-6">
    <header><Link to="/saas" className="text-sm font-semibold text-lien">← Console SaaS</Link><div className="mt-2 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold text-encre">Promotions et codes</h1><p className="mt-1 text-sm text-encre-douce">Promotions automatiques par offre et période, ou codes promo autonomes.</p></div><div className="flex gap-2"><Button taille="compact" variante="secondaire" onClick={openNewCode}>Créer un code</Button><Button taille="compact" onClick={() => { setPromotionDraft({ ...EMPTY_PROMOTION }); setCodeDraft(null); }}>Créer une promotion</Button></div></div></header>
    {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}{notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}
    {(promotionDraft || codeDraft) && <Card as="section" className="p-4 sm:p-6"><form onSubmit={promotionDraft ? submitPromotion : submitCode} className="grid gap-4 md:grid-cols-2">
      {promotionDraft ? <>
        <h2 className="text-lg font-bold text-encre md:col-span-2">{promotionDraft.id ? 'Modifier la promotion' : 'Nouvelle promotion'}</h2>
        <label className={labelClass}>Nom<input className={fieldClass} required maxLength={80} value={promotionDraft.name} onChange={(e) => setPromotionDraft({ ...promotionDraft, name: e.target.value })} /></label>
        <label className={labelClass}>Statut<select className={fieldClass} value={promotionDraft.status} onChange={(e) => setPromotionDraft({ ...promotionDraft, status: e.target.value as PromotionDraft['status'] })}>{(['DRAFT','SCHEDULED','ACTIVE','PAUSED','ARCHIVED'] as const).map((status) => <option key={status} value={status}>{promotionLabels[status]}</option>)}</select></label>
        <label className={labelClass}>Description<input className={fieldClass} maxLength={240} value={promotionDraft.description} onChange={(e) => setPromotionDraft({ ...promotionDraft, description: e.target.value })} /></label>
        <label className={labelClass}>Type de réduction<select className={fieldClass} value={promotionDraft.discountType} onChange={(e) => setPromotionDraft({ ...promotionDraft, discountType: e.target.value as PromotionDraft['discountType'] })}><option value="PERCENTAGE">Pourcentage</option><option value="FIXED_AMOUNT">Montant fixe en FCFA</option></select></label>
        <label className={labelClass}>Réduction {promotionDraft.discountType === 'PERCENTAGE' ? '(%)' : '(FCFA)'}<input className={fieldClass} type="number" min="0.01" step={promotionDraft.discountType === 'PERCENTAGE' ? '0.01' : '1'} required value={promotionDraft.discountValue} onChange={(e) => setPromotionDraft({ ...promotionDraft, discountValue: e.target.value })} /></label>
        <label className={labelClass}>Limite d’utilisations (vide = illimitée)<input className={fieldClass} type="number" min="1" step="1" value={promotionDraft.maxRedemptions} onChange={(e) => setPromotionDraft({ ...promotionDraft, maxRedemptions: e.target.value })} /></label>
        <label className={labelClass}>Limite par client (vide = illimitée)<input className={fieldClass} type="number" min="1" step="1" value={promotionDraft.perClientLimit} onChange={(e) => setPromotionDraft({ ...promotionDraft, perClientLimit: e.target.value })} /></label>
        <label className={labelClass}>Début<input className={fieldClass} type="datetime-local" required value={promotionDraft.startsAt} onChange={(e) => setPromotionDraft({ ...promotionDraft, startsAt: e.target.value })} /></label>
        <label className={labelClass}>Fin (facultative)<input className={fieldClass} type="datetime-local" min={promotionDraft.startsAt} value={promotionDraft.endsAt} onChange={(e) => setPromotionDraft({ ...promotionDraft, endsAt: e.target.value })} /></label>
        <PlanMultiSelect label="Offres concernées" plans={plans} value={promotionDraft.planIds} onChange={(planIds) => setPromotionDraft({ ...promotionDraft, planIds })} />
        <div className="flex gap-2 md:col-span-2"><Button type="submit">Aperçu et confirmer</Button><Button type="button" variante="secondaire" onClick={() => setPromotionDraft(null)}>Annuler</Button></div>
      </> : codeDraft && <>
        <h2 className="text-lg font-bold text-encre md:col-span-2">{codeDraft.id ? 'Modifier le code' : 'Nouveau code promo autonome'}</h2>
        <label className={labelClass}>Code (normalisé en majuscules)<input className={fieldClass} required minLength={3} maxLength={30} pattern="[A-Za-z0-9][A-Za-z0-9-]{2,29}" value={codeDraft.code} onChange={(e) => setCodeDraft({ ...codeDraft, code: e.target.value.toUpperCase() })} /></label>
        <label className={labelClass}>Type de réduction<select className={fieldClass} value={codeDraft.discountType} onChange={(e) => setCodeDraft({ ...codeDraft, discountType: e.target.value as CodeDraft['discountType'] })}><option value="PERCENTAGE">Pourcentage</option><option value="FIXED_AMOUNT">Montant fixe en FCFA</option></select></label>
        <label className={labelClass}>Réduction {codeDraft.discountType === 'PERCENTAGE' ? '(%)' : '(FCFA)'}<input className={fieldClass} type="number" min="0.01" step={codeDraft.discountType === 'PERCENTAGE' ? '0.01' : '1'} required value={codeDraft.discountValue} onChange={(e) => setCodeDraft({ ...codeDraft, discountValue: e.target.value })} /></label>
        <label className={labelClass}>Statut<select className={fieldClass} value={codeDraft.status} onChange={(e) => setCodeDraft({ ...codeDraft, status: e.target.value as CodeDraft['status'] })}>{(['ACTIVE','PAUSED','ARCHIVED'] as const).map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
        <PlanMultiSelect label="Offres concernées par ce code" plans={plans} value={codeDraft.planIds} onChange={(planIds) => setCodeDraft({ ...codeDraft, planIds })} />
        <label className={labelClass}>Limite totale (vide = illimitée)<input className={fieldClass} type="number" min="1" step="1" value={codeDraft.maxRedemptions} onChange={(e) => setCodeDraft({ ...codeDraft, maxRedemptions: e.target.value })} /></label>
        <label className={labelClass}>Limite par client (vide = illimitée)<input className={fieldClass} type="number" min="1" step="1" value={codeDraft.perClientLimit} onChange={(e) => setCodeDraft({ ...codeDraft, perClientLimit: e.target.value })} /></label>
        <label className={labelClass}>Début<input className={fieldClass} type="datetime-local" required value={codeDraft.startsAt} onChange={(e) => setCodeDraft({ ...codeDraft, startsAt: e.target.value })} /></label>
        <label className={labelClass}>Fin (facultative)<input className={fieldClass} type="datetime-local" min={codeDraft.startsAt} value={codeDraft.endsAt} onChange={(e) => setCodeDraft({ ...codeDraft, endsAt: e.target.value })} /></label>
        <div className="flex gap-2 md:col-span-2"><Button type="submit">Aperçu et confirmer</Button><Button type="button" variante="secondaire" onClick={() => setCodeDraft(null)}>Annuler</Button></div>
      </>}
    </form></Card>}

    {promotionDraft && <Card className="p-4"><label className={labelClass}>Tester la réduction sur un prix d’abonnement<select className={fieldClass} value={previewPlanId} onChange={(e) => setPreviewPlanId(e.target.value)}><option value="">Choisir une offre</option>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}</select></label>{chosenPlan && <label className={`${labelClass} mt-3`}>Prix de référence (FCFA)<input className={fieldClass} type="number" min="0" step="1" value={previewPrice || String(chosenPlan.priceFcfa)} onChange={(e) => setPreviewPrice(e.target.value)} /></label>}{chosenPlan && <p className="mt-3 text-sm font-semibold text-encre">Après réduction : {Math.max(0, Number(previewPrice || chosenPlan.priceFcfa) - Math.min(Number(previewPrice || chosenPlan.priceFcfa), promotionDraft.discountType === 'PERCENTAGE' ? Math.round(Number(previewPrice || chosenPlan.priceFcfa) * Number(promotionDraft.discountValue) / 100) : Number(promotionDraft.discountValue))).toLocaleString('fr-SN')} FCFA</p>}{previewDiscount !== null && !previewPrice && <span className="sr-only">Prix catalogue après remise : {previewDiscount} FCFA</span>}</Card>}

    {loading ? <Card className="p-5" aria-busy="true">Chargement des promotions…</Card> : <Tabs
      label="Suivi des promotions et codes promo"
      actif={activeTab}
      onChange={setActiveTab}
      items={[
        { id: 'promotions', libelle: `Promotions (${promotions.length})`, contenu: <Card className="overflow-hidden p-0">
          {promotions.length === 0 ? <p className="p-6 text-sm text-encre-douce">Aucune promotion enregistrée.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] border-collapse text-left text-sm"><thead className="bg-[#e8f5ff] text-xs uppercase tracking-wide text-[#536579]"><tr><th className="px-4 py-3">Promotion</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3">Réduction / offres</th><th className="px-4 py-3">Début</th><th className="px-4 py-3">Fin</th><th className="px-4 py-3">Utilisations</th><th className="px-4 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-bordure">{promotions.slice((promotionPage - 1) * PAGE_SIZE, promotionPage * PAGE_SIZE).map((promotion) => <tr key={promotion.id} className="hover:bg-fond/60"><td className="px-4 py-4 font-semibold text-encre">{promotion.name}</td><td className="px-4 py-4"><span className="rounded-full bg-accent-doux px-2.5 py-1 text-xs font-semibold text-primaire">{promotionLabels[promotion.status]}</span></td><td className="px-4 py-4"><span className="font-semibold text-encre">{promotion.discount.type === 'PERCENTAGE' ? `${promotion.discount.valueBasisPoints / 100} %` : `${promotion.discount.valueFcfa.toLocaleString('fr-SN')} FCFA`}</span><p className="mt-1 text-xs text-encre-douce">{promotion.planIds.map((id) => plans.find((plan) => plan.id === id)?.name ?? id).join(', ')}</p></td><td className="px-4 py-4 text-encre-douce">{formatDate(promotion.startsAt)}</td><td className="px-4 py-4 text-encre-douce">{formatDate(promotion.endsAt)}</td><td className="px-4 py-4 font-medium text-encre">{promotion.redemptionCount}{promotion.maxRedemptions !== null ? ` / ${promotion.maxRedemptions}` : ' · illimité'}</td><td className="px-4 py-4 text-right"><TooltipIconButton label={`Modifier ${promotion.name}`} onClick={() => editPromotion(promotion)} icon={<Pencil size={16} aria-hidden="true" />} /></td></tr>)}</tbody></table></div>}
          {promotions.length > PAGE_SIZE && <Pagination page={promotionPage} totalItems={promotions.length} pageSize={PAGE_SIZE} onPageChange={setPromotionPage} />}
        </Card> },
        { id: 'codes', libelle: `Codes promo (${codes.length})`, contenu: <Card className="overflow-hidden p-0">
          {codes.length === 0 ? <p className="p-6 text-sm text-encre-douce">Aucun code promo enregistré.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] border-collapse text-left text-sm"><thead className="bg-[#e8f5ff] text-xs uppercase tracking-wide text-[#536579]"><tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3">Réduction / offres</th><th className="px-4 py-3">Début</th><th className="px-4 py-3">Fin</th><th className="px-4 py-3">Utilisations</th><th className="px-4 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-bordure">{codes.slice((codePage - 1) * PAGE_SIZE, codePage * PAGE_SIZE).map((code) => <tr key={code.id} className="hover:bg-fond/60"><td className="px-4 py-4 font-semibold tracking-wide text-encre">{code.code}</td><td className="px-4 py-4"><span className="rounded-full bg-accent-doux px-2.5 py-1 text-xs font-semibold text-primaire">{codeLabels[code.status]}</span></td><td className="px-4 py-4"><span className="font-semibold text-encre">{code.discount.type === 'PERCENTAGE' ? `${code.discount.valueBasisPoints / 100} %` : `${code.discount.valueFcfa.toLocaleString('fr-SN')} FCFA`}</span><p className="mt-1 text-xs text-encre-douce">{code.planIds.map((id) => plans.find((plan) => plan.id === id)?.name ?? id).join(', ')}</p></td><td className="px-4 py-4 text-encre-douce">{formatDate(code.startsAt)}</td><td className="px-4 py-4 text-encre-douce">{formatDate(code.endsAt)}</td><td className="px-4 py-4 font-medium text-encre">{code.redemptionCount}{code.maxRedemptions !== null ? ` / ${code.maxRedemptions}` : ' · illimité'}</td><td className="px-4 py-4 text-right"><TooltipIconButton label={`Modifier le code ${code.code}`} onClick={() => editCode(code)} icon={<Pencil size={16} aria-hidden="true" />} /></td></tr>)}</tbody></table></div>}
          {codes.length > PAGE_SIZE && <Pagination page={codePage} totalItems={codes.length} pageSize={PAGE_SIZE} onPageChange={setCodePage} />}
        </Card> },
      ]}
    />}

    <ConfirmDialog open={preview !== null} titre={preview?.kind === 'promotion' ? 'Confirmer cette promotion ?' : 'Confirmer ce code ?'} message={preview?.kind === 'promotion' ? `Les offres sélectionnées et la remise sont enregistrées. ${previewDiscount !== null ? `Prix indicatif après réduction : ${previewDiscount.toLocaleString('fr-SN')} FCFA.` : ''}` : `Le code ${(preview?.value as CodeDraft | undefined)?.code ?? ''} sera normalisé en majuscules et utilisable selon ses dates et limites.`} confirmation="Confirmer et enregistrer" chargement={saving} onClose={() => { setPreview(null); setPreviewError(null); }} onConfirm={() => void confirmSave()}>
      {previewError && <Message ton="erreur" titre="Enregistrement impossible">{previewError}</Message>}
    </ConfirmDialog>
  </main>;
}
