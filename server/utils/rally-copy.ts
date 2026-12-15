import type { MulticastMessage, TokenMessage } from "firebase-admin/messaging";
import { requestedEventLanguage } from "./mobile-events";
import { PLAYER_RALLY_GAMEMODES } from "./mobile-notification";

type Text = {
  online: string;
  onlineBody: string;
  soon: string;
  ready: string;
  join: string;
  named: string;
  waiting: string;
  waitingOne?: string;
};

// English is the canonical, server-generated text in parsePlayerRallyPayload.
// Copy is selected per existing device setting after every eligibility check.
const wording = {
  fr: {
    online: "{player} est en ligne",
    onlineBody: "Retrouve {player} sur Cookie Build pour jouer ensemble.",
    soon: "{game} commence bientôt",
    ready: "{queued} en file. Rejoins la partie avant le départ !",
    join: "On cherche du monde pour {game}",
    named: "{player} cherche du monde. ",
    waiting: "{queued} en file · Encore {needed} pour lancer la partie.",
  },
  es: {
    online: "{player} está en línea",
    onlineBody: "Juega con {player} en Cookie Build.",
    soon: "{game} empieza pronto",
    ready: "{queued} en la cola. ¡Únete antes de que empiece la partida!",
    join: "Se buscan jugadores para {game}",
    named: "{player} busca gente para jugar. ",
    waiting: "{queued} en la cola · Faltan {needed} para empezar.",
    waitingOne: "{queued} en la cola · Falta {needed} para empezar.",
  },
  pt: {
    online: "{player} está online",
    onlineBody: "Venha jogar com {player} no Cookie Build.",
    soon: "{game} começa em breve",
    ready: "{queued} na fila. Entre antes de a partida começar!",
    join: "Quem quer jogar {game}?",
    named: "{player} está chamando a galera. ",
    waiting: "{queued} na fila · Precisamos de mais {needed} para começar.",
  },
  de: {
    online: "{player} ist online",
    onlineBody: "Spiele mit {player} auf Cookie Build.",
    soon: "{game} startet gleich",
    ready: "{queued} in der Warteschlange. Komm noch vor dem Start dazu!",
    join: "Mitspieler für {game} gesucht",
    named: "{player} sucht Mitspieler. ",
    waiting: "{queued} in der Warteschlange · Noch {needed} bis zum Start.",
  },
  it: {
    online: "{player} è online",
    onlineBody: "Gioca con {player} su Cookie Build.",
    soon: "{game} sta per iniziare",
    ready: "{queued} in coda. Entra prima che inizi la partita!",
    join: "Si cercano giocatori per {game}",
    named: "{player} cerca altri giocatori. ",
    waiting: "{queued} in coda · Ne servono ancora {needed} per iniziare.",
    waitingOne: "{queued} in coda · Ne serve ancora {needed} per iniziare.",
  },
  bg: {
    online: "{player} е на линия",
    onlineBody: "Играй с {player} в Cookie Build.",
    soon: "{game} започва скоро",
    ready: "{queued} на опашката. Включи се преди началото!",
    join: "Търсят се играчи за {game}",
    named: "{player} търси компания. ",
    waiting: "{queued} на опашката · Трябват още {needed} за старт.",
    waitingOne: "{queued} на опашката · Трябва още {needed} за старт.",
  },
  hi: {
    online: "{player} ऑनलाइन हैं",
    onlineBody: "Cookie Build पर {player} के साथ खेलें।",
    soon: "{game} जल्द शुरू होगा",
    ready: "{queued} कतार में हैं। खेल शुरू होने से पहले जुड़ें!",
    join: "{game} के लिए खिलाड़ी चाहिए",
    named: "{player} को साथी चाहिए। ",
    waiting: "{queued} कतार में हैं · शुरू करने के लिए {needed} और चाहिए।",
  },
} satisfies Record<string, Text>;

function copyFor(data: Record<string, string>, locale: string | null) {
  const language = requestedEventLanguage(locale, undefined);
  if (!language || !Object.hasOwn(wording, language)) return null;
  const text: Text = wording[language as keyof typeof wording];
  const game = PLAYER_RALLY_GAMEMODES[data.gamemode as keyof typeof PLAYER_RALLY_GAMEMODES];
  const login = data.source === "login";
  const starting = data.neededCount === "0";
  const title = login ? text.online : starting ? text.soon : text.join;
  const count = data.neededCount === "1" ? text.waitingOne ?? text.waiting : text.waiting;
  const body = login ? text.onlineBody : starting ? text.ready
    : (data.source === "player" ? text.named : "") + count;
  const render = (s: string) => s
    .replace("{game}", game)
    .replace("{player}", () => data.actorDisplayName ?? "")
    .replace("{queued}", data.queuedCount!)
    .replace("{needed}", data.neededCount!);
  return { title: render(title), body: render(body) };
}

/** Keep token order for per-device outcomes. Never include a locale or another token in FCM data. */
export function localizedRallyMessages(
  message: MulticastMessage,
  locales: (string | null)[],
): TokenMessage[] | null {
  const { tokens, fids, ...base } = message;
  if (base.data?.notificationKind !== "player_rally") return null;
  if (fids?.length) throw new Error("Rally batch expects one token per device");
  if (locales.length !== tokens.length) throw new Error("Missing rally device locale");
  const data = base.data;
  const copy = locales.map((locale) => copyFor(data, locale));
  if (!copy.some(Boolean)) return null;
  return tokens.map((token, i) => ({
    ...base,
    token,
    notification: copy[i] ?? base.notification,
  }));
}
