import { useEffect, useMemo, useState } from 'react';
import { Building2, MapPin, RotateCcw, Search, Wallet, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { PublicListing } from '@core/contracts/domain-types';
import { usePublicListings } from '@modules/public-listings/application/usePublicListings';
import { PublicListingCard } from './PublicListingCard';
import { EmptyListingsIllustration } from './illustrations';

export function PublicListingsPage() {
  const { t } = useTranslation('public-listings');
  const [searchParams] = useSearchParams();
  const publicListings = usePublicListings();
  const [items, setItems] = useState<PublicListing[]>([]);
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [city, setCity] = useState(() => searchParams.get('city') ?? '');
  const [category, setCategory] = useState(() => searchParams.get('category') ?? '');
  const [budget, setBudget] = useState(() => searchParams.get('budget') ?? '');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void publicListings.listPublishedListings()
      .then((result) => {
        if (active) setItems(result);
      })
      .catch(() => {
        if (active) setError(t('noResults'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const cities = useMemo(
    () => [...new Set(items.map((item) => item.publicCity))].sort((a, b) => a.localeCompare(b, 'fr')),
    [items]
  );
  const categories = useMemo(
    () => [...new Set(items.map((item) => item.propertyCategory))].sort((a, b) => a.localeCompare(b, 'fr')),
    [items]
  );
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr');
    return items
      .filter((item) => !city || item.publicCity.toLocaleLowerCase('fr') === city.toLocaleLowerCase('fr'))
      .filter((item) => !category || item.propertyCategory === category)
      .filter((item) => !budget || item.monthlyRentFcfa <= Number(budget))
      .filter((item) => !normalized || [
        item.title, item.description, item.publicCity, item.publicArea, item.propertyCategory, ...item.features,
      ].join(' ').toLocaleLowerCase('fr').includes(normalized));
  }, [items, query, city, category, budget]);

  const hasFilters = Boolean(query || city || category || budget);

  function resetFilters() {
    setQuery('');
    setCity('');
    setCategory('');
    setBudget('');
  }

  return (
    <main>
      <section className="vitrine-grid-bg border-b border-[#E7EFF9] py-10 sm:py-12">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center rounded-full border border-[#CBE0FA] bg-[#E8F3FE] px-3.5 py-1 text-xs font-bold text-[#0B3D91]">
                {t('homeEyebrow')}
              </span>
              <h1 className="mt-3 text-[34px] font-extrabold tracking-[-0.03em] text-[#1A2433] sm:text-[42px]">
                {t('title')}
              </h1>
              <p className="mt-2 max-w-2xl text-[15.5px] text-[#4A5B70]">{t('listingsSubtitle')}</p>
            </div>
            {!isLoading && (
              <span className="inline-flex items-center rounded-full bg-[#D5F6EE] px-4 py-1.5 text-sm font-bold text-[#0B6E5F]">
                {t('resultsCount', { count: filtered.length })}
              </span>
            )}
          </div>

          {/* Floating Filter Bar matching Hero */}
          <div className="mt-7 grid grid-cols-1 gap-3 rounded-[24px] border border-[#E3EDF8] bg-white p-3 shadow-[0_14px_36px_rgba(11,61,145,0.08)] md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_auto] lg:items-center lg:gap-0 lg:rounded-full lg:p-2">
            {/* Keyword Search */}
            <label className="flex min-h-[52px] items-center gap-3 rounded-2xl px-3.5 lg:rounded-full lg:px-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E8F2FE] text-[#0B3D91]">
                <Search size={17} aria-hidden="true" />
              </span>
              <span className="grid min-w-0 flex-1">
                <span className="text-[11px] font-semibold text-[#5E6E80]">{t('search')}</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full min-w-0 bg-transparent text-[14px] font-semibold text-[#1A2433] outline-none placeholder:font-normal placeholder:text-[#8495A8]"
                />
              </span>
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Effacer la recherche"
                  className="grid size-7 place-items-center rounded-full text-[#5E6E80] hover:bg-[#EFF5FC]"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </label>

            {/* City */}
            <label className="flex min-h-[52px] cursor-pointer items-center gap-3 border-t border-[#EDF3FA] px-3.5 pt-2 md:border-l md:border-t-0 md:pt-0 lg:px-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E8F2FE] text-[#0B3D91]">
                <MapPin size={17} aria-hidden="true" />
              </span>
              <span className="grid min-w-0 flex-1">
                <span className="text-[11px] font-semibold text-[#5E6E80]">{t('city')}</span>
                <select
                  value={city}
                  onChange={(event) => setCity(event.currentTarget.value)}
                  className="w-full cursor-pointer truncate bg-transparent text-[14px] font-bold text-[#1A2433] outline-none"
                >
                  <option value="">{t('allCities')}</option>
                  {cities.map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                  {city && !cities.some((c) => c.toLocaleLowerCase('fr') === city.toLocaleLowerCase('fr')) && (
                    <option value={city}>{city}</option>
                  )}
                </select>
              </span>
            </label>

            {/* Category */}
            <label className="flex min-h-[52px] cursor-pointer items-center gap-3 border-t border-[#EDF3FA] px-3.5 pt-2 lg:border-l lg:border-t-0 lg:px-4 lg:pt-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E8F2FE] text-[#0B3D91]">
                <Building2 size={17} aria-hidden="true" />
              </span>
              <span className="grid min-w-0 flex-1">
                <span className="text-[11px] font-semibold text-[#5E6E80]">{t('category')}</span>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.currentTarget.value)}
                  className="w-full cursor-pointer truncate bg-transparent text-[14px] font-bold text-[#1A2433] outline-none"
                >
                  <option value="">{t('allCategories')}</option>
                  {categories.map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </span>
            </label>

            {/* Budget */}
            <label className="flex min-h-[52px] cursor-pointer items-center gap-3 border-t border-[#EDF3FA] px-3.5 pt-2 md:border-l lg:border-t-0 lg:px-4 lg:pt-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E8F2FE] text-[#0B3D91]">
                <Wallet size={17} aria-hidden="true" />
              </span>
              <span className="grid min-w-0 flex-1">
                <span className="text-[11px] font-semibold text-[#5E6E80]">{t('budget')}</span>
                <select
                  value={budget}
                  onChange={(event) => setBudget(event.currentTarget.value)}
                  className="w-full cursor-pointer truncate bg-transparent text-[14px] font-bold text-[#1A2433] outline-none"
                >
                  <option value="">{t('allBudgets')}</option>
                  <option value="40000">≤ 40 000 F</option>
                  <option value="100000">≤ 100 000 F</option>
                  <option value="250000">≤ 250 000 F</option>
                  <option value="500000">≤ 500 000 F</option>
                  <option value="1000000">≤ 1 000 000 F</option>
                </select>
              </span>
            </label>

            {/* Reset button */}
            <button
              type="button"
              onClick={resetFilters}
              disabled={!hasFilters}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#DCE8F6] bg-[#F5F9FF] px-5 text-[13px] font-bold text-[#0B3D91] transition hover:bg-[#E8F2FE] disabled:cursor-not-allowed disabled:opacity-45 lg:ml-2"
            >
              <RotateCcw size={14} aria-hidden="true" />
              {t('reset')}
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1220px] px-5 py-12 sm:px-8 lg:px-10">
        {isLoading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="overflow-hidden rounded-[22px] border border-[#E4EEF9] bg-white p-4">
                <div className="aspect-[16/10] animate-pulse rounded-2xl bg-[#EAF2FC]" />
                <div className="mt-4 h-5 w-2/3 animate-pulse rounded-lg bg-[#EAF2FC]" />
                <div className="mt-2 h-4 w-1/2 animate-pulse rounded-lg bg-[#F1F6FC]" />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-[#F2C3BC] bg-[#FFF1EF] p-5 text-sm font-semibold text-[#B03A27]">
            {error}
          </div>
        )}

        {!isLoading && !error && filtered.length === 0 && (
          <div className="mx-auto max-w-md rounded-[28px] border border-[#E4EEF9] bg-white p-8 text-center shadow-[0_10px_28px_rgba(11,61,145,0.06)]">
            <EmptyListingsIllustration />
            <h2 className="mt-5 text-xl font-extrabold text-[#1A2433]">{t('noResults')}</h2>
            <p className="mt-2 text-sm text-[#5E6E80]">{t('noResultsText')}</p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0B3D91] px-6 text-sm font-bold text-white transition hover:bg-[#0A3379]"
              >
                <RotateCcw size={15} aria-hidden="true" />
                {t('reset')}
              </button>
            )}
          </div>
        )}

        {!isLoading && filtered.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((listing) => (
              <PublicListingCard key={listing.slug} listing={listing} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
