import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Building2, Pencil, Plus, Send, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Listing, Space } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  FileField,
  Message,
  SelectField,
  SearchField,
  TextareaField,
} from '@shared/design-system';
import { useInstitutionSetup } from '@modules/institution-setup/application/useInstitutionSetup';
import { useListingManagement } from '@modules/public-listings/application/usePublicListings';
import { compressListingPhoto } from '@modules/public-listings/infrastructure/compress-listing-photo';

type ListingForm = {
  propertyId: string;
  title: string;
  description: string;
  propertyCategory: string;
  monthlyRentFcfa: string;
  publicCity: string;
  publicArea: string;
  features: string;
  photos: string[];
  contactMethod: 'PHONE' | 'WHATSAPP';
  publicContact: string;
};

const EMPTY_FORM: ListingForm = {
  propertyId: '',
  title: '',
  description: '',
  propertyCategory: '',
  monthlyRentFcfa: '',
  publicCity: '',
  publicArea: '',
  features: '',
  photos: [],
  contactMethod: 'PHONE',
  publicContact: '',
};

function statusBadge(status: Listing['status']) {
  if (status === 'PUBLISHED') return 'paye';
  if (status === 'WITHDRAWN') return 'attente';
  return 'nouveau';
}

function listingFormFromListing(listing: Listing): ListingForm {
  return {
    propertyId: listing.propertyId,
    title: listing.title,
    description: listing.description,
    propertyCategory: listing.propertyCategory,
    monthlyRentFcfa: String(listing.monthlyRentFcfa),
    publicCity: listing.publicCity,
    publicArea: listing.publicArea,
    features: listing.features.join(', '),
    photos: [...listing.photos],
    contactMethod: listing.contactMethod,
    publicContact: listing.publicContact,
  };
}

export function OwnerListingsPage({ ctx }: { ctx: ExecutionContext }) {
  const { tenant = '', listingId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('public-listings');
  const listings = useListingManagement(ctx);
  const setup = useInstitutionSetup(ctx);
  const [items, setItems] = useState<Listing[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [form, setForm] = useState<ListingForm>(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [withdrawId, setWithdrawId] = useState<string | null>(null);
  const isEditor = Boolean(listingId) || window.location.pathname.endsWith('/new');

  async function refresh() {
    const [listingRows, availableSpaces] = await Promise.all([
      listings.listListings(),
      setup.listSpaces(),
    ]);
    setItems(listingRows);
    setSpaces(availableSpaces.filter((space) => space.occupancyStatus === 'AVAILABLE' && !space.archivedAt));
  }

  useEffect(() => {
    let active = true;
    void refresh()
      .then(async () => {
        if (!active || !listingId) return;
        const listing = await listings.getListing(listingId);
        if (active && listing) setForm(listingFormFromListing(listing));
      })
      .catch(() => {
        if (active) setError('Les annonces n’ont pas pu être chargées.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ctx.tenantId, listingId]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr');
    return items.filter((item) => !normalized || [
      item.title, item.publicCity, item.publicArea, item.propertyCategory, item.status,
    ].join(' ').toLocaleLowerCase('fr').includes(normalized));
  }, [items, query]);

  function updateForm<K extends keyof ListingForm>(key: K, value: ListingForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onPhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []).slice(0, 8 - form.photos.length);
    try {
      const photos = await Promise.all(files.map((file) => compressListingPhoto(file)));
      setForm((current) => ({ ...current, photos: [...current.photos, ...photos].slice(0, 8) }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Les photos n’ont pas pu être ajoutées.');
    }
  }

  async function save(status: 'DRAFT' | 'PUBLISHED') {
    setError(null);
    setNotice(null);
    setIsSaving(true);
    try {
      const rent = Number(form.monthlyRentFcfa);
      const existing = listingId ? await listings.getListing(listingId) : null;
      const saved = await listings.saveListing({
        id: listingId,
        propertyId: form.propertyId,
        slug: existing?.slug ?? '',
        title: form.title,
        description: form.description,
        propertyCategory: form.propertyCategory,
        monthlyRentFcfa: rent,
        publicCity: form.publicCity,
        publicArea: form.publicArea,
        features: form.features.split(',').map((item) => item.trim()).filter(Boolean),
        photos: form.photos,
        contactMethod: form.contactMethod,
        publicContact: form.publicContact,
        availability: 'AVAILABLE',
        status,
        publishedAt: existing?.publishedAt ?? null,
      });
      if (status === 'PUBLISHED') await listings.publishListing(saved.id);
      setNotice(status === 'PUBLISHED' ? t('publishedSuccess') : t('saved'));
      await refresh();
      navigate(`/app/${tenant}/listings`, { replace: true });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'L’annonce n’a pas pu être enregistrée.');
    } finally {
      setIsSaving(false);
    }
  }

  async function withdraw() {
    if (!withdrawId) return;
    setIsSaving(true);
    setError(null);
    try {
      await listings.withdrawListing(withdrawId);
      setNotice(t('withdrawnSuccess'));
      setWithdrawId(null);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Le retrait a échoué.');
    } finally {
      setIsSaving(false);
    }
  }

  function submit(event: FormEvent, status: 'DRAFT' | 'PUBLISHED') {
    event.preventDefault();
    void save(status);
  }

  if (isEditor) {
    return (
      <main className="grid gap-6">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-primaire">{tenant}</p>
            <h1 className="text-3xl font-bold text-encre">{listingId ? t('edit') : t('create')}</h1>
          </div>
          <Link to={`/app/${tenant}/listings`} className="no-underline">
            <Button variante="secondaire">{t('back')}</Button>
          </Link>
        </header>

        {error && <Message ton="erreur">{error}</Message>}
        {notice && <Message ton="succes">{notice}</Message>}

        <Card>
          <form className="grid gap-5" onSubmit={(event) => submit(event, 'DRAFT')}>
            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                libelle={t('local')}
                value={form.propertyId}
                onChange={(event) => updateForm('propertyId', event.currentTarget.value)}
                placeholder={t('chooseLocal')}
                required
                options={spaces.map((space) => ({
                  valeur: space.id,
                  libelle: `${space.code} — ${space.category}`,
                }))}
              />
              <Field libelle={t('titleLabel')} value={form.title} onChange={(event) => updateForm('title', event.currentTarget.value)} required />
              <Field libelle={t('categoryLabel')} value={form.propertyCategory} onChange={(event) => updateForm('propertyCategory', event.currentTarget.value)} required />
              <Field libelle={t('rentLabel')} type="number" min="0" step="1" value={form.monthlyRentFcfa} onChange={(event) => updateForm('monthlyRentFcfa', event.currentTarget.value)} required />
              <Field libelle={t('cityLabel')} value={form.publicCity} onChange={(event) => updateForm('publicCity', event.currentTarget.value)} required />
              <Field libelle={t('areaLabel')} value={form.publicArea} onChange={(event) => updateForm('publicArea', event.currentTarget.value)} required />
              <SelectField
                libelle={t('contactMethodLabel')}
                value={form.contactMethod}
                onChange={(event) => updateForm('contactMethod', event.currentTarget.value as 'PHONE' | 'WHATSAPP')}
                options={[
                  { valeur: 'PHONE', libelle: t('phone') },
                  { valeur: 'WHATSAPP', libelle: 'WhatsApp' },
                ]}
              />
              <Field libelle={t('contactLabel')} value={form.publicContact} onChange={(event) => updateForm('publicContact', event.currentTarget.value)} required />
            </div>
            <TextareaField libelle={t('descriptionLabel')} value={form.description} onChange={(event) => updateForm('description', event.currentTarget.value)} rows={5} required />
            <Field libelle={t('featuresLabel')} aide={t('featuresHelp')} value={form.features} onChange={(event) => updateForm('features', event.currentTarget.value)} />
            <FileField
              libelle={t('photosLabel')}
              accept="image/*"
              multiple
              aide={`${form.photos.length}/8 photos`}
              onChange={(event) => void onPhotoChange(event)}
            />
            {form.photos.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.photos.map((photo, index) => (
                  <div key={`${photo.slice(0, 24)}-${index}`} className="relative overflow-hidden rounded-xl border border-bordure">
                    <img src={photo} alt="" className="aspect-square h-full w-full object-cover" />
                    <button
                      type="button"
                      aria-label="Supprimer la photo"
                      className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-carte text-alerte shadow"
                      onClick={() => setForm((current) => ({ ...current, photos: current.photos.filter((_, photoIndex) => photoIndex !== index) }))}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap justify-end gap-3">
              <Button type="submit" variante="secondaire" chargement={isSaving}>{t('saveDraft')}</Button>
              <Button type="button" chargement={isSaving} onClick={() => void save('PUBLISHED')}>
                <Send size={16} aria-hidden="true" />{t('publish')}
              </Button>
            </div>
          </form>
        </Card>
      </main>
    );
  }

  return (
    <main className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primaire">{tenant}</p>
          <h1 className="text-3xl font-bold text-encre">{t('ownerListTitle')}</h1>
          <p className="mt-1 text-sm text-encre-douce">{t('ownerListText')}</p>
        </div>
        <Link to={`/app/${tenant}/listings/new`} className="no-underline">
          <Button><Plus size={17} aria-hidden="true" />{t('newListing')}</Button>
        </Link>
      </header>

      {error && <Message ton="erreur">{error}</Message>}
      {notice && <Message ton="succes">{notice}</Message>}

      <SearchField libelle={t('search')} value={query} onChange={setQuery} placeholder={t('searchPlaceholder')} onClear={() => setQuery('')} />

      {isLoading ? (
        <p className="text-sm text-encre-douce">{t('loading')}</p>
      ) : filtered.length === 0 ? (
        <EmptyState icone="biens" titre={t('noResults')} texte={t('noResultsText')} />
      ) : (
        <section className="grid gap-4">
          {filtered.map((listing) => (
            <Card key={listing.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-doux text-primaire">
                    <Building2 size={21} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-encre">{listing.title}</h2>
                      <Badge statut={statusBadge(listing.status)}>
                        {listing.status === 'PUBLISHED' ? t('published') : listing.status === 'WITHDRAWN' ? t('withdrawn') : t('draft')}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-encre-douce">{listing.publicArea}, {listing.publicCity}</p>
                    <p className="mt-2 font-bold text-primaire">{formatFcfa(listing.monthlyRentFcfa)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to={`/app/${tenant}/listings/${listing.id}/edit`} className="no-underline">
                    <Button taille="compact" variante="secondaire"><Pencil size={15} aria-hidden="true" />{t('editListing')}</Button>
                  </Link>
                  {listing.status === 'PUBLISHED' && (
                    <Button taille="compact" variante="danger" onClick={() => setWithdrawId(listing.id)}>
                      <Trash2 size={15} aria-hidden="true" />{t('withdraw')}
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </section>
      )}

      <ConfirmDialog
        open={withdrawId !== null}
        titre={t('confirmWithdraw')}
        message={t('confirmWithdrawText')}
        confirmation={t('withdraw')}
        danger
        chargement={isSaving}
        onClose={() => setWithdrawId(null)}
        onConfirm={() => void withdraw()}
      />
    </main>
  );
}
