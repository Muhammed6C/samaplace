import { appPorts } from '@app/DependencyContainer';

export function usePublicListings() {
  return {
    listPublishedListings: appPorts.publicListings.listPublishedListings.bind(appPorts.publicListings),
    getPublishedListingBySlug: appPorts.publicListings.getPublishedListingBySlug.bind(appPorts.publicListings),
  };
}
