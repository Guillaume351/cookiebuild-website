import { PLAY_COPY } from "@/utils/play-copy";

export function usePlayCopy() {
  const { locale } = useSiteLocale();
  return computed(() => PLAY_COPY[locale.value.code]);
}
