import { ArrowRight, Check, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { PublicListing } from '@core/contracts/domain-types';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import { ListingCategoryIllustration } from './illustrations';

export function PublicListingCard({ listing, compact = false }: { listing: PublicListing; compact?: boolean }) {
  const { t } = useTranslation('public-listings');
  const photo = listing.photos[0];
  const isWhatsapp = listing.contactMethod === 'WHATSAPP';

  return (
    <article className="group flex flex-col overflow-hidden rounded-[22px] border border-[#E4EEF9] bg-white shadow-[0_10px_28px_rgba(11,61,145,0.06)] transition duration-200 hover:-translate-y-1 hover:border-[#B6D5F8] hover:shadow-[0_18px_40px_rgba(11,61,145,0.12)]">
      <Link to={`/annonces/${listing.slug}`} className="relative block overflow-hidden bg-[#EFF6FE] no-underline">
        <div className={`${compact ? 'h-40' : 'aspect-[16/10]'} w-full overflow-hidden`}>
          {photo ? (
            <img
              src={photo}
              alt={listing.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]"
            />
          ) : (
            <ListingCategoryIllustration
              category={listing.propertyCategory}
              className="h-full w-full transition duration-300 group-hover:scale-[1.04]"
            />
          )}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#061D47]/28 to-transparent"
        />
        <span className="absolute left-3.5 top-3.5 inline-flex items-center rounded-full bg-[#0B3D91]/90 px-3 py-1 text-[11px] font-bold text-white shadow-sm backdrop-blur-sm">
          {listing.propertyCategory}
        </span>
        <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-[#D5F6EE]/95 px-2.5 py-1 text-[11px] font-bold text-[#0B6E5F] shadow-sm backdrop-blur-sm">
          <Check size={12} strokeWidth={2.8} aria-hidden="true" />
          {t('available')}
        </span>
      </Link>

      <div className={`flex flex-1 flex-col ${compact ? 'gap-2.5 p-4' : 'gap-3 p-5'}`}>
        <Link to={`/annonces/${listing.slug}`} className="no-underline">
          <h3 className={`line-clamp-2 font-extrabold leading-[1.3] tracking-[-0.015em] text-[#152238] transition group-hover:text-[#0B3D91] ${compact ? 'text-[16px]' : 'text-[18.5px]'}`}>
            {listing.title}
          </h3>
        </Link>

        <p className="line-clamp-2 text-[13.5px] leading-[1.58] text-[#5E6E80]">
          {listing.description}
        </p>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[12.5px] font-medium text-[#5E6E80]">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <MapPin size={14} className="shrink-0 text-[#1D7BE5]" aria-hidden="true" />
            <span className="truncate">{listing.publicArea}, {listing.publicCity}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#4A5B70]">
            {isWhatsapp ? (
              <MessageCircle size={13} className="text-[#0B6E5F]" aria-hidden="true" />
            ) : (
              <Phone size={13} className="text-[#0B3D91]" aria-hidden="true" />
            )}
            {isWhatsapp ? t('directWhatsapp') : t('directCall')}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#EDF3FA] pt-3.5">
          <p className={`font-extrabold text-[#0B3D91] ${compact ? 'text-[16px]' : 'text-[19px]'}`}>
            {formatFcfa(listing.monthlyRentFcfa)}
            <span className="ml-1 text-[12px] font-semibold text-[#5E6E80]">{t('homePerMonth')}</span>
          </p>
          <Link
            to={`/annonces/${listing.slug}`}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#1D7BE5] no-underline transition hover:text-[#0B3D91]"
          >
            {t('view')}
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
