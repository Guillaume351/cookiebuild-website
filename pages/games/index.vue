<template>
  <div class="space-y-7">
    <header class="mx-auto max-w-4xl py-4 text-center">
      <Badge class="mb-5 bg-orange-600 hover:bg-orange-600">{{ copy.catalog.badge }}</Badge>
      <h1 class="text-4xl font-black tracking-tight text-white md:text-6xl">{{ copy.catalog.title }}</h1>
      <p class="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-zinc-300 md:text-xl">
        {{ copy.catalog.intro }}
      </p>
    </header>

    <div class="space-y-5 text-center">
      <PlayChoices />
      <SessionLink />
    </div>
    <section aria-labelledby="all-games-title">
      <h2 id="all-games-title" class="sr-only">{{ copy.catalog.allModes }}</h2>
      <div class="grid gap-6 md:grid-cols-2">
        <NuxtLink
          v-for="game in localizedGames"
          :key="game.slug"
          :to="game.path"
          class="group rounded-2xl border border-zinc-800 bg-zinc-900 p-7 transition hover:-translate-y-1 hover:border-orange-500/60 hover:shadow-xl"
        >
          <div class="flex items-start gap-4">
            <img :src="game.icon" alt="" width="48" height="48" class="h-12 w-12 transition-transform group-hover:scale-110" />
            <div>
              <h3 class="text-2xl font-black text-white">{{ game.name }}</h3>
              <p class="mt-3 leading-relaxed text-zinc-400">{{ game.cardDescription }}</p>
              <span class="mt-5 inline-flex min-h-11 items-center font-bold text-orange-400 group-hover:text-orange-300">
                {{ copy.catalog.viewGuide(game.name) }}
              </span>
            </div>
          </div>
        </NuxtLink>
      </div>
    </section>
    <div v-if="showFatKing || showNomad" class="grid gap-6 md:grid-cols-2">
      <NuxtLink v-if="showFatKing" :to="localizePath('/fat-king')" class="block overflow-hidden rounded-3xl border border-amber-500/30 bg-zinc-900 p-6 transition hover:border-amber-400">
        <p class="font-bold uppercase tracking-wider text-amber-400">{{ fatCopy.badge }} · {{ play.minimum.replace("{n}", "4") }}</p>
        <h2 class="mt-3 text-2xl font-black text-white">Fat King</h2>
        <p class="mt-4 max-w-2xl text-lg text-zinc-300">{{ fatCopy.intro }}</p>
        <span class="mt-5 inline-flex min-h-11 items-center font-bold text-amber-300">{{ miniUi.discover }} →</span>
      </NuxtLink>
      <NuxtLink v-if="showNomad" :to="localizePath('/nomad-wars')" class="block overflow-hidden rounded-3xl border border-orange-500/30 bg-zinc-900 p-6 transition hover:border-orange-400">
        <p class="font-bold uppercase tracking-wider text-orange-400">{{ nomadCopy.badge }} · {{ play.minimum.replace("{n}", "2") }}</p>
        <h2 class="mt-3 text-2xl font-black text-white">Nomad Wars</h2>
        <p class="mt-4 max-w-2xl text-lg text-zinc-300">{{ nomadCopy.intro }}</p>
        <span class="mt-5 inline-flex min-h-11 items-center font-bold text-orange-300">{{ miniUi.discover }} →</span>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nomadPreviewCopy } from "@/utils/nomad-preview";
import { fatKingPreviewCopy } from "@/utils/fat-king-preview";
import { gameUiCopy } from "@/utils/game-ui-copy";
import { isPausedMode } from "@/shared/play-modes";
import Badge from "@/components/ui/badge/Badge.vue";
import { COOKIE_BUILD_SITE_URL } from "@/utils/game-landings";
import { localizedGameLandings } from "@/utils/game-landings-localized";

definePageMeta({ alias: ["/fr/games", "/de/games", "/it/games", "/bg/games", "/es/games", "/hi/games", "/pt-br/games"] });

const { locale, copy, localizePath } = useSiteLocale();
const nomadCopy = computed(() => nomadPreviewCopy[locale.value.code]);
const fatCopy = computed(() => fatKingPreviewCopy[locale.value.code]);
const play = usePlayCopy();
const showFatKing = !isPausedMode("fatking");
const showNomad = !isPausedMode("nomadwars");
const miniUi = computed(() => gameUiCopy[locale.value.code]);
const priority = (slug: string) => slug === "build-battle" ? 0 : slug === "skyblock" ? 1 : 2;
const localizedGames = computed(() => [...localizedGameLandings(locale.value.code)].sort((a, b) => priority(a.slug) - priority(b.slug)));

useLocalizedSeo(
  "/games",
  computed(() => copy.value.catalog.seoTitle),
  computed(() => copy.value.catalog.seoDescription),
);

useHead(() => ({
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: copy.value.catalog.title,
        inLanguage: locale.value.htmlLang,
        itemListElement: [
          ...localizedGames.value.map((game) => ({ name: game.name, url: `${COOKIE_BUILD_SITE_URL}${game.path}` })),
          ...(showFatKing ? [{ name: "Fat King", url: `${COOKIE_BUILD_SITE_URL}${localizePath("/fat-king")}` }] : []),
          ...(showNomad ? [{ name: "Nomad Wars", url: `${COOKIE_BUILD_SITE_URL}${localizePath("/nomad-wars")}` }] : []),
        ].map((game, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: game.name,
          url: game.url,
        })),
      }),
    },
  ],
}));
</script>
