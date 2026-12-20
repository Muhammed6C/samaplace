import type { Listing, PublicListing, Tenant } from '@core/contracts/domain-types';
import type { PublicListingPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';

function toPublicListing(listing: Listing | undefined): PublicListing | null {
  if (!listing || listing.status !== 'PUBLISHED') return null;
  return {
    slug: listing.slug,
    title: listing.title,
    description: listing.description,
    propertyCategory: listing.propertyCategory,
    monthlyRentFcfa: listing.monthlyRentFcfa,
    publicCity: listing.publicCity,
    publicArea: listing.publicArea,
    features: [...listing.features],
    photos: [...listing.photos],
    contactMethod: listing.contactMethod,
    publicContact: listing.publicContact,
    availability: listing.availability,
    publishedAt: listing.publishedAt ?? listing.updatedAt,
  };
}

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase('fr');
}

export class LocalPublicListingAdapter implements PublicListingPort {
  async listPublishedListings(filters: { query?: string; city?: string; propertyCategory?: string } = {}): Promise<PublicListing[]> {
    const [published, tenants, spaces] = await Promise.all([
      db.listings.where('status').equals('PUBLISHED').toArray(),
      db.tenants.toArray(),
      db.spaces.toArray(),
    ]);
    const activeTenantIds = new Set((tenants as Tenant[]).filter((tenant) => tenant.status === 'ACTIVE').map((tenant) => tenant.id));
    const availableTenantSpaceIds = new Set(
      spaces
        .filter((space) => !space.archivedAt && space.occupancyStatus === 'AVAILABLE')
        .map((space) => `${space.tenant_id}:${space.id}`)
    );
    const query = normalize(filters.query ?? '');
    const city = normalize(filters.city ?? '');
    const category = normalize(filters.propertyCategory ?? '');

    return published
      .filter((listing) => activeTenantIds.has(listing.tenant_id))
      .filter((listing) => listing.availability === 'AVAILABLE')
      .filter((listing) => availableTenantSpaceIds.has(`${listing.tenant_id}:${listing.propertyId}`))
      .map((listing) => toPublicListing(listing))
      .filter((listing): listing is PublicListing => listing !== null)
      .filter((listing) => !city || normalize(listing.publicCity).includes(city))
      .filter((listing) => !category || normalize(listing.propertyCategory) === category)
      .filter((listing) => !query || normalize([
        listing.title, listing.description, listing.publicCity, listing.publicArea,
        listing.propertyCategory, ...listing.features,
      ].join(' ')).includes(query))
      .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));
  }

  async getPublishedListingBySlug(slug: string): Promise<PublicListing | null> {
    const listing = await db.listings.where('slug').equals(slug).first();
    if (!listing || listing.status !== 'PUBLISHED') return null;
    const [tenant, space] = await Promise.all([
      db.tenants.get(listing.tenant_id),
      db.spaces.get(listing.propertyId),
    ]);
    if (!tenant || tenant.status !== 'ACTIVE') return null;
    if (listing.availability !== 'AVAILABLE') return null;
    if (!space || space.archivedAt || space.occupancyStatus !== 'AVAILABLE') return null;
    if (space.tenant_id !== listing.tenant_id) return null;
    return toPublicListing(listing);
  }
}

export const localPublicListingAdapter = new LocalPublicListingAdapter();
