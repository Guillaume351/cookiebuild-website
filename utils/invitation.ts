import type { PlayMode } from "../shared/play-modes";
import { playModes } from "../shared/play-modes";
import type { NetworkEvent } from "./updates";
import { BEDROCK_PORT, SERVER_ADDRESS } from "./site-links";
import { COOKIE_BUILD_SITE_URL } from "./game-landings";
import { localizedSitePath, type SiteLocaleCode } from "./site-locales";

export type Session = { startsAt: string; endsAt: string };

export function cookieSessions(events: readonly NetworkEvent[], now: number): Session[] {
  return events.flatMap(({ slug, startsAt, endsAt }) => {
    if (!/^soiree-cookie-\d{4}-\d{2}-\d{2}$/.test(slug) || !endsAt) return [];
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (!(start < end && end.getTime() > now)) return [];
    return [{ startsAt: start.toISOString(), endsAt: end.toISOString() }];
  }).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

// Do not treat arbitrary query data as an advertised event.
export function selectedSession(sessions: readonly Session[], at: unknown): Session | null {
  if (at === undefined) return sessions[0] ?? null;
  if (typeof at !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,6})?)?(?:Z|[+-]\d\d:\d\d)$/.test(at)) return null;
  const timestamp = Date.parse(at);
  return sessions.find(({ startsAt }) => Date.parse(startsAt) === timestamp) ?? null;
}

export function invitePath(mode: PlayMode, at?: string) {
  const params = new URLSearchParams({ game: mode });
  if (at) params.set("at", new Date(at).toISOString());
  return "/invite?" + params.toString();
}

export function inviteLink(locale: SiteLocaleCode, mode: PlayMode, session: Session | null) {
  return COOKIE_BUILD_SITE_URL + localizedSitePath(invitePath(mode, session?.startsAt), locale);
}

export function sessionTime(session: Session, language: string, timeZone: string) {
  return new Intl.DateTimeFormat(language, {
    weekday: "long", day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZoneName: "short", timeZone,
  }).formatRange(new Date(session.startsAt), new Date(session.endsAt));
}

function calendarDate(iso: string) {
  return new Date(iso).toISOString().slice(0, 19).replace(/[-:]/g, "") + "Z";
}

// RFC 5545 limits content lines to 75 octets, including continuation spaces.
function fold(line: string) {
  const encoder = new TextEncoder();
  let length = 0;
  let result = "";
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (length + bytes > 75) {
      result += "\r\n ";
      length = 1;
    }
    length += bytes;
    result += char;
  }
  return result;
}

export function sessionCalendar(session: Session, mode: PlayMode, locale: SiteLocaleCode, now: string) {
  const start = calendarDate(session.startsAt);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Cookie Build//Community//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    "UID:" + start + "-" + mode + "@cookie-build.com", "DTSTAMP:" + calendarDate(now),
    "DTSTART:" + start, "DTEND:" + calendarDate(session.endsAt),
    "SUMMARY:Cookie Build · " + playModes[mode].name,
    "LOCATION:" + SERVER_ADDRESS,
    "DESCRIPTION:Java + Bedrock · " + SERVER_ADDRESS + " · Bedrock " + BEDROCK_PORT,
    "URL:" + inviteLink(locale, mode, session), "END:VEVENT", "END:VCALENDAR", "",
  ].map(fold).join("\r\n");
}
