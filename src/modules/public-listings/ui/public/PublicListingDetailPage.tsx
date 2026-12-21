import { useEffect, useState } from 'react';
import { ArrowLeft, Check, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { PublicListing } from '@core/contracts/domain-types';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import { usePublicListings } from '@modules/public-listings/application/usePublicListings';
import { EmptyListingsIllustration, ListingCategoryIllustration } from './illustrations';

export function PublicListingDetailPage() {
  const { slug = '' } = useParams();
  const { t } = useTranslation('public-listings');
  const publicListings = usePublicListings();
  const [listing, setListing] = useState<PublicListing | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void publicListings.getPublishedListingBySlug(slug)
      .then((result) => {
        if (active) setListing(result);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <main className="mx-auto max-w-[1220px] px-5 py-12 sm:px-8 lg:px-10">
        <div className="h-8 w-44 animate-pulse rounded-full bg-[#EAF2FC]" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.55fr_0.65fr]">
          <div className="aspect-[16/9] animate-pulse rounded-[28px] bg-[#EAF2FC]" />
          <div className="h-72 animate-pulse rounded-[28px] bg-[#EAF2FC]" />
        </div>
      </main>
    );
  }

  if (!listing) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="rounded-[28px] border border-[#E4EEF9] bg-white p-10 shadow-[0_10px_28px_rgba(11,61,145,0.06)]">
          <EmptyListingsIllustration />
          <h1 className="mt-5 text-2xl font-extrabold text-[#1A2433]">{t('noDetail')}</h1>
          <Link
            to="/annonces"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#0B3D91] px-6 text-sm font-bold text-white no-underline transition hover:bg-[#0A3379]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {t('back')}
          </Link>
        </div>
      </main>
    );
  }

  const phone = listing.publicContact.replace(/[^+\d]/g, '');
  const whatsappUrl = `https://wa.me/${phone.replace(/^\+/, '')}`;
  const callUrl = `tel:${phone}`;

  return (
    <main className="vitrine-grid-soft min-h-[70vh] py-8 sm:py-10">
      <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-10">
        <Link
          to="/annonces"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#DCE8F6] bg-white px-4 text-sm font-bold text-[#0B3D91] no-underline shadow-sm transition hover:border-[#9CC3F2]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {t('back')}
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.7fr)]">
          {/* Left main column */}
          <div className="grid gap-6">
            <div className="relative overflow-hidden rounded-[28px] border border-[#E4EEF9] bg-white shadow-[0_12px_32px_rgba(11,61,145,0.08)]">
              <div className="aspect-[16/9] w-full overflow-hidden">
                {listing.photos[0] ? (
                  <img src={listing.photos[0]} alt={listing.title} className="h-full w-full object-cover" />
                ) : (
                  <ListingCategoryIllustration category={listing.propertyCategory} className="h-full w-full" />
                )}
              </div>
              <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#D5F6EE]/95 px-3.5 py-1.5 text-xs font-bold text-[#0B6E5F] shadow-sm">
                <Check size={14} strokeWidth={2.6} aria-hidden="true" />
                {t('available')}
              </span>
            </div>

            <article className="rounded-[28px] border border-[#E4EEF9] bg-white p-6 shadow-[0_10px_28px_rgba(11,61,145,0.06)] sm:p-8">
              <span className="inline-flex rounded-full bg-[#E8F3FE] px-3 py-1 text-xs font-bold text-[#0B3D91]">
                {listing.propertyCategory}
              </span>
              <h1 className="mt-3 text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#1A2433] sm:text-[34px]">
                {listing.title}
              </h1>
              <p className="mt-3 flex items-center gap-2 text-[15px] font-semibold text-[#5E6E80]">
                <MapPin size={17} className="shrink-0 text-[#1D7BE5]" aria-hidden="true" />
                {listing.publicArea}, {listing.publicCity}
              </p>

              <div className="my-6 border-t border-[#EDF3FA]" />

              <p className="whitespace-pre-line text-[15.5px] leading-[1.75] text-[#364558]">
                {listing.description}
              </p>

              {listing.features.length > 0 && (
                <div className="mt-7">
                  <h2 className="text-base font-extrabold text-[#1A2433]">{t('featuresTitle')}</h2>
                  <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {listing.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-2.5 rounded-2xl border border-[#E6EFFA] bg-[#F7FBFF] px-4 py-3 text-sm font-semibold text-[#1A2433]"
                      >
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#D5F6EE] text-[#0B6E5F]">
                          <Check size={13} strokeWidth={2.8} aria-hidden="true" />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          </div>

          {/* Right sticky contact sidebar */}
          <aside className="h-fit lg:sticky lg:top-24">
            <div className="grid gap-5 rounded-[28px] border border-[#E4EEF9] bg-white p-6 shadow-[0_14px_38px_rgba(11,61,145,0.09)]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#5E6E80]">{t('monthlyRent')}</p>
                <p className="mt-1.5 text-[32px] font-extrabold tracking-[-0.02em] text-[#0B3D91]">
                  {formatFcfa(listing.monthlyRentFcfa)}
                  <span className="ml-1.5 text-sm font-semibold text-[#5E6E80]">{t('homePerMonth')}</span>
                </p>
              </div>

              <div className="rounded-2xl border border-[#DCEBF9] bg-[#F4F9FF] p-4">
                <p className="flex items-center gap-2 text-xs font-bold text-[#0B3D91]">
                  <ShieldCheck size={15} aria-hidden="true" />
                  {t('ownerContactTitle')}
                </p>
                <p className="mt-2 flex items-center gap-2 text-[17px] font-extrabold text-[#1A2433]">
                  <Phone size={17} className="text-[#1D7BE5]" aria-hidden="true" />
                  {listing.publicContact}
                </p>
                <p className="mt-1.5 text-xs leading-5 text-[#5E6E80]">{t('ownerContactNote')}</p>
              </div>

              <div className="grid gap-2.5">
                {listing.contactMethod === 'WHATSAPP' ? (
                  <>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0B6E5F] px-6 text-[15px] font-bold text-white no-underline shadow-[0_8px_20px_rgba(11,110,95,0.22)] transition hover:bg-[#09594D]"
                    >
                      <MessageCircle size={18} aria-hidden="true" />
                      {t('whatsapp')}
                    </a>
                    <a
                      href={callUrl}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-[#0B3D91] bg-white px-6 text-[15px] font-bold text-[#0B3D91] no-underline transition hover:bg-[#EFF6FE]"
                    >
                      <Phone size={17} aria-hidden="true" />
                      {t('call')}
                    </a>
                  </>
                ) : (
                  <>
                    <a
                      href={callUrl}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0B3D91] px-6 text-[15px] font-bold text-white no-underline shadow-[0_8px_20px_rgba(11,61,145,0.22)] transition hover:bg-[#0A3379]"
                    >
                      <Phone size={17} aria-hidden="true" />
                      {t('call')}
                    </a>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#B5E8DC] bg-[#E8F8F4] px-6 text-[15px] font-bold text-[#0B6E5F] no-underline transition hover:bg-[#D5F6EE]"
                    >
                      <MessageCircle size={18} aria-hidden="true" />
                      {t('whatsapp')}
                    </a>
                  </>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
