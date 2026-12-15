import { eventDate } from "@/utils/updates";
import { sessionTime, type Session } from "@/utils/invitation";

// Node and browser ICU releases can disagree on punctuation, spacing and zone
// abbreviations. Reuse the server text until mounting, then show local time.
export function useEventClock() {
  const { locale } = useSiteLocale();
  const labels = useState<Record<string, string>>("community-event-labels", () => ({}));
  const localZone = ref<string>();
  onMounted(() => {
    localZone.value = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Paris";
  });

  function format(key: string, render: (language: string, zone: string) => string) {
    const language = locale.value.htmlLang;
    if (localZone.value) return render(language, localZone.value);
    const id = language + ":" + key;
    if (!Object.hasOwn(labels.value, id)) labels.value[id] = render(language, "Europe/Paris");
    return labels.value[id]!;
  }
  return {
    date: (value: string | Date) => format("date:" + new Date(value).getTime(),
      (language, zone) => eventDate(value, language, zone)),
    time: (session: Session) => format(session.startsAt + ":" + session.endsAt,
      (language, zone) => sessionTime(session, language, zone)),
  };
}
