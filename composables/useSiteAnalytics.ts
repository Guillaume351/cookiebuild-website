import type { SiteAnalyticsEvent, SiteAnalyticsOptions } from "../utils/site-analytics";

export function useSiteAnalytics() {
  const analytics = useShopAnalytics();
  const route = useRoute();
  return { track: (event: SiteAnalyticsEvent, options?: SiteAnalyticsOptions) => analytics.trackSite(event, route.path, options) };
}
