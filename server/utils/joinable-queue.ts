import { isPausedMode, playMode, QUEUE_MAX_AGE_MS, type WaitingRoom } from "../../shared/play-modes";

const positive = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n > 0 && n <= 200;

/** Never combine two arenas, infer waiting from the network count or export identifiers. */
export function closestQueue(rows: ReadonlyArray<{ observedAt: Date | string; games: unknown }>, now = Date.now()) {
  let best: WaitingRoom | null = null;
  for (const row of rows) {
    const timestamp = new Date(row.observedAt).getTime();
    if (!Array.isArray(row.games) || !Number.isFinite(timestamp) || timestamp > now || now - timestamp >= QUEUE_MAX_AGE_MS) continue;
    for (const game of row.games) {
      if (!game || typeof game !== "object" || game.state !== "OPEN" || game.admissions_open !== true) continue;
      const mode = playMode(game.name);
      const { queued_players: waiting, minimum_players: minimum, capacity, players } = game;
      if (!mode || isPausedMode(mode) || mode === "skyblock" || !positive(waiting) || !positive(minimum) || !positive(capacity)
        || !positive(players) || players < waiting || players >= capacity || minimum > capacity
        || waiting >= minimum || minimum - waiting > capacity - players) continue;
      if (!best || minimum - waiting < best.minimum - best.waiting
        || (minimum - waiting === best.minimum - best.waiting && waiting > best.waiting)) {
        best = { mode, waiting, minimum, capacity, observedAt: new Date(timestamp).toISOString() };
      }
    }
  }
  return best;
}
