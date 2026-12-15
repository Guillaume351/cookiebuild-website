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
export function playMode(value: unknown): PlayMode | null {
  if (typeof value !== "string" || value.length > 32) return null;
  const id = value.toLowerCase().replace(/[-_ ]/g, "");
  if (id === "buildbattle") return "buildbattles";
  return Object.hasOwn(playModes, id) ? id as PlayMode : null;
}

export type WaitingRoom = { mode: PlayMode; waiting: number; minimum: number; capacity: number; observedAt: string };
export const QUEUE_MAX_AGE_MS = 15_000;
