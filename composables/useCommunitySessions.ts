import type { NetworkEvent } from "@/utils/updates";
import { cookieSessions, type Session } from "@/utils/invitation";

export function useCommunitySessions() {
  const { locale } = useSiteLocale();
  const { data, refresh, pending, error } = useFetch<{ data: NetworkEvent[] }>("/api/mobile/v1/events", {
    key: computed(() => "public-sessions-" + locale.value.code),
    query: computed(() => ({ limit: 50, locale: locale.value.code })),
  });
  const now = useState("public-sessions-clock", () => Date.now());
  const { time } = useEventClock();
  const sessions = computed(() => cookieSessions(data.value?.data ?? [], now.value));
  const next = computed(() => sessions.value[0]);
  const live = (session: Session) => Date.parse(session.startsAt) <= now.value;
  let timer: ReturnType<typeof setInterval> | undefined;
  function tick() {
    now.value = Date.now();
    if (!document.hidden && !pending.value) void refresh();
  }
  onMounted(() => {
    now.value = Date.now();
    document.addEventListener("visibilitychange", tick);
    timer = setInterval(tick, 60_000);
  });
  onBeforeUnmount(() => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
  });
  return { sessions, next, time, live, pending, error, refresh };
}
