import { sql } from "drizzle-orm";

interface McStatusResponse {
  online?: boolean;
  host?: string;
  port?: number;
  players?: { online?: number; max?: number };
  version?: { name_clean?: string; name?: string };
  motd?: { clean?: string };
}

export interface EditionServerStatus {
  online: boolean;
  reachable: boolean;
  players: number;
  maximumPlayers: number;
  version: string | null;
  motd: string | null;
}

async function statusFor(
  edition: "java" | "bedrock",
  address: string,
): Promise<EditionServerStatus> {
  try {
    const status = await $fetch<McStatusResponse>(
      `https://api.mcstatus.io/v2/status/${edition}/${address}`,
      { timeout: 3_000, retry: 0 },
    );
    if (typeof status?.online !== "boolean") throw new Error("Missing edition status");
    const players = status.online ? status.players?.online : 0;
    if (typeof players !== "number" || !Number.isSafeInteger(players) || players < 0) {
      throw new Error("Missing online player count");
    }
    return {
      online: status.online,
      reachable: true,
      players,
      maximumPlayers: Math.max(0, Number(status.players?.max ?? 0)),
      version: status.version?.name_clean ?? status.version?.name ?? null,
      motd: status.motd?.clean ?? null,
    };
  } catch {
    return {
      online: false,
      reachable: false,
      players: 0,
      maximumPlayers: 0,
      version: null,
      motd: null,
    };
  }
}

export interface ModePlayingCount {
  id: string;
  playing: number;
}

/** Snapshots older than this are ignored so stale counts are never shown as live. */
const MODE_SNAPSHOT_MAX_AGE_SECONDS = 90;

/**
 * Aggregates live players per mode from the game servers' runtime snapshots
 * (published every few seconds over the admin bridge). Mode IDs follow the
 * gameplay normalization: lowercase game name without punctuation.
 */
export function aggregateModeCounts(snapshots: ReadonlyArray<{ games: unknown }>): ModePlayingCount[] {
  const totals = new Map<string, number>();
  for (const snapshot of snapshots) {
    if (!Array.isArray(snapshot.games)) continue;
    for (const game of snapshot.games) {
      if (!game || typeof game !== "object") continue;
      const { name, players: roster, playing_players, state } = game as Record<string, unknown>;
      // A legacy OPEN roster is a queue. Only fall back to roster for old
      // snapshots lacking explicit playing counts and a waiting state.
      const players = playing_players ?? (state === "OPEN" ? 0 : roster);
      if (typeof name !== "string") continue;
      const id = name.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (!/^[a-z0-9]{1,32}$/.test(id)) continue;
      const count = typeof players === "number" && Number.isFinite(players) ? Math.max(0, Math.floor(players)) : 0;
      totals.set(id, (totals.get(id) ?? 0) + count);
    }
  }
  return [...totals.entries()]
    .map(([id, playing]) => ({ id, playing }))
    .sort((a, b) => b.playing - a.playing || a.id.localeCompare(b.id));
}

interface ModeSnapshot {
  modes: ModePlayingCount[];
  updatedAt: string;
}

async function readModeSnapshot(): Promise<ModeSnapshot | undefined> {
  try {
    const { default: db } = await import("../../db/client");
    const rows = await db.transaction(async (tx) => {
      await tx.execute(sql`SET LOCAL statement_timeout = '900ms'`);
      return tx.execute<{ games: unknown; observed_ms: number }>(sql`
        SELECT payload -> 'games' AS games,
               floor(extract(epoch from least(updated_at, observed_at)) * 1000)::float8 AS observed_ms
          FROM admin_runtime_snapshots
         WHERE updated_at > now() - make_interval(secs => ${MODE_SNAPSHOT_MAX_AGE_SECONDS})
           AND observed_at > now() - make_interval(secs => ${MODE_SNAPSHOT_MAX_AGE_SECONDS})
           AND updated_at <= now() AND observed_at <= now()
      `);
    }, { accessMode: "read only" });
    if (!rows.length) return undefined;
    const oldest = Math.min(...rows.map((row) => row.observed_ms));
    return { modes: aggregateModeCounts([...rows]), updatedAt: new Date(oldest).toISOString() };
  } catch {
    return undefined;
  }
}

// Also bound the wait for a database connection. A slow pool must not
// accumulate a new pending query on every refresh of the public counter.
let pendingModes: Promise<ModeSnapshot | undefined> | undefined;
async function liveModeCounts() {
  if (pendingModes) return undefined;
  pendingModes = readModeSnapshot().finally(() => { pendingModes = undefined; });
  let deadline: ReturnType<typeof setTimeout> | undefined;
  const unavailable = new Promise<undefined>((resolve) => {
    deadline = setTimeout(() => resolve(undefined), 1_200);
  });
  try {
    return await Promise.race([pendingModes, unavailable]);
  } finally {
    clearTimeout(deadline);
  }
}

export async function fetchMobileServerStatus() {
  const [java, bedrock, modes] = await Promise.all([
    statusFor("java", "play.cookie-build.com"),
    statusFor("bedrock", "play.cookie-build.com:19132"),
    liveModeCounts(),
  ]);
  return {
    checkedAt: new Date().toISOString(),
    online: java.online || bedrock.online,
    java,
    bedrock,
    ...modes,
  };
}

// Recheck on every request. The game snapshot can expire before the
// cached network check. Never mutate the shared value when omitting it.
export function withFreshModes(sample: Awaited<ReturnType<typeof fetchMobileServerStatus>>, now: number) {
  const { modes, updatedAt, ...network } = sample;
  if (!modes || !updatedAt) return network;
  const observed = Date.parse(updatedAt);
  if (observed <= Date.parse(network.checkedAt) && observed <= now && now - observed < MODE_SNAPSHOT_MAX_AGE_SECONDS * 1000) {
    return { ...network, modes, updatedAt };
  }
  return network;
}
