import { readFile } from "node:fs/promises";
import { getTableConfig } from "drizzle-orm/pg-core";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { cosmeticEntitlements, cosmeticSelections, cosmeticWelcomeGifts, seasonalCollectibles } from "../db/schema";
import {
  COSMETIC_CATALOG,
  COSMETIC_CATALOG_RESPONSE,
  COSMETIC_PRODUCTS,
  COIN_COSMETICS,
  OWNABLE_COSMETICS,
  REWARD_COSMETICS,
  coinCosmeticsOnSale,
  cosmeticById,
  isCoinCosmeticOnSale,
  isFreeCosmetic,
  isRewardOnlyCosmetic,
} from "../shared/cosmetics-catalog";
import { SEASONAL_THEMES } from "../shared/seasonal-themes";
import { publicCosmeticCatalog } from "../server/services/cosmetics";

/** Cosmetics introduced by migration 0026 (release polish-20261004). */
const ADDED_BY_0026 = new Set([
  "chocolate_chip_trail",
  "cherry_petal_trail",
  "soul_flame_trail",
  "rainbow_trail",
  "lucky_clover_trail",
  "cookie_rain_victory",
  "totem_victory",
  "firework_victory",
]);
/** Cosmetics introduced by migration 0027 (release halloween-20261012). */
const ADDED_BY_0027 = new Set(["pumpkin_trail", "witch_spell_victory", "will_o_wisp_trail"]);
/** Cosmetics introduced by migration 0028 (release christmas-20261107). */
const ADDED_BY_0028 = new Set(["snowflake_trail", "snowstorm_victory", "candy_cane_trail"]);
type SeasonalCoinCosmetic = Extract<(typeof COIN_COSMETICS)[number], { season: unknown }>;
/** Coin items of one season, in catalog order. */
const coinItemsOfSeason = (seasonId: string) =>
  COIN_COSMETICS.filter((item): item is SeasonalCoinCosmetic => "season" in item && item.season.id === seasonId);
const grantedByAnyProduct = (id: string) =>
  COSMETIC_PRODUCTS.some((product) => (product.grants as readonly string[]).includes(id));

describe("web cosmetic catalog", () => {
  it("uses the canonical gameplay IDs and slots", () => {
    expect(COSMETIC_CATALOG.map(({ id, slot }) => ({ id, slot }))).toEqual([
      { id: "supporter_badge", slot: "BADGE" },
      { id: "cookie_crumb_trail", slot: "HUB_TRAIL" },
      { id: "cookie_cheer", slot: "EMOTE" },
      { id: "golden_cookie_burst", slot: "VICTORY_EFFECT" },
      { id: "supporter_profile_frame", slot: "PROFILE_FRAME" },
      { id: "lobby_flight", slot: "LOBBY_FLIGHT" },
      { id: "supporter_join_flair", slot: "JOIN_FLAIR" },
      { id: "cookie_sparkle_trail", slot: "HUB_TRAIL" },
    ]);
    expect(new Set(COSMETIC_CATALOG.map((item) => item.slot)).size).toBe(7);
    expect(COSMETIC_CATALOG.every((item) => !("permanent" in item))).toBe(true);
  });

  it("documents the native platform behavior and conservative fallbacks", () => {
    expect(COSMETIC_CATALOG.find((item) => item.id === "supporter_badge")?.platformSupport)
      .toMatchObject({
        java: { mode: "native", implementation: expect.stringContaining("préfixe chat") },
        bedrock: { mode: "native", implementation: expect.stringContaining("Geyser") },
      });
    expect(COSMETIC_CATALOG.find((item) => item.id === "lobby_flight")?.platformSupport)
      .toMatchObject({
        java: { implementation: expect.stringContaining("allowFlight") },
        bedrock: { implementation: expect.stringContaining("Geyser") },
      });
    expect(COSMETIC_CATALOG.find((item) => item.id === "supporter_join_flair")?.platformSupport)
      .toMatchObject({
        java: { implementation: expect.stringContaining("6 END_ROD") },
        bedrock: { implementation: expect.stringContaining("note.chime") },
      });
    expect(COSMETIC_CATALOG.find((item) => item.id === "supporter_profile_frame")?.platformSupport)
      .toMatchObject({ java: { mode: "web_only" }, bedrock: { mode: "web_only" } });
  });

  it("keeps checkout disabled and distinguishes subscription from permanent access", () => {
    expect(COSMETIC_CATALOG_RESPONSE).toMatchObject({
      availability: "coming_soon",
      purchaseEnabled: false,
      checkoutUrl: null,
      currency: "EUR",
    });
    expect(COSMETIC_PRODUCTS.find((product) => product.id === "supporter_monthly"))
      .toMatchObject({
        priceTtcCents: 100,
        access: "subscription",
        recurrence: { unit: "month", interval: 1, isoPeriod: "P1M" },
        grants: [
          "supporter_badge",
          "lobby_flight",
          "supporter_join_flair",
          "supporter_profile_frame",
        ],
      });
    expect(COSMETIC_PRODUCTS.find((product) => product.id === "supporter_permanent"))
      .toMatchObject({
        productVersion: 2,
        priceTtcCents: 499,
        access: "permanent",
        recurrence: null,
        grants: [
          "supporter_badge",
          "lobby_flight",
          "supporter_join_flair",
          "supporter_profile_frame",
        ],
      });
    expect(COSMETIC_PRODUCTS.filter((product) => product.kind === "individual_cosmetic"))
      .toHaveLength(4);
    expect(COSMETIC_PRODUCTS.find((product) => product.id === "first_collection_pack"))
      .toMatchObject({ priceTtcCents: 399, access: "permanent" });
  });

  it("never exchanges a voluntary contribution for an entitlement", () => {
    const support = COSMETIC_PRODUCTS.filter((product) => product.kind === "voluntary_support");
    expect(support.map((product) => product.priceTtcCents)).toEqual([249, 499, 999]);
    expect(support.every((product) => product.access === "none" && product.grants.length === 0))
      .toBe(true);
  });
});

describe("public cosmetic API", () => {
  beforeAll(() => {
    vi.stubGlobal("defineEventHandler", (handler: unknown) => handler);
    vi.stubGlobal("setHeader", vi.fn());
  });

  afterAll(() => vi.unstubAllGlobals());

  it("fails closed to coming soon when commerce configuration is incomplete", async () => {
    const handler = (await import("../server/api/cosmetics/catalog.get")).default as (
      event: unknown,
    ) => { data: typeof COSMETIC_CATALOG_RESPONSE };
    expect(handler({})).toMatchObject({
      data: { purchaseEnabled: false, availability: "coming_soon", checkoutUrl: null },
    });
  });
});

describe("cosmetic schema and web rendering", () => {
  it("stores nullable expiry and enforces canonical slot pairs", async () => {
    const migration = await readFile(
      new URL("../drizzle/0015_cosmetic_entitlements.sql", import.meta.url),
      "utf8",
    );
    expect(migration).toContain('"expires_at" timestamp');
    expect(migration).toContain('"expires_at" IS NULL OR "expires_at" > "granted_at"');
    expect(migration).toContain("('LOBBY_FLIGHT', 'lobby_flight')");
    expect(migration).toContain("('JOIN_FLAIR', 'supporter_join_flair')");
    expect(migration).toContain('PRIMARY KEY ("player_id", "cosmetic_id")');
    expect(migration).toContain('PRIMARY KEY ("player_id", "slot")');
    const commerceMigration = await readFile(
      new URL("../drizzle/0016_stripe_commerce.sql", import.meta.url),
      "utf8",
    );
    expect(commerceMigration).toContain('PRIMARY KEY ("player_id", "cosmetic_id", "source")');
    expect(commerceMigration).toContain('DROP CONSTRAINT IF EXISTS "cosmetic_selections_entitlement_fk"');
  });

  it("renders an accessible web-only catalog with reduced-motion support", async () => {
    const [page, preview] = await Promise.all([
      readFile(new URL("../pages/shop/index.vue", import.meta.url), "utf8"),
      readFile(new URL("../components/cosmetics/CosmeticPreview.vue", import.meta.url), "utf8"),
    ]);
    expect(page).toContain('useFetch("/api/cosmetics/catalog"');
    expect(page).toContain("euros(subscriptionProduct.priceTtcCents)");
    expect(page).toContain("shop.monthlyTax");
    expect(page).toContain('aria-disabled="true"');
    expect(page).toContain("shop.fairTitle");
    expect(page).not.toContain("/api/mobile/v1");
    expect(preview).toContain('role="img"');
    expect(preview).toContain("prefers-reduced-motion: reduce");
  });

  it("shows the selected active frame on the public player profile without entitlement details", async () => {
    const [route, page] = await Promise.all([
      readFile(new URL("../server/api/player-stats.get.ts", import.meta.url), "utf8"),
      readFile(new URL("../pages/player-stats.vue", import.meta.url), "utf8"),
    ]);
    expect(route).toContain("frame_entitlement.revoked_at IS NULL");
    expect(route).toContain("frame_entitlement.expires_at > NOW()");
    expect(route).toContain('.as("supporterProfileFrame")');
    expect(page).toContain("Cadre Biscuit doré actif");
    expect(page).toContain("supporterProfileFrame");
    expect(route).not.toContain('frame_entitlement.source AS');
  });
});

describe("reward-only and coin-only cosmetics", () => {
  it("is ownable and selectable as a badge but never sold or listed by the shop", () => {
    expect(REWARD_COSMETICS.map(({ id, slot }) => ({ id, slot }))).toEqual([
      { id: "app_companion_badge", slot: "BADGE" },
      { id: "streak_star_trail", slot: "HUB_TRAIL" },
      { id: "lucky_clover_trail", slot: "HUB_TRAIL" },
      { id: "will_o_wisp_trail", slot: "HUB_TRAIL" },
      { id: "candy_cane_trail", slot: "HUB_TRAIL" },
    ]);
    expect(cosmeticById("app_companion_badge")?.slot).toBe("BADGE");
    expect(isRewardOnlyCosmetic("app_companion_badge")).toBe(true);
    expect(isFreeCosmetic("app_companion_badge")).toBe(false);
    expect(COSMETIC_CATALOG_RESPONSE.items.some((item) => item.id === "app_companion_badge" as string)).toBe(false);
    expect(COSMETIC_PRODUCTS.some((product) =>
      (product.grants as readonly string[]).includes("app_companion_badge"))).toBe(false);
  });

  it("widens every database constraint that lists cosmetic IDs", async () => {
    const migration = await readFile(
      new URL("../drizzle/0021_reward_and_coin_cosmetics.sql", import.meta.url),
      "utf8",
    );
    expect(migration).toContain("('BADGE', 'app_companion_badge')");
    expect(migration).toContain("('HUB_TRAIL', 'note_trail')");
    expect(migration).toContain("('HUB_TRAIL', 'heart_trail')");
    expect(migration).toContain("('HUB_TRAIL', 'streak_star_trail')");
    expect(migration).toContain("cosmetic_first_activations");
    for (const item of [...COSMETIC_CATALOG, ...COIN_COSMETICS, ...REWARD_COSMETICS]) {
      if (item.id === "starter_spark_trail" || ADDED_BY_0026.has(item.id) || ADDED_BY_0027.has(item.id) || ADDED_BY_0028.has(item.id)) continue; // added by 0025-0028
      expect(migration.match(new RegExp(`'${item.id}'`, "g"))!.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("widens every cosmetic constraint again for the 250-coin starter trail", async () => {
    const migration = await readFile(
      new URL("../drizzle/0025_starter_coin_cosmetic.sql", import.meta.url),
      "utf8",
    );
    expect(migration).toContain("('HUB_TRAIL', 'starter_spark_trail')");
    expect(migration).toContain("DROP CONSTRAINT IF EXISTS \"cosmetic_entitlements_id_ck\"");
    expect(migration).toContain("DROP CONSTRAINT IF EXISTS \"cosmetic_selections_slot_cosmetic_ck\"");
    expect(migration).toContain("cosmetic_first_activations");
    for (const item of [...COSMETIC_CATALOG, ...COIN_COSMETICS, ...REWARD_COSMETICS]) {
      if (ADDED_BY_0026.has(item.id) || ADDED_BY_0027.has(item.id) || ADDED_BY_0028.has(item.id)) continue;
      expect(migration.match(new RegExp(`'${item.id}'`, "g"))!.length).toBeGreaterThanOrEqual(3);
    }
    const starter = cosmeticById("starter_spark_trail");
    expect(starter?.slot).toBe("HUB_TRAIL");
    expect(isRewardOnlyCosmetic("starter_spark_trail")).toBe(false);
    expect(isFreeCosmetic("starter_spark_trail")).toBe(false);
    expect(COSMETIC_PRODUCTS.some((product) =>
      (product.grants as readonly string[]).includes("starter_spark_trail"))).toBe(false);
  });

  it("keeps earned-coin trails and victory effects in game only with server-side prices", () => {
    expect(COIN_COSMETICS.map(({ id, slot, coinPrice }) => ({ id, slot, coinPrice }))).toEqual([
      { id: "chocolate_chip_trail", slot: "HUB_TRAIL", coinPrice: 150 },
      { id: "starter_spark_trail", slot: "HUB_TRAIL", coinPrice: 250 },
      { id: "cherry_petal_trail", slot: "HUB_TRAIL", coinPrice: 400 },
      { id: "pumpkin_trail", slot: "HUB_TRAIL", coinPrice: 450 },
      { id: "snowflake_trail", slot: "HUB_TRAIL", coinPrice: 450 },
      { id: "cookie_rain_victory", slot: "VICTORY_EFFECT", coinPrice: 500 },
      { id: "soul_flame_trail", slot: "HUB_TRAIL", coinPrice: 600 },
      { id: "note_trail", slot: "HUB_TRAIL", coinPrice: 750 },
      { id: "totem_victory", slot: "VICTORY_EFFECT", coinPrice: 900 },
      { id: "witch_spell_victory", slot: "VICTORY_EFFECT", coinPrice: 900 },
      { id: "snowstorm_victory", slot: "VICTORY_EFFECT", coinPrice: 900 },
      { id: "heart_trail", slot: "HUB_TRAIL", coinPrice: 1_200 },
      { id: "firework_victory", slot: "VICTORY_EFFECT", coinPrice: 1_500 },
      { id: "rainbow_trail", slot: "HUB_TRAIL", coinPrice: 2_000 },
    ]);
    const prices = COIN_COSMETICS.map((item) => item.coinPrice);
    expect(prices.every((price) => Number.isInteger(price) && price > 0)).toBe(true);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    // Permanent items keep distinct prices; a seasonal item may share one and comes after it.
    // Seasonal items sharing a price belong to different seasons (never on sale together).
    const permanentPrices = COIN_COSMETICS.filter((item) => !("season" in item)).map((item) => item.coinPrice);
    expect(new Set(permanentPrices).size).toBe(permanentPrices.length);
    COIN_COSMETICS.forEach((item, index) => {
      const previous = COIN_COSMETICS[index - 1];
      if (previous?.coinPrice !== item.coinPrice) return;
      expect("season" in item).toBe(true);
      if ("season" in previous && "season" in item) expect(previous.season.id).not.toBe(item.season.id);
    });
    for (const item of COIN_COSMETICS) {
      expect(item.acquisition).toBe("coins");
      expect(cosmeticById(item.id)?.slot).toBe(item.slot);
      expect(isFreeCosmetic(item.id)).toBe(false);
      expect(isRewardOnlyCosmetic(item.id)).toBe(false);
      expect(grantedByAnyProduct(item.id)).toBe(false);
      expect(COSMETIC_CATALOG_RESPONSE.items.some((entry) => entry.id === item.id as string)).toBe(false);
      expect(item.preview.kind).toBe(item.slot === "VICTORY_EFFECT" ? "burst" : "trail");
      expect(item.platformSupport.java.implementation).toContain(
        item.slot === "VICTORY_EFFECT" ? "victoire confirmée, sans entité ni dégâts" : "lobby uniquement",
      );
      expect(item.platformSupport.bedrock.implementation).toContain("Geyser");
    }
    expect(COSMETIC_CATALOG_RESPONSE.coinItems).toBe(COIN_COSMETICS);
  });

  it("makes the 150-coin chocolate trail the first purchase and renames the 250-coin trail", () => {
    expect(COIN_COSMETICS[0]).toMatchObject({ id: "chocolate_chip_trail", coinPrice: 150 });
    expect(Math.min(...COIN_COSMETICS.map((item) => item.coinPrice))).toBe(150);
    const starter = COIN_COSMETICS.find((item) => item.id === "starter_spark_trail")!;
    expect(starter).toMatchObject({ coinPrice: 250, name: "Éclats critiques", nameEn: "Critical Sparks" });
    expect(starter.description).not.toContain("premier objet");
    // The paid name must not be confused with the free "Étincelles de cookie".
    const free: { name: string; nameEn: string } = COSMETIC_CATALOG.find((item) => item.id === "cookie_sparkle_trail")!;
    const coinNames: ReadonlyArray<{ name: string; nameEn: string }> = COIN_COSMETICS;
    expect(coinNames.some((item) => item.name === free.name || item.nameEn === free.nameEn)).toBe(false);
  });

  it("unlocks the lucky clover trail only through the ten-match achievement", () => {
    const clover = REWARD_COSMETICS.find((item) => item.id === "lucky_clover_trail")!;
    expect(clover).toMatchObject({ slot: "HUB_TRAIL", acquisition: "reward", rewardOnly: true, nameEn: "Lucky Trail" });
    expect(clover.description).toContain("10 parties");
    expect(clover.platformSupport.java.implementation).toContain("HAPPY_VILLAGER");
    expect(isRewardOnlyCosmetic("lucky_clover_trail")).toBe(true);
    expect(isFreeCosmetic("lucky_clover_trail")).toBe(false);
    expect(grantedByAnyProduct("lucky_clover_trail")).toBe(false);
    expect(COIN_COSMETICS.some((item) => item.id === "lucky_clover_trail" as string)).toBe(false);
    expect(COSMETIC_CATALOG_RESPONSE.items.some((item) => item.id === "lucky_clover_trail" as string)).toBe(false);
  });

  it("keeps every ownable cosmetic ID unique across shop, coin and reward lists", () => {
    const ids = OWNABLE_COSMETICS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ADDED_BY_0026) expect(ids).toContain(id);
    for (const id of ADDED_BY_0027) expect(ids).toContain(id);
    for (const id of ADDED_BY_0028) expect(ids).toContain(id);
  });

  it("gives the permanent Supporter purchase at least the monthly plan's cosmetics", () => {
    const monthly = COSMETIC_PRODUCTS.find((product) => product.id === "supporter_monthly")!;
    const permanent = COSMETIC_PRODUCTS.find((product) => product.id === "supporter_permanent")!;
    for (const grant of monthly.grants) expect(permanent.grants).toContain(grant);
    expect(permanent.productVersion).toBeGreaterThan(1);
  });
});

describe("shop activation migration 0026", () => {
  const read = (path: string) => readFile(new URL(path, import.meta.url), "utf8");

  it("widens every constraint that lists cosmetic IDs for the eight new cosmetics", async () => {
    const migration = await read("../drizzle/0026_shop_activation_cosmetics.sql");
    expect(migration).toContain('DROP CONSTRAINT IF EXISTS "cosmetic_entitlements_id_ck"');
    expect(migration).toContain('DROP CONSTRAINT IF EXISTS "cosmetic_selections_slot_cosmetic_ck"');
    expect(migration).toContain("cosmetic_first_activations_cosmetic_id_check");
    for (const item of OWNABLE_COSMETICS) {
      if (ADDED_BY_0027.has(item.id) || ADDED_BY_0028.has(item.id)) continue;
      expect(migration.match(new RegExp(`'${item.id}'`, "g"))!.length).toBeGreaterThanOrEqual(3);
      expect(migration).toContain(`('${item.slot}', '${item.id}')`);
    }
    expect(migration).not.toMatch(/CREATE TABLE (?!IF NOT EXISTS)/);
    expect(migration).not.toMatch(/CREATE INDEX (?!IF NOT EXISTS)/);
  });

  it("creates the once-per-account welcome gift marker for the free trail only", async () => {
    const migration = await read("../drizzle/0026_shop_activation_cosmetics.sql");
    expect(migration).toContain('CREATE TABLE IF NOT EXISTS "cosmetic_welcome_gifts"');
    expect(migration).toContain('"player_id" uuid PRIMARY KEY NOT NULL REFERENCES "playerdata"("id") ON DELETE CASCADE');
    expect(migration).toContain(`CHECK ("cosmetic_id" IN ('cookie_sparkle_trail'))`);
    expect(migration).toContain(`CHECK ("edition" IN ('java', 'bedrock', 'unknown'))`);
    expect(migration).toContain("REVOKE ALL ON public.cosmetic_welcome_gifts FROM PUBLIC");
    expect(migration).toContain("REVOKE ALL ON public.cosmetic_welcome_gifts FROM cookiebuild_metrics");
    expect(isFreeCosmetic("cookie_sparkle_trail")).toBe(true);
  });

  it("records gift, purchase and grant provenance from a transaction-local setting", async () => {
    const migration = await read("../drizzle/0026_shop_activation_cosmetics.sql");
    expect(migration).toContain("current_setting('cookiebuild.cosmetic_source', true)");
    expect(migration).toContain("IF provenance NOT IN ('selection', 'gift', 'purchase', 'grant')");
    expect(migration).toContain("provenance := 'selection'");
    expect(migration).toMatch(/observed_source IN \(\s*'baseline', 'selection', 'gift', 'purchase', 'grant'\)/);
    expect(migration).toContain("SET search_path = pg_catalog");
    expect(migration).toContain("ON CONFLICT (player_id, cosmetic_id) DO NOTHING");
  });

  it("exposes only security-barriered aggregate views to the metrics role", async () => {
    const migration = await read("../drizzle/0026_shop_activation_cosmetics.sql");
    expect(migration.match(/CREATE OR REPLACE VIEW metrics\.shop_/g)).toHaveLength(2);
    expect(migration.match(/WITH \(security_barrier = true\)/g)).toHaveLength(2);
    expect(migration).toContain("metrics.shop_welcome_gifts_daily");
    expect(migration).toContain("metrics.shop_coin_purchases_daily");
    expect(migration).toContain("to_regclass('public.coin_transactions') IS NOT NULL");
    expect(migration).not.toMatch(/GRANT\s+SELECT\s+ON\s+public\./i);
    expect(migration).not.toMatch(/player_id\s*(,|AS)[^;]*FROM public\.cosmetic_welcome_gifts/);
  });

  it("is registered in the drizzle journal right after 0025", async () => {
    const journal = JSON.parse(await read("../drizzle/meta/_journal.json")) as {
      entries: Array<{ idx: number; tag: string; when: number; breakpoints: boolean }>;
    };
    const start = journal.entries.findIndex((entry) => entry.tag === "0025_starter_coin_cosmetic");
    const [previous, current] = journal.entries.slice(start, start + 2);
    expect(previous).toMatchObject({ idx: 25, tag: "0025_starter_coin_cosmetic" });
    expect(current).toMatchObject({ idx: 26, version: "7", tag: "0026_shop_activation_cosmetics", breakpoints: true });
    expect(current!.when).toBeGreaterThan(previous!.when);
  });

  it("declares the same constraints and welcome gift table in the drizzle schema", () => {
    const entitlementCheck = getTableConfig(cosmeticEntitlements).checks
      .find((check) => check.name === "cosmetic_entitlements_id_ck")!;
    const selectionCheck = getTableConfig(cosmeticSelections).checks
      .find((check) => check.name === "cosmetic_selections_slot_cosmetic_ck")!;
    const sqlText = (check: { value: { queryChunks: unknown[] } }) =>
      check.value.queryChunks.map((chunk) => (chunk as { value?: string[] }).value?.join("") ?? "").join("");
    for (const item of OWNABLE_COSMETICS) {
      expect(sqlText(entitlementCheck)).toContain(`'${item.id}'`);
      expect(sqlText(selectionCheck)).toContain(`('${item.slot}', '${item.id}')`);
    }
    const gifts = getTableConfig(cosmeticWelcomeGifts);
    expect(gifts.name).toBe("cosmetic_welcome_gifts");
    expect(gifts.columns.map((column) => column.name)).toEqual(["player_id", "cosmetic_id", "equipped", "edition", "granted_at"]);
    expect(gifts.columns.find((column) => column.name === "player_id")?.primary).toBe(true);
    expect(gifts.foreignKeys).toHaveLength(1);
    expect(gifts.checks.map((check) => check.name).sort()).toEqual([
      "cosmetic_welcome_gifts_cosmetic_ck",
      "cosmetic_welcome_gifts_edition_ck",
    ]);
    expect(gifts.indexes.map((index) => index.config.name)).toEqual(["cosmetic_welcome_gifts_time_idx"]);
  });
});

describe("Halloween seasonal cosmetics (release halloween-20261012)", () => {
  const halloween = SEASONAL_THEMES.find((theme) => theme.id === "halloween")!;
  const before = new Date("2026-10-11T21:59:59.999Z"); // 23:59:59.999 in Paris
  const opening = new Date("2026-10-11T22:00:00Z"); // 12 October 00:00 in Paris
  const lastMinute = new Date("2026-11-02T22:59:59Z"); // 2 November 23:59:59 in Paris
  const closing = new Date("2026-11-02T23:00:00Z"); // 3 November 00:00 in Paris

  it("sells the pumpkin trail and witch spell for coins during Halloween only", () => {
    expect(halloween).toEqual({
      id: "halloween",
      availableFrom: "2026-10-12T00:00:00+02:00",
      availableUntil: "2026-11-03T00:00:00+01:00",
    });
    const seasonal = coinItemsOfSeason("halloween");
    expect(seasonal.map(({ id, slot, coinPrice, name, nameEn }) => ({ id, slot, coinPrice, name, nameEn }))).toEqual([
      { id: "pumpkin_trail", slot: "HUB_TRAIL", coinPrice: 450, name: "Traînée Citrouille", nameEn: "Pumpkin Trail" },
      { id: "witch_spell_victory", slot: "VICTORY_EFFECT", coinPrice: 900, name: "Victoire Sortilège", nameEn: "Witch Spell Victory" },
    ]);
    for (const item of seasonal) {
      expect(item.season).toBe(halloween);
      expect(item.description).toMatch(/À acheter en jeu avec tes pièces\.$/);
      expect(isCoinCosmeticOnSale(item, before)).toBe(false);
      expect(isCoinCosmeticOnSale(item, opening)).toBe(true);
      expect(isCoinCosmeticOnSale(item, lastMinute)).toBe(true);
      expect(isCoinCosmeticOnSale(item, closing)).toBe(false);
    }
    expect(cosmeticById("witch_spell_victory")?.description).toContain("rire de sorcière");
  });

  it("lists seasonal coin items only inside their window and keeps permanent ones", () => {
    const permanent = COIN_COSMETICS.filter((item) => !("season" in item)).map((item) => item.id);
    const halloweenOrPermanent = COIN_COSMETICS
      .filter((item) => !("season" in item) || item.season.id === "halloween").map((item) => item.id);
    expect(coinCosmeticsOnSale(opening).map((item) => item.id)).toEqual(halloweenOrPermanent);
    expect(coinCosmeticsOnSale(closing).map((item) => item.id)).toEqual(permanent);
    expect(coinCosmeticsOnSale(before).map((item) => item.id)).toEqual(permanent);
    // Owners keep them: the items stay ownable and resolvable for the inventory.
    for (const id of ["pumpkin_trail", "witch_spell_victory"]) expect(cosmeticById(id)).toBeDefined();
  });

  it("filters the public catalog API by season", () => {
    expect(publicCosmeticCatalog(opening).coinItems.map((item) => item.id)).toContain("pumpkin_trail");
    expect(publicCosmeticCatalog(closing).coinItems.map((item) => item.id)).not.toContain("pumpkin_trail");
    expect(publicCosmeticCatalog(closing).coinItems.map((item) => item.id)).not.toContain("witch_spell_victory");
    expect(publicCosmeticCatalog(closing).coinItems.map((item) => item.id))
      .toEqual(COIN_COSMETICS.filter((item) => !("season" in item)).map((item) => item.id));
  });

  it("rewards the Will-o'-the-Wisps trail for the 13 lobby pumpkins and never sells it", () => {
    const wisps = REWARD_COSMETICS.find((item) => item.id === "will_o_wisp_trail")!;
    expect(wisps).toMatchObject({ slot: "HUB_TRAIL", acquisition: "reward", rewardOnly: true, name: "Feux follets", nameEn: "Will-o'-the-Wisps" });
    expect(wisps.description).toContain("13 citrouilles");
    expect(wisps.platformSupport.java.implementation).toContain("SOUL");
    expect(isRewardOnlyCosmetic("will_o_wisp_trail")).toBe(true);
    expect(isFreeCosmetic("will_o_wisp_trail")).toBe(false);
    expect(grantedByAnyProduct("will_o_wisp_trail")).toBe(false);
    expect(COIN_COSMETICS.some((item) => item.id === "will_o_wisp_trail" as string)).toBe(false);
    expect(COSMETIC_CATALOG_RESPONSE.items.some((item) => item.id === "will_o_wisp_trail" as string)).toBe(false);
  });
});

describe("Halloween theme migration 0027", () => {
  const read = (path: string) => readFile(new URL(path, import.meta.url), "utf8");
  const migrationFile = "../drizzle/0027_halloween_theme.sql";

  it("widens the three cosmetic constraints for every ownable cosmetic", async () => {
    const migration = await read(migrationFile);
    expect(migration).toContain('DROP CONSTRAINT IF EXISTS "cosmetic_entitlements_id_ck"');
    expect(migration).toContain('DROP CONSTRAINT IF EXISTS "cosmetic_selections_slot_cosmetic_ck"');
    expect(migration).toContain("cosmetic_first_activations_cosmetic_id_check");
    expect(migration).toContain("to_regclass('public.cosmetic_first_activations') IS NOT NULL");
    for (const item of OWNABLE_COSMETICS) {
      if (ADDED_BY_0028.has(item.id)) continue;
      expect(migration.match(new RegExp(`'${item.id}'`, "g"))!.length).toBeGreaterThanOrEqual(3);
      expect(migration).toContain(`('${item.slot}', '${item.id}')`);
    }
    expect(migration).toContain("('HUB_TRAIL', 'pumpkin_trail')");
    expect(migration).toContain("('HUB_TRAIL', 'will_o_wisp_trail')");
    expect(migration).toContain("('VICTORY_EFFECT', 'witch_spell_victory')");
  });

  it("creates the seasonal collectible table idempotently and additively", async () => {
    const migration = await read(migrationFile);
    expect(migration).toContain('CREATE TABLE IF NOT EXISTS "seasonal_collectibles"');
    expect(migration).toContain('"player_id" uuid NOT NULL REFERENCES "playerdata"("id") ON DELETE CASCADE');
    expect(migration).toContain('"theme_id" varchar(32) NOT NULL');
    expect(migration).toContain('"collectible_id" varchar(64) NOT NULL');
    expect(migration).toContain('"found_at" timestamptz DEFAULT now() NOT NULL');
    expect(migration).toContain('PRIMARY KEY ("player_id", "theme_id", "collectible_id")');
    expect(migration).toContain('CHECK (length(btrim("theme_id")) > 0)');
    expect(migration).toContain('CHECK (length(btrim("collectible_id")) > 0)');
    expect(migration).toContain('ON "seasonal_collectibles" ("theme_id", "found_at")');
    expect(migration).toContain("REVOKE ALL ON public.seasonal_collectibles FROM PUBLIC");
    expect(migration).toContain("REVOKE ALL ON public.seasonal_collectibles FROM cookiebuild_metrics");
    expect(migration).not.toMatch(/CREATE TABLE (?!IF NOT EXISTS)/);
    expect(migration).not.toMatch(/CREATE INDEX (?!IF NOT EXISTS)/);
    expect(migration).not.toMatch(/DROP (TABLE|VIEW|INDEX|COLUMN)/i);
    // Same privilege model as cosmetic_welcome_gifts (0026): owned by the
    // migration role, which the game server shares; no table grant at all.
    expect(migration).not.toMatch(/GRANT\s+[^;]*\s+ON\s+(TABLE\s+)?(public\.)?"?seasonal_collectibles"?\s/i);
    expect(migration.split("--> statement-breakpoint").length).toBeGreaterThan(10);
  });

  it("exposes only a security-barriered aggregate view to the metrics role", async () => {
    const migration = await read(migrationFile);
    expect(migration.match(/CREATE OR REPLACE VIEW metrics\./g)).toHaveLength(1);
    expect(migration).toContain("CREATE OR REPLACE VIEW metrics.seasonal_collectibles_daily WITH (security_barrier = true)");
    // The game stores the hunt edition in theme_id, so each year starts fresh.
    expect(migration).toContain("VALUES ('halloween-2026'::text, 13)");
    expect(migration).toContain("GRANT SELECT ON metrics.seasonal_collectibles_daily TO cookiebuild_metrics");
    expect(migration).not.toMatch(/GRANT\s+SELECT\s+ON\s+public\./i);
    const view = migration.slice(migration.indexOf("CREATE OR REPLACE VIEW"), migration.indexOf("GROUP BY 1, 2;"));
    const projection = view.slice(view.lastIndexOf("SELECT date_trunc"), view.lastIndexOf("FROM ranked"));
    expect(projection).not.toMatch(/(^|[\s,])ranked\.player_id\s*(,|AS|$)/m);
    expect(projection).toContain("count(DISTINCT ranked.player_id)::bigint AS players");
  });

  it("is registered in the drizzle journal right after 0026", async () => {
    const journal = JSON.parse(await read("../drizzle/meta/_journal.json")) as {
      entries: Array<{ idx: number; tag: string; when: number; breakpoints: boolean }>;
    };
    const start = journal.entries.findIndex((entry) => entry.tag === "0026_shop_activation_cosmetics");
    const [previous, current] = journal.entries.slice(start, start + 2);
    expect(previous).toMatchObject({ idx: 26, tag: "0026_shop_activation_cosmetics" });
    expect(current).toMatchObject({ idx: 27, version: "7", tag: "0027_halloween_theme", breakpoints: true });
    expect(current!.when).toBe(previous!.when + 1);
  });

  it("declares the same constraints and collectible table in the drizzle schema", () => {
    const entitlementCheck = getTableConfig(cosmeticEntitlements).checks
      .find((check) => check.name === "cosmetic_entitlements_id_ck")!;
    const selectionCheck = getTableConfig(cosmeticSelections).checks
      .find((check) => check.name === "cosmetic_selections_slot_cosmetic_ck")!;
    const sqlText = (check: { value: { queryChunks: unknown[] } }) =>
      check.value.queryChunks.map((chunk) => (chunk as { value?: string[] }).value?.join("") ?? "").join("");
    for (const id of ADDED_BY_0027) {
      const item = cosmeticById(id)!;
      expect(sqlText(entitlementCheck)).toContain(`'${item.id}'`);
      expect(sqlText(selectionCheck)).toContain(`('${item.slot}', '${item.id}')`);
    }
    const collectibles = getTableConfig(seasonalCollectibles);
    expect(collectibles.name).toBe("seasonal_collectibles");
    expect(collectibles.columns.map((column) => column.name)).toEqual(["player_id", "theme_id", "collectible_id", "found_at"]);
    expect(collectibles.primaryKeys[0]!.columns.map((column) => column.name)).toEqual(["player_id", "theme_id", "collectible_id"]);
    expect(collectibles.foreignKeys).toHaveLength(1);
    expect(collectibles.checks.map((check) => check.name).sort()).toEqual([
      "seasonal_collectibles_collectible_id_ck",
      "seasonal_collectibles_theme_id_ck",
    ]);
    expect(collectibles.indexes.map((index) => index.config.name)).toEqual(["seasonal_collectibles_theme_found_idx"]);
  });
});

describe("Christmas seasonal cosmetics (release christmas-20261107)", () => {
  const christmas = SEASONAL_THEMES.find((theme) => theme.id === "christmas")!;
  const before = new Date("2026-11-30T22:59:59.999Z"); // 30 November 23:59:59.999 in Paris
  const opening = new Date("2026-11-30T23:00:00Z"); // 1 December 00:00 in Paris
  const lastMinute = new Date("2027-01-04T22:59:59Z"); // 4 January 23:59:59 in Paris
  const closing = new Date("2027-01-04T23:00:00Z"); // 5 January 00:00 in Paris

  it("sells the snowflake trail and snowstorm victory for coins during Christmas only", () => {
    expect(christmas).toEqual({
      id: "christmas",
      availableFrom: "2026-12-01T00:00:00+01:00",
      availableUntil: "2027-01-05T00:00:00+01:00",
    });
    const seasonal = coinItemsOfSeason("christmas");
    expect(seasonal.map(({ id, slot, coinPrice, name, nameEn }) => ({ id, slot, coinPrice, name, nameEn }))).toEqual([
      { id: "snowflake_trail", slot: "HUB_TRAIL", coinPrice: 450, name: "Traînée Flocons", nameEn: "Snowflake Trail" },
      { id: "snowstorm_victory", slot: "VICTORY_EFFECT", coinPrice: 900, name: "Victoire Tempête de neige", nameEn: "Snowstorm Victory" },
    ]);
    for (const item of seasonal) {
      expect(item.season).toBe(christmas);
      expect(item.description).toMatch(/À acheter en jeu avec tes pièces\.$/);
      expect(item.platformSupport.java.implementation).toContain("SNOWFLAKE");
      expect(isCoinCosmeticOnSale(item, before)).toBe(false);
      expect(isCoinCosmeticOnSale(item, opening)).toBe(true);
      expect(isCoinCosmeticOnSale(item, lastMinute)).toBe(true);
      expect(isCoinCosmeticOnSale(item, closing)).toBe(false);
    }
  });

  it("never sells Halloween and Christmas items at the same time", () => {
    const onSale = (now: Date) => coinCosmeticsOnSale(now).map((item) => item.id);
    expect(onSale(opening)).toContain("snowflake_trail");
    expect(onSale(opening)).not.toContain("pumpkin_trail");
    expect(onSale(new Date("2026-11-07T12:00:00Z"))).toEqual(
      COIN_COSMETICS.filter((item) => !("season" in item)).map((item) => item.id),
    );
    expect(onSale(closing)).not.toContain("snowstorm_victory");
    for (const id of ["snowflake_trail", "snowstorm_victory"]) expect(cosmeticById(id)).toBeDefined();
  });

  it("filters the public catalog API by season", () => {
    const ids = (now: Date) => publicCosmeticCatalog(now).coinItems.map((item) => item.id);
    expect(ids(opening)).toEqual(expect.arrayContaining(["snowflake_trail", "snowstorm_victory"]));
    expect(ids(before)).not.toContain("snowflake_trail");
    expect(ids(closing)).not.toContain("snowstorm_victory");
  });

  it("rewards the Candy Cane trail for the 13 lobby presents and never sells it", () => {
    const candy = REWARD_COSMETICS.find((item) => item.id === "candy_cane_trail")!;
    expect(candy).toMatchObject({ slot: "HUB_TRAIL", acquisition: "reward", rewardOnly: true, name: "Sucre d'orge", nameEn: "Candy Cane Trail" });
    expect(candy.description).toContain("13 cadeaux");
    expect(candy.description).toContain("Jamais vendue");
    expect(isRewardOnlyCosmetic("candy_cane_trail")).toBe(true);
    expect(isFreeCosmetic("candy_cane_trail")).toBe(false);
    expect(grantedByAnyProduct("candy_cane_trail")).toBe(false);
    expect(COIN_COSMETICS.some((item) => item.id === "candy_cane_trail" as string)).toBe(false);
    expect(COSMETIC_CATALOG_RESPONSE.items.some((item) => item.id === "candy_cane_trail" as string)).toBe(false);
  });
});

describe("Christmas theme migration 0028", () => {
  const read = (path: string) => readFile(new URL(path, import.meta.url), "utf8");
  const migrationFile = "../drizzle/0028_christmas_theme.sql";

  it("widens the three cosmetic constraints for every ownable cosmetic, earlier ones included", async () => {
    const migration = await read(migrationFile);
    expect(migration).toContain('DROP CONSTRAINT IF EXISTS "cosmetic_entitlements_id_ck"');
    expect(migration).toContain('DROP CONSTRAINT IF EXISTS "cosmetic_selections_slot_cosmetic_ck"');
    expect(migration).toContain("cosmetic_first_activations_cosmetic_id_check");
    expect(migration).toContain("to_regclass('public.cosmetic_first_activations') IS NOT NULL");
    for (const item of OWNABLE_COSMETICS) {
      expect(migration.match(new RegExp(`'${item.id}'`, "g"))!.length).toBeGreaterThanOrEqual(3);
      expect(migration).toContain(`('${item.slot}', '${item.id}')`);
    }
    // Nothing from the previous constraint (0027) is dropped.
    const previous = await read("../drizzle/0027_halloween_theme.sql");
    for (const id of new Set(previous.match(/'[a-z_]+_(?:trail|victory|badge|burst|cheer|frame|flight|flair)'/g))) {
      expect(migration.match(new RegExp(id, "g"))!.length).toBeGreaterThanOrEqual(3);
    }
    expect(migration).toContain("('HUB_TRAIL', 'snowflake_trail')");
    expect(migration).toContain("('HUB_TRAIL', 'candy_cane_trail')");
    expect(migration).toContain("('VICTORY_EFFECT', 'snowstorm_victory')");
  });

  it("is additive and idempotent, with no new table and no table grant", async () => {
    const migration = await read(migrationFile);
    expect(migration).not.toMatch(/CREATE TABLE/i);
    expect(migration).not.toMatch(/CREATE INDEX (?!IF NOT EXISTS)/);
    expect(migration).not.toMatch(/DROP (TABLE|VIEW|INDEX|COLUMN|SCHEMA)/i);
    expect(migration).toContain("CREATE SCHEMA IF NOT EXISTS metrics");
    expect(migration).not.toMatch(/GRANT\s+[^;]*\s+ON\s+(TABLE\s+)?(public\.)?"?seasonal_collectibles"?\s/i);
    expect(migration).toContain("REVOKE ALL ON public.seasonal_collectibles FROM cookiebuild_metrics");
    expect(migration.split("--> statement-breakpoint").length).toBeGreaterThanOrEqual(8);
  });

  it("recreates the hunt view with the Halloween, Christmas and advent goals", async () => {
    const migration = await read(migrationFile);
    expect(migration.match(/CREATE OR REPLACE VIEW metrics\./g)).toHaveLength(1);
    expect(migration).toContain("CREATE OR REPLACE VIEW metrics.seasonal_collectibles_daily WITH (security_barrier = true)");
    expect(migration).toContain("VALUES ('halloween-2026'::text, 13),");
    expect(migration).toContain("('christmas-2026'::text, 13),");
    expect(migration).toContain("('christmas-2026-advent'::text, 24)");
    expect(migration).toContain("GRANT SELECT ON metrics.seasonal_collectibles_daily TO cookiebuild_metrics");
    expect(migration).not.toMatch(/GRANT\s+SELECT\s+ON\s+public\./i);
    // Same projection as 0027, so CREATE OR REPLACE keeps owner, grants and dependants.
    const projection = (sql: string) => {
      const view = sql.slice(sql.indexOf("CREATE OR REPLACE VIEW"), sql.indexOf("GROUP BY 1, 2;"));
      return view.slice(view.lastIndexOf("SELECT date_trunc"));
    };
    expect(projection(migration)).toBe(projection(await read("../drizzle/0027_halloween_theme.sql")));
    expect(projection(migration)).not.toMatch(/(^|[\s,])ranked\.player_id\s*(,|AS|$)/m);
  });

  it("is registered in the drizzle journal right after 0027", async () => {
    const journal = JSON.parse(await read("../drizzle/meta/_journal.json")) as {
      entries: Array<{ idx: number; tag: string; when: number; breakpoints: boolean }>;
    };
    const start = journal.entries.findIndex((entry) => entry.tag === "0027_halloween_theme");
    const [previous, current] = journal.entries.slice(start, start + 2);
    expect(previous).toMatchObject({ idx: 27, tag: "0027_halloween_theme" });
    expect(current).toMatchObject({ idx: 28, version: "7", tag: "0028_christmas_theme", breakpoints: true });
    expect(current!.when).toBe(previous!.when + 1);
    expect(journal.entries[start + 2]).toMatchObject({ idx: 29, tag: "0029_rally_delivery" });
  });

  it("declares the widened constraints in the drizzle schema", () => {
    const entitlementCheck = getTableConfig(cosmeticEntitlements).checks
      .find((check) => check.name === "cosmetic_entitlements_id_ck")!;
    const selectionCheck = getTableConfig(cosmeticSelections).checks
      .find((check) => check.name === "cosmetic_selections_slot_cosmetic_ck")!;
    const sqlText = (check: { value: { queryChunks: unknown[] } }) =>
      check.value.queryChunks.map((chunk) => (chunk as { value?: string[] }).value?.join("") ?? "").join("");
    for (const id of ADDED_BY_0028) {
      const item = cosmeticById(id)!;
      expect(sqlText(entitlementCheck)).toContain(`'${item.id}'`);
      expect(sqlText(selectionCheck)).toContain(`('${item.slot}', '${item.id}')`);
    }
  });
});
