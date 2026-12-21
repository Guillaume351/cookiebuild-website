/** Public IDs are stable across app links, snapshots and the localized guides. */
export const playModes = {
  buildbattles: { name: "Build Battle", path: "/build-battle", icon: "/buildbattle-icon.svg" },
  skyblock: { name: "Skyblock", path: "/skyblock", icon: "/skyblock-icon.svg" },
  microbattles: { name: "MicroBattles", path: "/microbattles", icon: "/microbattles-icon.svg" },
  pitchout: { name: "Pitchout", path: "/pitchout", icon: "/pitchout-icon.svg" },
  skywars: { name: "SkyWars", path: "/skywars", icon: "/skywars-icon.svg" },
  turfwars: { name: "TurfWars", path: "/turfwars", icon: "/turfwars-icon.svg" },
  bedwars: { name: "BedWars", path: "/bedwars", icon: "/bedwars-icon.svg" },
  nomadwars: { name: "Nomad Wars", path: "/nomad-wars", icon: "/nomadwars-icon.svg" },
  fatking: { name: "Fat King", path: "/fat-king", icon: "/unique-games-icon.svg" },
} as const;
export type PlayMode = keyof typeof playModes;
/**
 * Modes that cannot be played for now. Their pages stay online with a notice, but no
 * list, invitation or app screen offers them. Empty this array to bring them back, along
 * with `lobby.game-selectors` and `preview` on the Minecraft server.
 */
export const pausedModes: readonly PlayMode[] = ["nomadwars", "fatking"];
export const isPausedMode = (mode: PlayMode) => pausedModes.includes(mode);
export const activePlayModes = (Object.keys(playModes) as PlayMode[]).filter((mode) => !isPausedMode(mode));

export function playMode(value: unknown): PlayMode | null {
  if (typeof value !== "string" || value.length > 32) return null;
  const id = value.toLowerCase().replace(/[-_ ]/g, "");
  if (id === "buildbattle") return "buildbattles";
  return Object.hasOwn(playModes, id) ? id as PlayMode : null;
}

/** Same check for a display name or a loose id ("Fat King", "nomadWars"). */
export function isPausedGame(value: unknown) {
  const mode = playMode(value);
  return mode !== null && isPausedMode(mode);
}

export type WaitingRoom = { mode: PlayMode; waiting: number; minimum: number; capacity: number; observedAt: string };
export const QUEUE_MAX_AGE_MS = 15_000;
