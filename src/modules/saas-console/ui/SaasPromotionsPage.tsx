import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import type { PlatformPromoCode, PlatformPromotion, SubscriptionPlan } from '@core/contracts/domain-types';
import { Button, Card, ConfirmDialog, Message } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';
import { TooltipIconButton } from '@shared/ui-primitives/TooltipIconButton';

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

const fieldClass = 'min-h-11 w-full rounded-xl border border-bordure-champ bg-carte px-3 text-sm text-encre';
const labelClass = 'grid gap-1.5 text-xs font-semibold text-encre-douce';
const optionalInteger = (value: string) => value.trim() ? Number(value) : null;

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
        <fieldset className="grid gap-2 md:col-span-2"><legend className="mb-2 text-xs font-semibold text-encre-douce">Offres concernées</legend>{plans.map((plan) => <label key={plan.id} className="flex min-h-10 items-center gap-2 text-sm text-encre"><input type="checkbox" checked={promotionDraft.planIds.includes(plan.id)} onChange={(e) => setPromotionDraft({ ...promotionDraft, planIds: e.target.checked ? [...promotionDraft.planIds, plan.id] : promotionDraft.planIds.filter((id) => id !== plan.id) })} />{plan.name} · {plan.priceFcfa.toLocaleString('fr-SN')} FCFA</label>)}</fieldset>
        <div className="flex gap-2 md:col-span-2"><Button type="submit">Aperçu et confirmer</Button><Button type="button" variante="secondaire" onClick={() => setPromotionDraft(null)}>Annuler</Button></div>
      </> : codeDraft && <>
        <h2 className="text-lg font-bold text-encre md:col-span-2">{codeDraft.id ? 'Modifier le code' : 'Nouveau code promo autonome'}</h2>
        <label className={labelClass}>Code (normalisé en majuscules)<input className={fieldClass} required minLength={3} maxLength={30} pattern="[A-Za-z0-9][A-Za-z0-9-]{2,29}" value={codeDraft.code} onChange={(e) => setCodeDraft({ ...codeDraft, code: e.target.value.toUpperCase() })} /></label>
        <label className={labelClass}>Type de réduction<select className={fieldClass} value={codeDraft.discountType} onChange={(e) => setCodeDraft({ ...codeDraft, discountType: e.target.value as CodeDraft['discountType'] })}><option value="PERCENTAGE">Pourcentage</option><option value="FIXED_AMOUNT">Montant fixe en FCFA</option></select></label>
        <label className={labelClass}>Réduction {codeDraft.discountType === 'PERCENTAGE' ? '(%)' : '(FCFA)'}<input className={fieldClass} type="number" min="0.01" step={codeDraft.discountType === 'PERCENTAGE' ? '0.01' : '1'} required value={codeDraft.discountValue} onChange={(e) => setCodeDraft({ ...codeDraft, discountValue: e.target.value })} /></label>
        <label className={labelClass}>Statut<select className={fieldClass} value={codeDraft.status} onChange={(e) => setCodeDraft({ ...codeDraft, status: e.target.value as CodeDraft['status'] })}>{(['ACTIVE','PAUSED','ARCHIVED'] as const).map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
        <fieldset className="grid gap-2 md:col-span-2"><legend className="mb-1 text-xs font-semibold text-encre-douce">Offres concernées par ce code</legend>{plans.map((plan) => <label key={plan.id} className="flex min-h-10 items-center gap-2 text-sm text-encre"><input type="checkbox" checked={codeDraft.planIds.includes(plan.id)} onChange={(e) => setCodeDraft({ ...codeDraft, planIds: e.target.checked ? [...codeDraft.planIds, plan.id] : codeDraft.planIds.filter((id) => id !== plan.id) })} />{plan.name} · {plan.priceFcfa.toLocaleString('fr-SN')} FCFA</label>)}</fieldset>
        <label className={labelClass}>Limite totale (vide = illimitée)<input className={fieldClass} type="number" min="1" step="1" value={codeDraft.maxRedemptions} onChange={(e) => setCodeDraft({ ...codeDraft, maxRedemptions: e.target.value })} /></label>
        <label className={labelClass}>Limite par client (vide = illimitée)<input className={fieldClass} type="number" min="1" step="1" value={codeDraft.perClientLimit} onChange={(e) => setCodeDraft({ ...codeDraft, perClientLimit: e.target.value })} /></label>
        <label className={labelClass}>Début<input className={fieldClass} type="datetime-local" required value={codeDraft.startsAt} onChange={(e) => setCodeDraft({ ...codeDraft, startsAt: e.target.value })} /></label>
        <label className={labelClass}>Fin (facultative)<input className={fieldClass} type="datetime-local" min={codeDraft.startsAt} value={codeDraft.endsAt} onChange={(e) => setCodeDraft({ ...codeDraft, endsAt: e.target.value })} /></label>
        <div className="flex gap-2 md:col-span-2"><Button type="submit">Aperçu et confirmer</Button><Button type="button" variante="secondaire" onClick={() => setCodeDraft(null)}>Annuler</Button></div>
      </>}
    </form></Card>}

    {promotionDraft && <Card className="p-4"><label className={labelClass}>Tester la réduction sur un prix d’abonnement<select className={fieldClass} value={previewPlanId} onChange={(e) => setPreviewPlanId(e.target.value)}><option value="">Choisir une offre</option>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}</select></label>{chosenPlan && <label className={`${labelClass} mt-3`}>Prix de référence (FCFA)<input className={fieldClass} type="number" min="0" step="1" value={previewPrice || String(chosenPlan.priceFcfa)} onChange={(e) => setPreviewPrice(e.target.value)} /></label>}{chosenPlan && <p className="mt-3 text-sm font-semibold text-encre">Après réduction : {Math.max(0, Number(previewPrice || chosenPlan.priceFcfa) - Math.min(Number(previewPrice || chosenPlan.priceFcfa), promotionDraft.discountType === 'PERCENTAGE' ? Math.round(Number(previewPrice || chosenPlan.priceFcfa) * Number(promotionDraft.discountValue) / 100) : Number(promotionDraft.discountValue))).toLocaleString('fr-SN')} FCFA</p>}{previewDiscount !== null && !previewPrice && <span className="sr-only">Prix catalogue après remise : {previewDiscount} FCFA</span>}</Card>}

    {loading ? <Card className="p-5" aria-busy="true">Chargement des promotions…</Card> : promotions.length === 0 && codes.length === 0 ? <Card className="p-6 text-sm text-encre-douce">Aucune promotion pour le moment. Créez une réduction pour commencer.</Card> : <div className="grid gap-5 lg:grid-cols-2">
      <section className="space-y-3" aria-label="Promotions"><h2 className="font-bold text-encre">Promotions</h2>{promotions.map((promotion) => <Card key={promotion.id} as="article" className="space-y-3 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-encre">{promotion.name}</h3><div className="flex items-center gap-2"><span className="text-xs font-semibold text-primaire">{promotionLabels[promotion.status]}</span><TooltipIconButton label={`Modifier ${promotion.name}`} onClick={() => editPromotion(promotion)} icon={<Pencil size={16} aria-hidden="true" />} /></div></div><p className="text-sm text-encre-douce">{promotion.discount.type === 'PERCENTAGE' ? `${promotion.discount.valueBasisPoints / 100} %` : `${promotion.discount.valueFcfa.toLocaleString('fr-SN')} FCFA`} · {promotion.planIds.map((id) => plans.find((plan) => plan.id === id)?.name ?? id).join(', ')}</p><p className="text-xs text-encre-douce">{new Date(promotion.startsAt).toLocaleString('fr-SN')} – {promotion.endsAt ? new Date(promotion.endsAt).toLocaleString('fr-SN') : 'sans date de fin'} · {promotion.redemptionCount}{promotion.maxRedemptions ? ` / ${promotion.maxRedemptions}` : ''} utilisation(s)</p></Card>)}</section>
      <section className="space-y-3" aria-label="Codes promotionnels"><h2 className="font-bold text-encre">Codes promotionnels</h2>{codes.map((code) => <Card key={code.id} as="article" className="flex items-center justify-between gap-3 p-4"><div className="min-w-0"><h3 className="font-bold tracking-wide text-encre">{code.code}</h3><p className="mt-1 text-sm font-semibold text-primaire">{code.discount.type === 'PERCENTAGE' ? `${code.discount.valueBasisPoints / 100} %` : `${code.discount.valueFcfa.toLocaleString('fr-SN')} FCFA`}</p><p className="mt-1 text-xs text-encre-douce">{code.planIds.map((id) => plans.find((plan) => plan.id === id)?.name ?? id).join(', ')} · {code.redemptionCount}{code.maxRedemptions ? ` / ${code.maxRedemptions}` : ''} utilisation(s)</p></div><TooltipIconButton label={`Modifier le code ${code.code}`} onClick={() => editCode(code)} icon={<Pencil size={16} aria-hidden="true" />} /></Card>)}</section>
    </div>}

    <ConfirmDialog open={preview !== null} titre={preview?.kind === 'promotion' ? 'Confirmer cette promotion ?' : 'Confirmer ce code ?'} message={preview?.kind === 'promotion' ? `Les offres sélectionnées et la remise sont enregistrées. ${previewDiscount !== null ? `Prix indicatif après réduction : ${previewDiscount.toLocaleString('fr-SN')} FCFA.` : ''}` : `Le code ${(preview?.value as CodeDraft | undefined)?.code ?? ''} sera normalisé en majuscules et utilisable selon ses dates et limites.`} confirmation="Confirmer et enregistrer" chargement={saving} onClose={() => { setPreview(null); setPreviewError(null); }} onConfirm={() => void confirmSave()}>
      {previewError && <Message ton="erreur" titre="Enregistrement impossible">{previewError}</Message>}
    </ConfirmDialog>
  </main>;
}
