import type { EntityId, Listing } from '@core/contracts/domain-types';
import type { ExecutionContext, ListingManagementPort } from '@core/contracts/ports';
import { assertIntegerFcfa } from '@core/domain-engines/fcfa-money';
import { db } from '@core/persistence/indexeddb/schema';
import { assertWritableContext, requireTenantId } from '@core/persistence/tenant-guard';
import { simulateNetworkLatency } from '@core/sandbox';

function makeId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeSlug(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('fr')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export class LocalListingManagementAdapter implements ListingManagementPort {
  async listListings(ctx: ExecutionContext): Promise<Listing[]> {
    const tenantId = requireTenantId(ctx);
    return (await db.listings.where('tenant_id').equals(tenantId).toArray())
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  async getListing(ctx: ExecutionContext, listingId: EntityId): Promise<Listing | null> {
    const tenantId = requireTenantId(ctx);
    const listing = await db.listings.get(listingId);
    return listing?.tenant_id === tenantId ? listing : null;
  }

  async saveListing(
    ctx: ExecutionContext,
    listing: Omit<Listing, 'id' | 'tenant_id' | 'updatedAt'> & { id?: EntityId }
  ): Promise<Listing> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'enregistrement annonce');
    const existing = listing.id ? await db.listings.get(listing.id) : null;
    if (listing.id && (!existing || existing.tenant_id !== tenantId)) {
      throw new Error('Annonce introuvable dans cet espace.');
    }

    const property = await db.spaces.get(listing.propertyId);
    if (!property || property.tenant_id !== tenantId || property.archivedAt) {
      throw new Error('Choisissez un local actif appartenant à cet espace.');
    }
    if (property.occupancyStatus !== 'AVAILABLE') {
      throw new Error('Une annonce ne peut être créée ou publiée que pour un local disponible.');
    }

    const title = listing.title.trim();
    const description = listing.description.trim();
    const publicCity = listing.publicCity.trim();
    const publicArea = listing.publicArea.trim();
    const publicContact = listing.publicContact.trim();
    if (!title || !description || !publicCity || !publicArea || !publicContact) {
      throw new Error('Tous les champs publics obligatoires doivent être renseignés.');
    }
    assertIntegerFcfa(listing.monthlyRentFcfa, 'loyer mensuel');
    if (listing.monthlyRentFcfa < 0) throw new Error('Le loyer ne peut pas être négatif.');

    const now = new Date().toISOString();
    const status = listing.status;
    if (status === 'PUBLISHED' && listing.availability !== 'AVAILABLE') {
      throw new Error('La publication nécessite un local disponible.');
    }
    const saved: Listing = {
      ...listing,
      id: existing?.id ?? makeId('listing'),
      tenant_id: tenantId,
      slug: normalizeSlug(listing.slug || title),
      title,
      description,
      publicCity,
      publicArea,
      publicContact,
      availability: 'AVAILABLE',
      status,
      publishedAt: status === 'PUBLISHED' ? (existing?.publishedAt ?? now) : null,
      updatedAt: now,
    };

    const slugOwner = await db.listings.where('slug').equals(saved.slug).first();
    if (slugOwner && slugOwner.id !== saved.id) {
      throw new Error('Cette adresse de annonce est déjà utilisée.');
    }
    await db.listings.put(saved);
    return saved;
  }

  async publishListing(ctx: ExecutionContext, listingId: EntityId): Promise<Listing> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'publication annonce');
    const listing = await db.listings.get(listingId);
    if (!listing || listing.tenant_id !== tenantId) throw new Error('Annonce introuvable dans cet espace.');
    const property = await db.spaces.get(listing.propertyId);
    if (!property || property.tenant_id !== tenantId || property.archivedAt) {
      throw new Error('Le local associé n’est plus actif dans cet espace.');
    }
    if (property.occupancyStatus !== 'AVAILABLE') {
      throw new Error('Le local associé doit être disponible avant publication.');
    }
    const tenant = await db.tenants.get(tenantId);
    if (!tenant || tenant.status !== 'ACTIVE') throw new Error('Cet espace ne peut pas publier d’annonce.');

    const published: Listing = {
      ...listing,
      status: 'PUBLISHED',
      availability: 'AVAILABLE',
      publishedAt: listing.publishedAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await db.listings.put(published);
    return published;
  }

  async withdrawListing(ctx: ExecutionContext, listingId: EntityId): Promise<Listing> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'retrait annonce');
    const listing = await db.listings.get(listingId);
    if (!listing || listing.tenant_id !== tenantId) throw new Error('Annonce introuvable dans cet espace.');
    const withdrawn: Listing = {
      ...listing,
      status: 'WITHDRAWN',
      availability: 'UNAVAILABLE',
      updatedAt: new Date().toISOString(),
    };
    await db.listings.put(withdrawn);
    return withdrawn;
  }
}

export const localListingManagementAdapter = new LocalListingManagementAdapter();
