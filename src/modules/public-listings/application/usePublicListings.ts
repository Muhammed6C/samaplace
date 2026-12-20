import { appPorts } from '@app/DependencyContainer';
import type { ExecutionContext } from '@core/contracts/ports';

export function usePublicListings() {
  return {
    listPublishedListings: appPorts.publicListings.listPublishedListings.bind(appPorts.publicListings),
    getPublishedListingBySlug: appPorts.publicListings.getPublishedListingBySlug.bind(appPorts.publicListings),
  };
}

export function useListingManagement(ctx: ExecutionContext) {
  return {
    listListings: () => appPorts.listings.listListings(ctx),
    getListing: (listingId: string) => appPorts.listings.getListing(ctx, listingId),
    saveListing: appPorts.listings.saveListing.bind(appPorts.listings, ctx),
    publishListing: (listingId: string) => appPorts.listings.publishListing(ctx, listingId),
    withdrawListing: (listingId: string) => appPorts.listings.withdrawListing(ctx, listingId),
  };
}
