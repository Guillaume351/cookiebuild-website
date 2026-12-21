<template>
  <div class="mx-auto max-w-5xl space-y-6">
    <section class="-mt-6 grid overflow-hidden rounded-3xl border border-orange-400/30 bg-zinc-950 text-white shadow-xl md:mt-0 md:grid-cols-[1fr_auto]">
      <div class="relative min-w-0 bg-gradient-to-br from-orange-950/60 to-zinc-950 p-3 min-[360px]:p-4 sm:p-9">
        <p class="mb-3 hidden text-sm font-bold uppercase tracking-widest text-orange-300 sm:block">Cookie Build · {{ play.play }}</p>
        <h1 class="text-3xl font-black tracking-tight sm:text-5xl">{{ game.name }}</h1>
        <p v-if="expired" role="status" class="mt-4 font-bold text-amber-300">{{ play.expired }}</p>
        <div v-if="chosen" class="mt-2 sm:mt-4">
          <p class="font-semibold text-emerald-300">{{ live(chosen) ? play.live : play.next }}</p>
          <time :datetime="chosen.startsAt" class="mt-1 block font-bold sm:text-lg">{{ time(chosen) }}</time>
        </div>
        <p v-else-if="!pending" class="mt-4 text-amber-200">{{ play.noDate }}</p>
        <button v-if="error" class="min-h-11 font-bold underline" @click="refresh()">{{ play.retry }}</button>
        <JoinActions placement="invite" class="mt-3 md:mt-4">
          <template #intro>
            <p class="max-w-xl text-zinc-300 md:mb-2">{{ play.account }}</p>
          </template>
        </JoinActions>
      </div>
      <aside class="flex flex-col items-start justify-center gap-3 border-t border-orange-300/10 bg-zinc-900/60 p-5 sm:p-8 md:max-w-xs md:border-l md:border-t-0">
        <img :src="game.icon" alt="" width="56" height="56" />
        <p class="text-sm text-zinc-400">{{ play.choose }}</p>
        <NuxtLink :to="localizePath(game.path)" class="text-xl font-black text-orange-200 hover:text-orange-100">{{ game.name }} →</NuxtLink>
        <p class="text-sm text-zinc-200">{{ detail }}</p>
        <a v-if="chosen" :href="calendar" download="cookie-build.ics" @click="track('invite_calendar')"
           class="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl border border-zinc-600 px-4 py-2 font-semibold hover:bg-zinc-800">
          <CalendarPlus class="h-5 w-5 shrink-0" aria-hidden="true" />{{ play.calendar }}
        </a>
      </aside>
    </section>
    <section class="rounded-3xl border border-zinc-800 bg-zinc-950 p-5 sm:p-8">
      <h2 class="text-2xl font-black text-white">{{ play.invite }}</h2>
      <div class="my-5 grid gap-4 sm:grid-cols-2">
        <label class="min-w-0 text-sm font-bold text-zinc-200">{{ play.select }}
          <select v-model="mode" @change="updateLink" class="mt-2 block min-h-12 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-base text-white">
            <option v-for="key in activePlayModes" :key="key" :value="key">{{ playModes[key].name }}</option>
          </select>
        </label>
        <label v-if="chosen" class="min-w-0 text-sm font-bold text-zinc-200">{{ play.dates }}
          <select v-model="at" @change="updateLink" class="mt-2 block min-h-12 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-base text-white">
            <option v-for="date in sessions" :key="date.startsAt" :value="date.startsAt">{{ time(date) }}</option>
          </select>
        </label>
      </div>
      <div v-if="!pending || chosen" class="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
        <h3 class="text-sm font-bold text-orange-300">{{ play.preview }}</h3>
        <p class="mt-2 whitespace-pre-line text-white" data-invite-preview>{{ text }}</p>
        <p class="mt-2 select-all break-all text-sm text-zinc-300">{{ url }}</p>
      </div>
      <div class="mt-4 flex flex-wrap gap-3">
        <button v-if="nativeShare" type="button" class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-300 px-5 py-3 font-bold text-zinc-950 hover:bg-orange-200" @click="share">
          <Share2 class="h-5 w-5" aria-hidden="true" />{{ shareLabel }}
        </button>
        <button type="button" class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-zinc-600 px-5 py-3 font-bold text-white hover:bg-zinc-800" @click="copyInvite">
          <Copy class="h-5 w-5" aria-hidden="true" />{{ play.copyInvite }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { CalendarPlus, Copy, Share2 } from "@lucide/vue";
import { BUILD_GALLERY_COPY } from "@/utils/build-gallery-copy";
import { inviteLink, selectedSession, sessionCalendar } from "@/utils/invitation";
import { BEDROCK_PORT, SERVER_ADDRESS } from "@/utils/site-links";
import { activePlayModes, isPausedMode, playMode, playModes, type PlayMode } from "@/shared/play-modes";
import { localizedGameLandings } from "@/utils/game-landings-localized";

definePageMeta({ alias: ["/fr/invite", "/de/invite", "/it/invite", "/bg/invite", "/es/invite", "/hi/invite", "/pt-br/invite"] });

const route = useRoute();
const router = useRouter();
const { locale, localizePath } = useSiteLocale();
const play = usePlayCopy();
const { track } = useSiteAnalytics();
const { sessions, time, live, pending, error, refresh } = useCommunitySessions();
const { copyToClipboard } = useCopyToast();
const shareLabel = computed(() => BUILD_GALLERY_COPY[locale.value.code].detail.share);
const nativeShare = ref(false);
onMounted(() => { nativeShare.value = typeof navigator.share === "function"; });

/** An old link to a paused mode still opens a valid invitation. */
function requestedMode(): PlayMode {
  const value = playMode(route.query.game);
  return value && !isPausedMode(value) ? value : "buildbattles";
}
const mode = ref<PlayMode>(requestedMode());
const requested = computed(() => selectedSession(sessions.value, route.query.at));
const expired = computed(() => route.query.at !== undefined && !requested.value && !pending.value && !error.value);
const selected = ref<string>();
const chosen = computed(() => (selected.value ? selectedSession(sessions.value, selected.value) : requested.value) ?? sessions.value[0] ?? null);
const at = computed({ get: () => chosen.value?.startsAt, set: (value) => { selected.value = value; } });
watch(() => route.fullPath, () => {
  mode.value = requestedMode();
  selected.value = undefined;
});
async function updateLink() {
  await nextTick();
  await router.replace({ path: route.path, query: { game: mode.value, at: chosen.value?.startsAt } });
}
const game = computed(() => playModes[mode.value]);
const detail = computed(() => {
  if (mode.value === "buildbattles") return play.value.theme;
  if (mode.value === "skyblock") return play.value.resume;
  if (mode.value === "fatking" || mode.value === "nomadwars") {
    return play.value.minimum.replace("{n}", mode.value === "fatking" ? "4" : "2");
  }
  return localizedGameLandings(locale.value.code).find((item) => item.slug === game.value.path.slice(1))?.cardDescription;
});
const generatedAt = useState("calendar-generated", () => new Date().toISOString());
const calendar = computed(() => chosen.value ? "data:text/calendar;charset=utf-8," +
  encodeURIComponent(sessionCalendar(chosen.value, mode.value, locale.value.code, generatedAt.value)) : "");
const url = computed(() => inviteLink(locale.value.code, mode.value, chosen.value));
const text = computed(() => [
  play.value.inviteText.replace("{mode}", game.value.name),
  chosen.value ? time(chosen.value) : null,
  SERVER_ADDRESS + " · Java + Bedrock " + BEDROCK_PORT,
].filter(Boolean).join("\n"));
async function copyInvite() {
  const ok = await copyToClipboard(text.value + "\n" + url.value, play.value.invite);
  track("invite_share", { outcome: ok ? "success" : "failure" });
}
async function share() {
  try {
    await navigator.share({ title: "Cookie Build · " + game.value.name, text: text.value, url: url.value });
    track("invite_share", { outcome: "success" });
  } catch (e) {
    if (!(e instanceof Error && e.name === "AbortError")) await copyInvite();
  }
}
useLocalizedSeo("/invite", () => play.value.play + " · Cookie Build", () => play.value.account,
  { robots: "noindex, follow", alternates: false });
</script>
