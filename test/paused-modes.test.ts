import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { activePlayModes, isPausedGame, pausedModes, playModes } from "../shared/play-modes";
import { closestQueue } from "../server/utils/joinable-queue";
import { pausedModeCopy } from "../utils/paused-mode-copy";
import { SITE_COPY } from "../utils/site-copy";
import { SITE_LOCALES } from "../utils/site-locales";

const source = (path: string) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

describe("paused modes", () => {
  it("keeps seven playable modes and recognises display names", () => {
    expect(pausedModes).toEqual(["nomadwars", "fatking"]);
    expect(activePlayModes).toEqual(["buildbattles", "skyblock", "microbattles", "pitchout", "skywars", "turfwars", "bedwars"]);
    expect(isPausedGame("Fat King")).toBe(true);
    expect(isPausedGame("nomadWars")).toBe(true);
    for (const name of ["Build Battle", "Turf Wars", "BedWars", "unknown", undefined]) expect(isPausedGame(name)).toBe(false);
    expect(Object.keys(playModes)).toHaveLength(9);
  });
  it("never advertises a paused queue", () => {
    const now = Date.parse("2026-12-20T12:00:00Z");
    const game = { state: "OPEN", admissions_open: true, queued_players: 1, players: 1, minimum_players: 2, capacity: 8 };
    const rows = (name: string) => [{ observedAt: new Date(now - 1_000), games: [{ ...game, name }] }];
    expect(closestQueue(rows("NomadWars"), now)).toBeNull();
    expect(closestQueue(rows("Pitchout"), now)?.mode).toBe("pitchout");
  });
  it("explains the pause in every language and drops the modes from the catalogue description", () => {
    for (const { code } of SITE_LOCALES) {
      expect(Object.keys(pausedModeCopy[code])).toEqual(Object.keys(pausedModeCopy.en));
      if (code !== "en") expect(pausedModeCopy[code].status).not.toBe(pausedModeCopy.en.status);
      expect(SITE_COPY[code].catalog.seoDescription).not.toMatch(/Fat King|Nomad Wars/);
    }
  });
  it("filters the app catalogue and the invitation picker", async () => {
    expect(await source("server/api/mobile/v1/bootstrap.get.ts")).toContain("!isPausedMode(game.id)");
    expect(await source("pages/invite.vue")).toContain('v-for="key in activePlayModes"');
  });
});
