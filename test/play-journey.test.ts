import { describe, expect, it, vi } from "vitest";
import { readFile } from "node:fs/promises";
import { cookieSessions, inviteLink, selectedSession, sessionCalendar, sessionTime } from "../utils/invitation";
import { localizedGameLandingBySlug } from "../utils/game-landings-localized";
import { fatKingPreviewCopy } from "../utils/fat-king-preview";
import { nomadPreviewCopy } from "../utils/nomad-preview";
import { PLAY_COPY } from "../utils/play-copy";
import { SITE_LOCALES, localizedSitePath, switchSiteLocalePath } from "../utils/site-locales";
import { playMode, playModes } from "../shared/play-modes";
import { closestQueue } from "../server/utils/joinable-queue";
import { aggregateModeCounts } from "../server/services/mobile-status";
import { dispatchSiteAnalytics, trafficSourceGroup } from "../utils/site-analytics";
import { rallyDeliveryCounts, remainingRallyMs } from "../server/utils/rally-delivery";

const start = "2026-12-19T20:00:00.000Z";
const end = "2026-12-19T21:00:00.000Z";
const session = { startsAt: start, endsAt: end };
const event = { ...session, slug: "soiree-cookie-2026-12-19", id: "unused", title: "title", description: "description", gameType: "all", imageUrl: null };

describe("public invitation", () => {
  it("only offers published, valid, not-yet-ended sessions, never arbitrary dates from guest URLs", () => {
    const dates = cookieSessions([
      { ...event, slug: "other-event" }, event, { ...event, endsAt: null },
      { ...event, startsAt: "invalid" }, { ...event, endsAt: "2026-12-19T19:00:00Z" },
    ], Date.parse(start));
    expect(dates).toEqual([session]);
    expect(cookieSessions([event], Date.parse(end))).toEqual([]);
    expect(selectedSession(dates, undefined)).toEqual(session);
    expect(selectedSession(dates, "2026-12-19T21:00+01:00")).toEqual(session);
    expect(selectedSession(dates, "2026-12-19T20:00:00.000000Z")).toEqual(session);
    for (const invalid of ["2026-12-19T20:00", "2026-12-18T20:00Z", "hidden-code", [start], null]) {
      expect(selectedSession(dates, invalid)).toBeNull();
    }
  });
  it("keeps local time across winter and summer, exports UTC calendar data without recipients or reminders", () => {
    expect(sessionTime(session, "fr-FR", "Europe/Paris")).toMatch(/21:00|21 h 00/);
    const summer = { startsAt: "2026-06-03T19:00:00Z", endsAt: "2026-06-03T20:00:00Z" };
    expect(sessionTime(summer, "fr-FR", "Europe/Paris")).toMatch(/21:00|21 h 00/);
    expect(sessionTime(summer, "fr-FR", "America/Montreal")).toMatch(/15:00|15 h 00/);
    const ics = sessionCalendar(session, "buildbattles", "pt-BR", start);
    expect(ics).toContain("DTSTART:20261219T200000Z\r\nDTEND:20261219T210000Z");
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).not.toMatch(/ATTENDEE|VALARM|ORGANIZER|TRIGGER/);
    expect(ics.split("\r\n").every((line) => Buffer.byteLength(line) <= 75)).toBe(true);
    expect(ics.replaceAll("\r\n ", "")).toContain("URL:" + inviteLink("pt-BR", "buildbattles", session));
  });
  it("localizes every game, preserves only the mode and time, and keeps game assets on the site", async () => {
    expect(playMode("Build Battle")).toBe("buildbattles");
    expect(playMode("Nomad-Wars")).toBe("nomadwars");
    expect(playMode("__proto__")).toBeNull();
    expect(playMode("constructor")).toBeNull();
    for (const key of Object.keys(playModes) as (keyof typeof playModes)[]) {
      const file = await readFile(new URL("../public" + playModes[key].icon, import.meta.url));
      expect(file.length).toBeGreaterThan(100);
      for (const locale of SITE_LOCALES) {
        const url = new URL(inviteLink(locale.code, key, session));
        expect(url.pathname).toBe(localizedSitePath("/invite", locale));
        expect(Object.fromEntries(url.searchParams)).toEqual({ game: key, at: start });
        expect(switchSiteLocalePath(url.pathname + url.search, "fr")).toBe("/fr/invite" + url.search);
      }
    }
  });
});

describe("playable choices", () => {
  const now = Date.parse(start);
  const game = { name: "Pitchout", state: "OPEN", admissions_open: true, players: 2, queued_players: 2, minimum_players: 4, capacity: 8, player_names: ["secret"] };
  it("suggests a single real queue from a fresh snapshot without revealing players", () => {
    const closest = closestQueue([{ observedAt: start, games: [game, game, { ...game, name: "Sky Wars", minimum_players: 3 }] }], now);
    expect(closest).toEqual({ mode: "skywars", waiting: 2, minimum: 3, capacity: 8, observedAt: start });
    expect(closestQueue([{ observedAt: start, games: [game] }], now + 15_000)).toBeNull();
    expect(closestQueue([{ observedAt: start, games: [game] }], now - 1)).toBeNull();
    expect(closestQueue([], now)).toBeNull();
    for (const override of [{ name: "skyblock" }, { name: "lobby" }, { state: "RUNNING" }, { players: 8 }, { players: 1 },
      { minimum_players: 2 }, { admissions_open: false }, { queued_players: 0 }, { queued_players: undefined }, { queued_players: 1.5 }]) {
      expect(closestQueue([{ observedAt: start, games: [{ ...game, ...override }] }], now)).toBeNull();
    }
  });
  it("does not count the OPEN roster as active play", () => {
    const result = aggregateModeCounts([{ games: [game, { ...game, state: "RUNNING", playing_players: 1 }] }]);
    expect(result).toEqual([{ id: "pitchout", playing: 1 }]);
  });
  it("keeps all translations in sync on timing, publication, game access and rewards", () => {
    for (const locale of SITE_LOCALES) {
      const copy = PLAY_COPY[locale.code];
      expect(Object.keys(copy)).toEqual(Object.keys(PLAY_COPY.en));
      const game = localizedGameLandingBySlug(locale.code, "build-battle");
      expect(game.heroIntro).toMatch(/3.+20.+3D/);
      expect(game.steps[1]!.description).toMatch(/3.+5.+5.+10.+15/);
      expect(game.steps[2]!.description).toMatch(/1.+5/);
      expect(game.metaDescription.length).toBeLessThanOrEqual(160);
      expect(game.highlightBody).toContain("/bb galerie");
      for (const [status, command] of [[fatKingPreviewCopy[locale.code].status, "/fatking play"],
        [nomadPreviewCopy[locale.code].status, "/nomadwars play"]] as const) {
        expect(status).toContain(command);
        expect(status).toContain("XP");
      }
    }
  });
});

describe("consented journey metrics", () => {
  it("counts only bounded public fields for localized details, without query, code or source host", () => {
    const tag = vi.fn();
    const input = {
      id: "G-TEST123456", consent: "granted" as const, event: "gallery_play" as const,
      path: "/fr/galerie/AbCd1234?player=private", source: trafficSourceGroup("https://bedrockradar.com/s/private"),
      options: { placement: "gallery", device: "mobile", outcome: "success", edition: "private-name", player: "private-player" } as any,
      initialize: () => tag,
    };
    expect(dispatchSiteAnalytics(input)).toBe(true);
    expect(tag).toHaveBeenLastCalledWith("event", "gallery_play", expect.objectContaining({
      page_group: "/builds/detail", site_language: "fr", placement: "gallery", device_group: "mobile", traffic_source_group: "directory",
    }));
    expect(JSON.stringify(tag.mock.calls)).not.toMatch(/private|bedrockradar|AbCd1234/);
    expect(dispatchSiteAnalytics({ ...input, consent: "denied" })).toBe(false);
    expect(dispatchSiteAnalytics({ ...input, path: "/fr/galerie/secret/private" })).toBe(false);
  });
});

describe("rally delivery measurements", () => {
  it("caps a retry at the original deadline and separates accepted pushes from receipts", () => {
    const now = Date.parse(start);
    expect(remainingRallyMs(null, now)).toBe(0);
    expect(remainingRallyMs(start, now)).toBe(0);
    expect(remainingRallyMs(end, now)).toBe(300_000);
    expect(remainingRallyMs(start, now - 2_500)).toBe(2_500);
    const devices = [{ platform: "ios", deviceId: "private" }, { platform: "android", deviceId: "second" }];
    const counts = rallyDeliveryCounts(devices, devices.slice(0, 1), new Set(["private"]), [], false);
    expect(counts).toContainEqual({ metric: "rally_sent", kind: "ios", count: 1 });
    expect(counts).toContainEqual({ metric: "rally_suppressed", kind: "android", count: 1 });
    expect(JSON.stringify(counts)).not.toMatch(/private|second|received|opened/);
    expect(rallyDeliveryCounts([], [], new Set(), [], true)).toEqual([
      { metric: "rally_expired", kind: "all", count: 1 },
      { metric: "rally_empty", kind: "all", count: 1 },
    ]);
  });
});
