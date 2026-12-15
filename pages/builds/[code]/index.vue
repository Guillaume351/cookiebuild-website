<template>
  <div class="space-y-12">
    <NuxtLink :to="localizePath('/builds')" class="inline-flex min-h-11 items-center text-sm font-bold text-orange-300 hover:text-orange-200">
      ← {{ copy.detail.back }}
    </NuxtLink>

    <div v-if="!build" role="alert" class="rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
      <p class="text-zinc-300">{{ copy.detail.unavailable }}</p>
      <button type="button" class="mt-4 min-h-11 rounded-xl bg-orange-600 px-5 font-bold text-white hover:bg-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400" @click="refresh()">
        {{ copy.retry }}
      </button>
    </div>

    <template v-else>
      <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div class="relative aspect-square max-h-[75vh] w-full overflow-hidden rounded-3xl border border-zinc-800 bg-stone-900 shadow-2xl sm:aspect-[4/3]">
          <ClientOnly>
            <LazyBuildViewer :short-code="build.shortCode" :theme="build.theme" :player-name="build.playerName" :og-image-url="build.ogImageUrl" />
            <template #fallback>
              <BuildThumbnail :src="build.ogImageUrl" :alt="copy.cardAlt(build.theme, build.playerName)" eager />
            </template>
          </ClientOnly>
        </div>

        <aside class="space-y-6">
          <div>
            <p class="text-sm font-black uppercase tracking-widest text-orange-400">{{ copy.eyebrow }} · {{ copy.detail.theme }}</p>
            <h1 class="mt-2 text-3xl font-black tracking-tight text-white md:text-4xl">{{ build.theme }}</h1>
            <p class="mt-2 text-lg text-zinc-300">{{ copy.by(build.playerName) }}</p>
            <ul class="mt-4 flex flex-wrap gap-2 text-sm">
              <li v-if="badge" class="rounded-lg bg-amber-500/15 px-3 py-1.5 font-bold text-amber-200">{{ badge }}</li>
              <li class="rounded-lg bg-zinc-800 px-3 py-1.5 text-zinc-300">{{ copy.detail.blocks(formatNumber(build.blockCount)) }}</li>
              <li v-if="builtOn" class="rounded-lg bg-zinc-800 px-3 py-1.5 text-zinc-300">{{ copy.detail.builtOn(builtOn) }}</li>
            </ul>
          </div>

          <div class="flex flex-wrap gap-3">
            <BuildLike :build="build" />
            <button
              v-if="canNativeShare"
              type="button"
              class="inline-flex min-h-12 items-center gap-2 rounded-xl bg-orange-600 px-5 font-bold text-white hover:bg-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
              @click="nativeShare"
            >
              <Share2 class="h-5 w-5" aria-hidden="true" />
              {{ copy.detail.share }}
            </button>
          </div>
          <section aria-labelledby="build-play-title" class="rounded-2xl border border-orange-400/40 bg-orange-950/30 p-4">
            <h2 id="build-play-title" class="text-xl font-black text-white">{{ copy.detail.ctaTitle }}</h2>
            <NuxtLink :to="localizePath('/build-battle')" class="mt-2 inline-flex min-h-10 items-center font-bold text-orange-200 hover:text-white" @click="track('gallery_play')">
              Build Battle · {{ play.solo }} →
            </NuxtLink>
            <JoinActions placement="gallery" mode="buildbattles" class="mt-3 [&>div]:flex-col" />
          </section>

          <div class="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
            <h2 class="text-sm font-black uppercase tracking-widest text-zinc-400">{{ copy.detail.share }}</h2>
            <div class="mt-3 grid gap-2">
              <button type="button" class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-zinc-700 px-4 text-left font-bold text-white hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-400" @click="copyBuildLink">
                <Link2 class="h-4 w-4" aria-hidden="true" />
                {{ copy.detail.copyLink }}
              </button>
              <a :href="xShareUrl" @click="track('gallery_share', { outcome: 'attempt' })" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-zinc-700 px-4 font-bold text-white hover:bg-zinc-800">
                <span aria-hidden="true" class="w-4 text-center font-black">𝕏</span>
                {{ copy.detail.shareOnX }}
              </a>
              <a :href="whatsAppShareUrl" @click="track('gallery_share', { outcome: 'attempt' })" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-zinc-700 px-4 font-bold text-white hover:bg-zinc-800">
                <MessageCircle class="h-4 w-4" aria-hidden="true" />
                {{ copy.detail.shareOnWhatsApp }}
              </a>
              <a v-if="previewPath" :href="previewPath" target="_blank" rel="noopener" class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-zinc-700 px-4 font-bold text-white hover:bg-zinc-800">
                <ImageIcon class="h-4 w-4" aria-hidden="true" />
                {{ copy.detail.openImage }}
              </a>
            </div>
          </div>

          <button type="button" class="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-zinc-400 underline-offset-4 hover:text-red-300 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-400" @click="reportDialog?.open()">
            <Flag class="h-4 w-4" aria-hidden="true" />
            {{ copy.detail.report }}
          </button>
          <BuildReportDialog ref="reportDialog" :short-code="build.shortCode" />
        </aside>
      </div>

      <section v-if="otherBuilds.length" aria-labelledby="other-builds-title">
        <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="other-builds-title" class="text-2xl font-black tracking-tight text-white md:text-3xl">{{ copy.detail.moreFrom(build.playerName) }}</h2>
          <NuxtLink :to="playerGalleryPath" class="inline-flex min-h-11 items-center font-bold text-orange-300 hover:text-orange-200">{{ copy.detail.seeAllFrom(build.playerName) }} →</NuxtLink>
        </div>
        <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <li v-for="other in otherBuilds" :key="other.id"><BuildCard :build="other" heading-level="h3" /></li>
        </ul>
      </section>

      <div class="text-center"><SessionLink /></div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Flag, Image as ImageIcon, Link2, MessageCircle, Share2 } from "@lucide/vue";
import BuildCard from "@/components/BuildCard.vue";
import BuildReportDialog from "@/components/BuildReportDialog.vue";
import { buildPreviewPath, isBuildShortCode, type BuildSummary } from "@/utils/build-gallery";
import { COOKIE_BUILD_SITE_URL } from "@/utils/game-landings";
import { localizedAbsoluteUrl } from "@/utils/site-locales";

definePageMeta({ alias: ["/fr/galerie/:code", "/de/builds/:code", "/it/builds/:code", "/bg/builds/:code", "/es/builds/:code", "/hi/builds/:code", "/pt-br/builds/:code"] });

const route = useRoute();
const code = String(route.params.code ?? "");
if (!isBuildShortCode(code)) throw createError({ statusCode: 404, statusMessage: "Build not found" });

const { locale, localizePath } = useSiteLocale();
const { copy, formatNumber, formatDate } = useBuildGalleryCopy();
const api = useBuildApi();
if (import.meta.server) useResponseHeader("Cache-Control").value = "private, no-store";
const { copyToClipboard } = useCopyToast();
const play = usePlayCopy();
const { track } = useSiteAnalytics();

const { data: build, error: loadError, refresh } = await useAsyncData(
  () => `build:${code}:${locale.value.code}`,
  () => api.get(code, locale.value.code),
);
// A missing build is an expected 404. Only client navigation needs the fatal flag to show the error page.
if (build.value === null && !loadError.value) throw createError({ statusCode: 404, statusMessage: "Build not found", fatal: import.meta.client });
if (loadError.value && import.meta.server) {
  const event = useRequestEvent();
  if (event) setResponseStatus(event, 503);
}

const badge = computed(() => {
  const value = build.value;
  if (!value) return null;
  if (value.outcome === "solo") return copy.value.solo;
  return value.placement && value.builders > 1 ? copy.value.placement(value.placement) : null;
});
const previewPath = computed(() => buildPreviewPath(build.value?.ogImageUrl));
const builtOn = computed(() => (build.value ? formatDate(build.value.createdAt) : ""));
const shareUrl = computed(() => localizedAbsoluteUrl(`/builds/${code}`, locale.value.code));
const shareText = computed(() => (build.value ? copy.value.detail.shareText(build.value.theme, build.value.playerName) : ""));
const xShareUrl = computed(() => `https://x.com/intent/post?${new URLSearchParams({ text: shareText.value, url: shareUrl.value })}`);
const whatsAppShareUrl = computed(() => `https://wa.me/?${new URLSearchParams({ text: `${shareText.value} ${shareUrl.value}` })}`);
const playerGalleryPath = computed(() => `${localizePath("/builds")}?${new URLSearchParams({ player: build.value?.playerName ?? "" })}`);
const absoluteOgImage = computed(() => {
  const url = build.value?.ogImageUrl;
  if (!url) return undefined;
  return url.startsWith("/") ? `${COOKIE_BUILD_SITE_URL}${url}` : url;
});

async function copyBuildLink() {
  const ok = await copyToClipboard(shareUrl.value, copy.value.detail.link);
  track("gallery_share", { outcome: ok ? "success" : "failure" });
}

const canNativeShare = ref(false);
async function nativeShare() {
  if (!build.value) return;
  try {
    await navigator.share({ title: copy.value.detail.shareTitle(build.value.theme, build.value.playerName), text: shareText.value, url: shareUrl.value });
    track("gallery_share", { outcome: "success" });
  } catch (error) {
    if (!(error instanceof Error && error.name === "AbortError")) await copyBuildLink();
  }
}

const reportDialog = ref<InstanceType<typeof BuildReportDialog> | null>(null);
const otherBuilds = ref<BuildSummary[]>([]);

onMounted(async () => {
  canNativeShare.value = typeof navigator.share === "function";
  if (!build.value) return;
  try {
    const page = await api.list({ sort: "recent", player: build.value.playerName, limit: 9, locale: locale.value.code });
    otherBuilds.value = page.items.filter((item) => item.shortCode !== code).slice(0, 4);
  } catch {
    otherBuilds.value = [];
  }
});

useLocalizedSeo(
  `/builds/${code}`,
  computed(() => (build.value ? copy.value.detail.seoTitle(build.value.theme, build.value.playerName) : copy.value.seoTitle)),
  computed(() => (build.value ? copy.value.detail.seoDescription(build.value.theme, build.value.playerName) : copy.value.seoDescription)),
  {
    // Player-generated content: shareable, but never indexed.
    robots: "noindex, follow",
    ogImage: absoluteOgImage,
    alternates: false,
  },
);
</script>
