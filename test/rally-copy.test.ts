import type { MulticastMessage } from "firebase-admin/messaging";
import { describe, expect, it } from "vitest";
import { parsePlayerRallyPayload, PLAYER_RALLY_GAMEMODES } from "../server/utils/mobile-notification";
import { localizedRallyMessages } from "../server/utils/rally-copy";

const locales = ["fr-FR", "EN-au", "es_419", "pt-BR", "de", "it_IT", "bg-BG", "hi-IN"];
const prefixes = ["On cherche", "Players needed", "Se buscan", "Quem quer", "Mitspieler", "Si cercano", "Търсят", "खिलाड़ी"];

function sample(source: string, gamemode: string, neededCount = 1): MulticastMessage {
  const payload = parsePlayerRallyPayload({
    rallyId: "0772c75e-d8a7-4e9d-98a1-f1744dde448e",
    schemaVersion: 1,
    source,
    edition: "crossplay",
    gamemode,
    queuedCount: source === "login" ? 0 : 2,
    neededCount,
    actorDisplayName: source === "login" || source === "player" ? "Cookie_Player" : null,
  });
  return {
    tokens: locales.map((_, i) => "token-" + i),
    notification: { title: payload.title, body: payload.body },
    data: { ...payload.data, notificationKind: "player_rally", deepLink: payload.deepLink! },
    apns: { headers: { "apns-expiration": "1234567" } },
    android: { ttl: 21234, collapseKey: "player-rally-" + gamemode },
  };
}

describe("rally push copy by device language", () => {
  for (const [mode, label] of Object.entries(PLAYER_RALLY_GAMEMODES)) {
    if (mode === "network") continue;
    it.each(["admin", "automatic", "player"])("keeps the original order, metadata and source for " + label + " / %s", (source) => {
      const original = sample(source, mode);
      const frozen = JSON.stringify(original);
      const sent = localizedRallyMessages(original, locales)!;
      expect(sent).toHaveLength(locales.length);
      expect(JSON.stringify(original)).toBe(frozen);
      const titles = new Set<string>();
      sent.forEach((item, index) => {
        expect(item.token).toBe(original.tokens[index]);
        expect(item).not.toHaveProperty("tokens");
        expect(item).not.toHaveProperty("locale");
        expect(item.apns).toEqual(original.apns);
        expect(item.android).toEqual(original.android);
        expect(item.data).toEqual(original.data);
        expect(item.notification?.title).toContain(label);
        expect(item.notification?.title).toContain(prefixes[index]!);
        expect(item.notification?.body).toContain("2");
        expect(item.notification?.body).toContain("1");
        expect(item.notification?.body?.includes("Cookie_Player")).toBe(source === "player");
        expect((item.notification!.title! + item.notification!.body!)).not.toMatch(/[{}]|undefined|null/);
        titles.add(item.notification!.title!);
      });
      expect(titles.size).toEqual(8);
    });
  }

  it("distinguishes one missing player from several in translated calls", () => {
    const one = localizedRallyMessages(sample("automatic", "bedwars", 1), locales)!;
    const many = localizedRallyMessages(sample("automatic", "bedwars", 3), locales)!;
    for (const [locale, singular, plural] of [
      ["es_419", "Falta 1", "Faltan 3"],
      ["it_IT", "Ne serve ancora 1", "Ne servono ancora 3"],
      ["bg-BG", "Трябва още 1", "Трябват още 3"],
    ] as const) {
      expect(one[locales.indexOf(locale)]?.notification?.body).toContain(singular);
      expect(many[locales.indexOf(locale)]?.notification?.body).toContain(plural);
    }
  });

  it("uses the online or imminent-start text without a missing-player count", () => {
    const logins = localizedRallyMessages(sample("login", "network", 0), locales)!;
    const starting = localizedRallyMessages(sample("automatic", "pitchout", 0), locales)!;
    for (const msg of logins) {
      expect(msg.notification?.title).toContain("Cookie_Player");
      expect(msg.notification?.body).toContain("Cookie_Player");
      expect(msg.notification?.body).not.toMatch(/[{}]|undefined|null|[0-9]/);
    }
    for (const msg of starting) {
      expect(msg.notification?.title).toContain("Pitchout");
      expect(msg.notification?.body).toContain("2");
      expect(msg.notification?.body).not.toMatch(/[{}]|undefined|null|Cookie_Player|0/);
    }
  });

  it("uses English for absent or unsupported tags, and never changes other notifications", () => {
    const msg = sample("player", "skywars");
    const unknown = [null, "", "EN", "ja-JP", "xx", "__proto__", "espanol", "toString"];
    expect(localizedRallyMessages(msg, unknown)).toBeNull();
    const mixed = localizedRallyMessages(msg, ["fr", ...unknown.slice(1)])!;
    for (const target of mixed.slice(1)) expect(target.notification).toEqual(msg.notification);
    expect(() => localizedRallyMessages(msg, ["fr"])).toThrow("Missing rally device locale");
    expect(() => localizedRallyMessages({ ...msg, fids: ["extra"] }, locales)).toThrow("one token per device");
    expect(localizedRallyMessages({ ...msg, data: { notificationKind: "event" } }, locales)).toBeNull();
  });
});
