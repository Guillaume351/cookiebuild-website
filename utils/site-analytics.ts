import { siteLocaleFromPath, stripSiteLocale } from "./site-locales";
import { validAnalyticsId, type AnalyticsConsent, type GoogleTag } from "./shop-analytics";

// Exact public routes only: arbitrary paths, account pages and admin views never leave the site.
const pages = {
  "/": "Home", "/games": "Games", "/bedwars": "BedWars", "/skyblock": "Skyblock",
  "/build-battle": "Build Battle", "/microbattles": "Microbattles", "/pitchout": "Pitchout",
  "/skywars": "Skywars", "/turfwars": "Turf Wars", "/updates": "Updates",
  "/player-stats": "Player statistics", "/support": "Support", "/status": "Server status",
  "/join": "How to join", "/join/java": "Join Java", "/join/mobile": "Join mobile",
  "/join/playstation": "Join PlayStation", "/join/xbox": "Join Xbox", "/join/switch": "Join Switch",
  "/maps": "Maps", "/history": "Server history", "/builds": "Build gallery", "/invite": "Invitation",
  "/nomad-wars": "Nomad Wars", "/fat-king": "Fat King",
  "/rules": "Rules", "/shop": "Shop", "/privacy": "Privacy", "/terms": "Terms",
} as const;
const events = ["page_view", "join_cta_view", "join_guide_open", "server_address_copy", "bedrock_server_add",
  "gallery_play", "gallery_like", "gallery_share", "invite_preview", "invite_share", "invite_calendar", "discord_open", "shop_entry"] as const;
export type SiteAnalyticsEvent = typeof events[number];
const placements = ["home", "dialog", "game", "steps", "guide", "highlight", "gallery", "invite", "beta"] as const;
export type Placement = typeof placements[number];
const editions = ["java", "bedrock"] as const;
const outcomes = ["attempt", "success", "failure"] as const;
const devices = ["mobile", "desktop"] as const;
export type SiteAnalyticsOptions = {
  placement?: Placement;
  edition?: typeof editions[number];
  outcome?: typeof outcomes[number];
  device?: typeof devices[number];
};
export type TrafficSourceGroup = "direct" | "internal" | "google" | "bing" | "duckduckgo" | "discord" | "social" | "directory" | "other";
const trafficGroups: readonly string[] = ["direct", "internal", "google", "bing", "duckduckgo", "discord", "social", "directory", "other"];

export function analyticsPage(path: string) {
  const base = stripSiteLocale(path).replace(/\/+$/, "") || "/";
  if (Object.hasOwn(pages, base)) return { path: base, title: pages[base as keyof typeof pages], locale: siteLocaleFromPath(path).code };
  if (/^\/builds\/[a-zA-Z0-9]{8}$/.test(base)) return { path: "/builds/detail", title: "Build detail", locale: siteLocaleFromPath(path).code };
  if (/^\/maps\/[\w-]+(?:\/[\w-]+)?$/.test(base)) return { path: "/maps/detail", title: "Map detail", locale: siteLocaleFromPath(path).code };
  // News pages are public but their slugs may be user supplied. Group them, never forward a slug.
  if (/^\/updates\/[^/]+$/.test(base)) return { path: "/updates/article", title: "Update article", locale: siteLocaleFromPath(path).code };
  return null;
}

/** Classify locally; neither the referrer URL nor its hostname is sent to Google. */
export function trafficSourceGroup(referrer: string): TrafficSourceGroup {
  if (!referrer) return "direct";
  try {
    const url = new URL(referrer);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "other";
    const host = url.hostname.toLowerCase();
    const matches = (domain: string) => host === domain || host.endsWith(`.${domain}`);
    if (matches("cookie-build.com")) return "internal";
    if (["google.com", "google.fr", "google.de", "google.co.uk", "google.it", "google.es", "google.be", "google.ca"].some(matches)) return "google";
    if (matches("bing.com")) return "bing";
    if (matches("duckduckgo.com")) return "duckduckgo";
    if (["bedrockradar.com", "minecraft-mp.com", "minecraftpocket-servers.com", "minecraftservers.org", "serveur-prive.net", "top-serveurs.net"].some(matches)) return "directory";
    if (["discord.com", "discord.gg"].some(matches)) return "discord";
    if (["youtube.com", "youtu.be", "facebook.com", "instagram.com", "tiktok.com", "reddit.com", "x.com", "t.co"].some(matches)) return "social";
  } catch { /* A malformed referrer is never exported. */ }
  return "other";
}

export function dispatchSiteAnalytics(input: {
  id: unknown; consent: AnalyticsConsent; event: SiteAnalyticsEvent; path: string;
  options?: SiteAnalyticsOptions;
  source: TrafficSourceGroup; initialize: () => GoogleTag;
}) {
  if (!validAnalyticsId(input.id) || input.consent !== "granted") return false;
  if (!events.includes(input.event)) return false;
  const { placement, edition, outcome, device } = input.options || {};
  const page = analyticsPage(input.path);
  if (!page) return false;
  const tag = input.initialize();
  const context = { page_location: `https://www.cookie-build.com${page.path}`,
    page_title: `Cookie Build · ${page.title}`, page_referrer: "" };
  // Keep automatic engagement context sanitized too; never expose location.href or document.title.
  tag("config", input.id, { ...context, send_page_view: false });
  tag("event", input.event, {
    send_to: input.id, ...context,
    ...(placement && placements.includes(placement) && { placement }),
    ...(edition && editions.includes(edition) && { edition }),
    ...(outcome && outcomes.includes(outcome) && { outcome }),
    ...(device && devices.includes(device) && { device_group: device }),
    page_group: page.path, site_language: page.locale,
    traffic_source_group: trafficGroups.includes(input.source) ? input.source : "other",
  });
  return true;
}


export function analyticsProductionHost(hostname: string) {
  return hostname === "cookie-build.com" || hostname === "www.cookie-build.com";
}

export function defaultAnalyticsConsent(previous: AnalyticsConsent, signals: { globalPrivacyControl?: boolean; doNotTrack?: string | null }): AnalyticsConsent {
  return previous === "denied" || signals.globalPrivacyControl === true || signals.doNotTrack === "1" ? "denied" : null;
}
