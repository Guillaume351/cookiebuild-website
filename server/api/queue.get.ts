import { sql } from "drizzle-orm";
import db from "../../db/client";
import { closestQueue } from "../utils/joinable-queue";

export default defineCachedEventHandler(async () => {
  try {
    const rows = await db.execute<{ observedAt: Date | string; games: unknown }>(sql`
      SELECT observed_at AS "observedAt", payload -> 'games' AS games
      FROM admin_runtime_snapshots
      WHERE observed_at > now() - interval '15 seconds'
        AND updated_at > now() - interval '15 seconds'
    `);
    return { data: closestQueue([...rows]) };
  } catch {
    return { data: null };
  }
}, { name: "cookie-build-public-queue", maxAge: 4, swr: false });
