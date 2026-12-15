export interface EditionStatus {
  online: boolean;
  reachable: boolean;
  players: number;
  version: string | null;
}

export interface ServerStatus {
  checkedAt: string;
  online: boolean;
  players: number;
  java: EditionStatus;
  bedrock: EditionStatus;
}

export const STATUS_REFRESH_MS = 60_000;
export const STATUS_EXPIRY_MS = 90_000;

function validEdition(edition: EditionStatus | undefined) {
  return edition && typeof edition.online === "boolean" && typeof edition.reachable === "boolean"
    && (!edition.online || edition.reachable) && Number.isSafeInteger(edition.players)
    && (edition.online ? edition.players >= 0 : edition.players === 0);
}

// Keep the same age and clock-skew limits as the companion app.
export function recentStatus(data: ServerStatus | null | undefined, now: number): data is ServerStatus {
  if (!data || typeof data.checkedAt !== "string" || !validEdition(data.java) || !validEdition(data.bedrock)) return false;
  const age = now - Date.parse(data.checkedAt);
  return age >= -30_000 && age < STATUS_EXPIRY_MS
    && data.online === (data.java.online || data.bedrock.online)
    && data.players === Math.max(data.java.players, data.bedrock.players);
}
