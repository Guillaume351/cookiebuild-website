/** Transport acceptance and app callbacks have different denominators. */
type Recipient = { platform: string; deviceId: string };
type Delivery = "rally_selected" | "rally_eligible" | "rally_sent" | "rally_suppressed" | "rally_retry" | "rally_empty" | "rally_expired";
export type RallyCount = { metric: Delivery; kind: "android" | "ios" | "all"; count: number };

export function rallyDeliveryCounts(
  selected: Recipient[],
  eligible: Recipient[],
  accepted: Set<string>,
  retry: string[],
  expired: boolean,
): RallyCount[] {
  const counts: RallyCount[] = [];
  const retryIds = new Set(retry);
  for (const kind of ["ios", "android"] as const) {
    const picked = selected.filter((item) => item.platform === kind);
    const allowed = eligible.filter((item) => item.platform === kind);
    counts.push(
      { metric: "rally_selected", kind, count: picked.length },
      { metric: "rally_eligible", kind, count: allowed.length },
      { metric: "rally_suppressed", kind, count: picked.length - allowed.length },
      { metric: "rally_sent", kind, count: allowed.filter(({ deviceId }) => accepted.has(deviceId)).length },
      { metric: "rally_retry", kind, count: allowed.filter(({ deviceId }) => retryIds.has(deviceId)).length },
    );
  }
  if (expired) counts.push({ metric: "rally_expired", kind: "all", count: 1 });
  if (!accepted.size && !retry.length) counts.push({ metric: "rally_empty", kind: "all", count: 1 });
  return counts.filter(({ count }) => count > 0);
}

/** Never renew an invitation's lifetime when the outbox is late or retries. */
export function remainingRallyMs(expiresAt: Date | string | null | undefined, now = Date.now()) {
  const expiry = expiresAt ? new Date(expiresAt).getTime() : NaN;
  if (!Number.isFinite(expiry)) return 0;
  return Math.max(0, Math.min(300_000, expiry - now));
}
