import { describe, expect, it, vi } from "vitest";
import { analyticsPage, analyticsProductionHost, defaultAnalyticsConsent, dispatchSiteAnalytics, trafficSourceGroup } from "../utils/site-analytics";
import { dispatchShopAnalytics, shopAnalyticsPayload, validAnalyticsId } from "../utils/shop-analytics";

describe("consent-gated shop analytics", () => {
  it("never initializes Google before consent or without a verified-format ID", () => {
    const initialize = vi.fn();
    for (const consent of [null, "denied"] as const) expect(dispatchShopAnalytics({ id: "G-TEST123456", consent, event: "shop_view", initialize })).toBe(false);
    for (const id of ["", "G-example<script>", undefined]) expect(dispatchShopAnalytics({ id, consent: "granted", event: "shop_view", initialize })).toBe(false);
    expect(initialize).not.toHaveBeenCalled();
  });
  it("emits only allowlisted fields and sanitized location after consent", () => {
    const tag = vi.fn(); const initialize = vi.fn(() => tag);
    expect(dispatchShopAnalytics({ id: "G-TEST123456", consent: "granted", event: "recipient_selected", options: { edition: "bedrock", playerId: "private-uuid", name: ".PrivateName", code: "private-code", url: "https://checkout.stripe.com/private", email: "private@example.com" } as any, initialize })).toBe(true);
    expect(tag).toHaveBeenCalledWith("event", "recipient_selected", { edition: "bedrock", send_to: "G-TEST123456", page_location: "https://www.cookie-build.com/shop", page_referrer: "", page_title: "Cookie Build Shop" });
    expect(JSON.stringify(tag.mock.calls)).not.toContain("private");
  });
  it("derives checkout values only from the real catalog and never treats a return as a purchase", () => {
    expect(shopAnalyticsPayload("begin_checkout", { productId: "supporter_monthly" })).toMatchObject({ currency: "EUR", value: 1, items: [{ item_id: "supporter_monthly", price: 1, quantity: 1 }] });
    expect(shopAnalyticsPayload("begin_checkout", { productId: "private-order" })).toBeNull();
    expect(shopAnalyticsPayload("purchase" as any)).toBeNull();
    expect(shopAnalyticsPayload("recipient_selected", { edition: "private-name" } as any)).toBeNull();
    expect(shopAnalyticsPayload("free_effect_click", { source: "private-url" } as any)).toBeNull();
  });
  it("drops subsequent events when consent is withdrawn without retaining a replay queue", () => {
    const tag = vi.fn(); const initialize = vi.fn(() => tag);
    dispatchShopAnalytics({ id: "G-TEST123456", consent: "granted", event: "shop_view", initialize });
    dispatchShopAnalytics({ id: "G-TEST123456", consent: "denied", event: "portal_open", initialize });
    expect(tag).toHaveBeenCalledTimes(1);
    expect(initialize).toHaveBeenCalledTimes(1);
    expect(validAnalyticsId("G-TEST123456")).toBe(true);
  });
});

import { readFile } from "node:fs/promises";
import ts from "typescript";
import { ref, watch, nextTick, effectScope } from "vue";

async function browserFixture(previousConsent: "granted" | "denied" | null = null, hostname = "www.cookie-build.com", signals = {}, client = true) {
  const source = (await readFile(new URL("../composables/useShopAnalytics.ts", import.meta.url), "utf8"))
    .replace(/^import .*;\n/gm, "").replace("export function", "function").replaceAll("import.meta.client", String(client));
  const javascript = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  const target: Record<string, any> = { matchMedia: () => ({ matches: true }) };
  const append = vi.fn(); const state = new Map(); const savedConsent = ref(null);
  const document = { referrer: "https://www.google.fr/search?q=private", cookie: "_ga=fixture; _ga_TEST123456=fixture; essential=retained", createElement: () => ({ remove: vi.fn() }), head: { append } };
  const factory = new Function("window", "document", "location", "navigator", "useRuntimeConfig", "useCookie", "useState", "dispatchShopAnalytics", "validAnalyticsId", "dispatchSiteAnalytics", "trafficSourceGroup", "analyticsProductionHost", "defaultAnalyticsConsent", javascript + "\nreturn useShopAnalytics;");
  const useAnalytics = factory(target, document, { hostname }, signals, () => ({ public: { gaMeasurementId: "G-TEST123456" } }), (name: string, options: any) => name === "cb_analytics_consent" ? ref(previousConsent) : (savedConsent.value ??= options.default(), savedConsent),
    (key: string, init: () => unknown) => { if (!state.has(key)) state.set(key, ref(init())); return state.get(key); }, dispatchShopAnalytics, validAnalyticsId, dispatchSiteAnalytics, trafficSourceGroup, analyticsProductionHost, defaultAnalyticsConsent);
  return { useAnalytics, target, append, savedConsent, state };
}

describe("browser consent lifecycle", () => {
  it("shares consent, loads one tag only after permission, and blocks dispatch after withdrawal", async () => {
    const { useAnalytics, target, append, savedConsent } = await browserFixture();
    const banner = useAnalytics(); const page = useAnalytics();
    expect(page.track("shop_view")).toBe(false);
    expect(append).not.toHaveBeenCalled();
    expect(target.dataLayer).toBeUndefined();
    banner.setConsent("granted");
    expect(page.consent.value).toBe("granted");
    expect(savedConsent.value).toBe("granted");
    expect(append).toHaveBeenCalledTimes(1);
    append.mock.calls[0]![0].onload();
    expect(page.track("shop_view")).toBe(true);
    expect(append).toHaveBeenCalledTimes(1);
    banner.setConsent("denied");
    expect(target["ga-disable-G-TEST123456"]).toBe(true);
    expect(page.track("portal_open")).toBe(false);
    banner.setConsent("granted");
    expect(target["ga-disable-G-TEST123456"]).toBe(false);
    expect(append).toHaveBeenCalledTimes(1);
    expect(Object.prototype.toString.call(target.dataLayer[0])).toBe("[object Arguments]");
    const commands = target.dataLayer.map((args: IArguments) => Array.from(args));
    expect(commands[0]).toEqual(["consent", "default", expect.objectContaining({ analytics_storage: "denied", ad_storage: "denied" })]);
    expect(commands.at(-1)).toEqual(["consent", "update", { analytics_storage: "granted" }]);
    expect(commands.find((args: unknown[]) => args[0] === "config")?.[2]).toMatchObject({ send_page_view: false, page_location: "https://www.cookie-build.com/", page_referrer: "", allow_google_signals: false, cookie_expires: 15552000, cookie_update: false });
  });
});


it("tracks the already-open shop once when permission is granted without navigation", async () => {
  const { useAnalytics, target, append } = await browserFixture();
  const source = await readFile(new URL("../pages/shop/index.vue", import.meta.url), "utf8");
  const start = source.indexOf("const shopAnalytics = useShopAnalytics();");
  const end = source.indexOf("const freeItem =", start);
  expect(start).toBeGreaterThan(0);
  const setup = new Function("useShopAnalytics", "onMounted", "watch", source.slice(start, end));
  const mounted: Array<() => void> = [];
  const scope = effectScope();
  try {
    scope.run(() => setup(useAnalytics, (callback: () => void) => mounted.push(callback), watch, vi.fn(), analyticsPage, target, {
      addEventListener: vi.fn(), removeEventListener: vi.fn(), hidden: false,
    }));
    for (const callback of mounted) callback();
    expect(target.dataLayer).toBeUndefined();
    const banner = useAnalytics();
    banner.setConsent("granted");
    append.mock.calls[0]![0].onload();
    await nextTick();
    const events = () => target.dataLayer.map((args: IArguments) => Array.from(args)).filter((args: unknown[]) => args[0] === "event");
    expect(events()).toHaveLength(1);
    expect(events()[0][1]).toBe("shop_view");
    banner.setConsent("denied");
    await nextTick();
    banner.setConsent("granted");
    append.mock.calls[0]![0].onload();
    await nextTick();
    expect(events()).toHaveLength(1);
  } finally { scope.stop(); }
});


it("tracks public navigation once per path, including acceptance on an already open page", async () => {
  const { useAnalytics, target, append } = await browserFixture();
  const source = await readFile(new URL("../components/SiteAnalytics.vue", import.meta.url), "utf8");
  const script = source.split('<script setup lang="ts">')[1]!.split("</script>")[0]!.replace(/^import .*;\n/gm, "");
  const javascript = ts.transpileModule(script, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
  const route = ref({ path: "/fr/skyblock" });
  const setup = new Function("useShopAnalytics", "useRoute", "onMounted", "watch", "onBeforeUnmount", "analyticsPage", "window", "document", javascript);
  const mounted: Array<() => void> = [];
  const scope = effectScope();
  const events = () => (target.dataLayer || []).map((args: IArguments) => Array.from(args)).filter((args: unknown[]) => args[0] === "event");
  try {
    scope.run(() => setup(useAnalytics, () => route.value, (callback: () => void) => mounted.push(callback), watch, vi.fn(), analyticsPage, target, {
      addEventListener: vi.fn(), removeEventListener: vi.fn(), hidden: false,
    }));
    for (const callback of mounted) callback();
    expect(events()).toHaveLength(0);
    const banner = useAnalytics();
    banner.setConsent("granted"); append.mock.calls[0]![0].onload(); await nextTick();
    expect(events()).toHaveLength(1);
    expect(events()[0][2]).toMatchObject({ page_location: "https://www.cookie-build.com/skyblock", site_language: "fr", traffic_source_group: "google" });
    route.value.path = "/fr/shop"; await nextTick();
    expect(events()).toHaveLength(2);
    banner.setConsent("denied"); await nextTick();
    route.value.path = "/fr/games"; await nextTick();
    expect(events()).toHaveLength(2);
    banner.setConsent("granted"); append.mock.calls[0]![0].onload(); await nextTick();
    expect(events()).toHaveLength(3);
    route.value.path = "/admin/commerce"; await nextTick();
    route.value.path = "/player/private-name"; await nextTick();
    expect(events()).toHaveLength(3);
    expect(JSON.stringify(events())).not.toContain("private");
  } finally { scope.stop(); }
});


it("preserves previous refusal but renews permission for the expanded site scope", async () => {
  const denied = await browserFixture("denied");
  expect(denied.useAnalytics().consent.value).toBe("denied");
  expect(denied.useAnalytics().trackSite("page_view", "/")).toBe(false);
  expect(denied.append).not.toHaveBeenCalled();
  const granted = await browserFixture("granted");
  expect(granted.useAnalytics().consent.value).toBeNull();
  expect(granted.useAnalytics().trackSite("page_view", "/")).toBe(false);
  expect(granted.append).not.toHaveBeenCalled();
});


it("defers domain-dependent controls until the browser has the public hostname", async () => {
  const server = await browserFixture(null, "www.cookie-build.com", {}, false);
  expect(server.useAnalytics().enabled).toBe(false);
  for (const component of ["AnalyticsConsent", "AppFooter"]) {
    const markup = await readFile(new URL(`../components/${component}.vue`, import.meta.url), "utf8");
    expect(markup).toMatch(/<ClientOnly>\s*<div v-if="analytics\.enabled"/);
  }
});

it("never loads or sends the live stream from local or preview hosts", async () => {
  for (const hostname of ["localhost", "127.0.0.1", "preview.cookie-build.com", "cookie-build.com.evil.example"]) {
    const fixture = await browserFixture(null, hostname);
    const analytics = fixture.useAnalytics();
    analytics.setConsent("granted");
    expect(analytics.enabled).toBe(false);
    expect(analytics.track("shop_view")).toBe(false);
    expect(analytics.trackSite("page_view", "/")).toBe(false);
    expect(fixture.append).not.toHaveBeenCalled();
  }
});

it("defaults to refusal for DNT or GPC without a stored choice", async () => {
  for (const signals of [{ doNotTrack: "1" }, { globalPrivacyControl: true }]) {
    const fixture = await browserFixture(null, "www.cookie-build.com", signals);
    fixture.state.set("site-analytics-consent-v2", ref(null)); // Simulate an undecided SSR payload.
    expect(fixture.useAnalytics().consent.value).toBe("denied");
    expect(fixture.append).not.toHaveBeenCalled();
  }
});

it("discards pending events on withdrawal and tolerates blocked tag insertion", async () => {
  const { useAnalytics, target, append } = await browserFixture();
  const analytics = useAnalytics();
  analytics.setConsent("granted");
  analytics.track("shop_view");
  const oldScript = append.mock.calls[0]![0];
  analytics.setConsent("denied");
  expect(target.dataLayer).toHaveLength(0);
  expect(oldScript.remove).toHaveBeenCalledOnce();
  expect(target["ga-disable-G-TEST123456"]).toBe(true);
  // A late callback from the detached script cannot mark a newly created script as loaded.
  oldScript.onload();
  analytics.setConsent("granted");
  expect(append).toHaveBeenCalledTimes(2);
  expect(target.dataLayer.map((args: IArguments) => Array.from(args)).some((args: unknown[]) => args[0] === "event")).toBe(false);
  analytics.setConsent("denied");
  append.mockImplementation(() => { throw new Error("Blocked"); });
  expect(() => analytics.setConsent("granted")).not.toThrow();
});

it("reports clipboard attempts and results, excluding Bedrock port copies", async () => {
  const script = (await readFile(new URL("../composables/useJoinActions.ts", import.meta.url), "utf8"))
    .replace(/^import .*;\n/gm, "").replace("export function", "function");
  const source = ts.transpileModule(script, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
  const setup = new Function("useSiteAnalytics", "useCopyToast", "SERVER_ADDRESS", source + "\nreturn useJoinActions;");
  const track = vi.fn();
  const copyToClipboard = vi.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
  const ip = "play.cookie-build.com";
  const actions = setup(() => ({ track }), () => ({ copyToClipboard }), ip)("guide");
  await expect(actions.copyText(ip, "Address")).resolves.toBe(false);
  await expect(actions.copyText("19132", "Port")).resolves.toBe(true);
  await expect(actions.copyText(ip, "Address")).resolves.toBe(true);
  expect(copyToClipboard).toHaveBeenCalledTimes(3);
  expect(track.mock.calls).toEqual(["attempt", "failure", "attempt", "success"].map((outcome) =>
    ["server_address_copy", { placement: "guide", outcome }]));
});

it("counts a join button only once when at least half is visible and the centre is uncovered", async () => {
  const source = await readFile(new URL("../components/SiteAnalytics.vue", import.meta.url), "utf8");
  const script = source.split('<script setup lang="ts">')[1]!.split("</script>")[0]!.replace(/^import .*;\n/gm, "");
  const javascript = ts.transpileModule(script, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
  class Button {
    isConnected = true;
    dataset = { joinCta: "game", edition: "bedrock" };
    contains(node: unknown) { return node === this; }
    hasAttribute() { return false; }
  }
  const button = new Button();
  const consent = ref<string | null>(null);
  const trackSite = vi.fn(() => true);
  let entries: ((rows: unknown[]) => void) | undefined;
  class Observer {
    constructor(callback: (rows: unknown[]) => void) { entries = callback; }
    observe() {}
    disconnect() {}
  }
  const document = {
    addEventListener: vi.fn(), removeEventListener: vi.fn(), hidden: false,
    elementFromPoint: vi.fn().mockReturnValue(null), querySelectorAll: () => [button],
  };
  const setup = new Function("useShopAnalytics", "useRoute", "onMounted", "watch", "onBeforeUnmount", "analyticsPage",
    "window", "document", "HTMLElement", "IntersectionObserver", "MutationObserver", javascript);
  const scope = effectScope();
  try {
    scope.run(() => setup(() => ({ enabled: true, consent, trackSite }), () => ({ path: "/fr/build-battle" }),
      (callback: () => void) => callback(), watch, vi.fn(), analyticsPage, { IntersectionObserver: Observer },
      document, Button, Observer, class { observe() {} disconnect() {} }));
    expect(entries).toBeUndefined();
    consent.value = "granted";
    await nextTick();
    const row = { target: button, intersectionRect: { x: 1, y: 1, width: 10, height: 20 }, intersectionRatio: 0.5 };
    entries!([row]);
    document.elementFromPoint.mockReturnValue(button);
    entries!([{ ...row, intersectionRatio: 0.49 }]);
    expect(trackSite.mock.calls).toEqual([["page_view", "/fr/build-battle"]]);
    entries!([row, row]);
    expect(document.elementFromPoint).toHaveBeenCalledWith(6, 11);
    expect(trackSite.mock.calls).toEqual([["page_view", "/fr/build-battle"],
      ["join_cta_view", "/fr/build-battle", { placement: "game", edition: "bedrock" }]]);
  } finally { scope.stop(); }
});
