<template>
  <div class="space-y-16">
    <section class="relative -mt-6 overflow-hidden rounded-3xl border border-orange-500/20 bg-zinc-950 text-white shadow-2xl md:mt-0">
      <img
        v-if="game.heroImage"
        :src="game.heroImage"
        alt=""
        aria-hidden="true"
        class="absolute inset-0 h-full w-full object-cover object-center opacity-35"
      />
      <div v-else class="hero-lobby absolute inset-0 bg-cover bg-center opacity-30"></div>
      <div class="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-orange-950/60"></div>

      <div class="relative px-3 pb-6 pt-2 min-[360px]:px-4 md:px-12 md:py-12">
        <div class="mb-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 md:mb-5 md:flex-col md:items-start md:gap-4">
          <NuxtLink :to="localizePath('/games')" class="inline-flex min-h-11 items-center text-sm font-bold text-orange-300 hover:text-orange-200 md:min-h-0">
            <span class="md:hidden">← {{ copy.navigation.games }}</span>
            <span class="hidden md:inline">{{ copy.gameUi.allGames }}</span>
          </NuxtLink>
          <div class="flex items-center gap-2 md:gap-3">
            <img :src="game.icon" alt="" width="44" height="44" class="hidden h-7 w-7 min-[380px]:block md:h-11 md:w-11" />
            <Badge class="bg-green-600 hover:bg-green-600">{{ game.badgeLabel || copy.gameUi.available }}</Badge>
          </div>
        </div>
        <div class="max-w-4xl">
          <h1 class="text-2xl font-black leading-7 tracking-tight text-white min-[360px]:text-[28px] min-[360px]:leading-8 md:text-5xl">{{ game.h1 }}</h1>
          <JoinActions placement="game" class="mt-3 md:mt-4">
            <template #intro>
              <p class="max-w-3xl text-base leading-relaxed text-zinc-200 md:mb-2 md:text-xl">{{ game.heroIntro }}</p>
            </template>
          </JoinActions>
          <SessionLink :mode="playMode(game.slug) ?? 'buildbattles'" class="mt-4" />
          <PlayerCounter class="mt-4 w-fit" />
        </div>
      </div>
    </section>

    <figure v-if="game.heroImage" class="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-2xl">
      <img
        :src="game.heroImage"
        :alt="game.heroImageAlt || `${game.name} Minecraft map`"
        :width="game.heroImageWidth"
        :height="game.heroImageHeight"
        class="aspect-video h-auto w-full object-cover"
      />
      <figcaption class="border-t border-zinc-800 px-5 py-3 text-sm text-zinc-400">
        {{ game.heroImageCaption || game.heroImageAlt }}
      </figcaption>
    </figure>

    <section :aria-labelledby="`${game.slug}-join-title`" class="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p class="text-sm font-black uppercase tracking-widest text-orange-400">{{ copy.gameUi.serverAddress }}</p>
        <h2 :id="`${game.slug}-join-title`" class="mt-3 text-3xl font-black tracking-tight text-white md:text-4xl">
          {{ game.joinHeading }}
        </h2>
        <p class="mt-5 text-lg leading-relaxed text-zinc-400">{{ game.joinIntro }}</p>
      </div>

      <div class="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-xl md:p-8">
        <div class="grid gap-4 sm:grid-cols-2">
          <JoinAddress placement="steps" :address="serverIP" :label="copy.gameUi.connectionAddress" @copy="copyText(serverIP, copy.gameUi.serverAddress)" />
          <JoinAddress :address="bedrockPort" :label="copy.gameUi.bedrockPort" @copy="copyText(bedrockPort, copy.gameUi.bedrockPort)" />
        </div>
        <ol class="mt-7 list-decimal space-y-3 pl-5 text-zinc-300">
          <li v-for="step in copy.gameUi.steps" :key="step">{{ step }}</li>
        </ol>
        <p class="mt-5 text-sm text-zinc-500">
          {{ copy.gameUi.consoleNotice }}
        </p>
      </div>
    </section>

    <section :aria-labelledby="`${game.slug}-gameplay-title`">
      <div class="mx-auto max-w-3xl text-center">
        <p class="text-sm font-black uppercase tracking-widest text-orange-400">{{ game.gameplayEyebrow }}</p>
        <h2 :id="`${game.slug}-gameplay-title`" class="mt-3 text-3xl font-black tracking-tight text-white md:text-4xl">
          {{ game.gameplayHeading }}
        </h2>
      </div>

      <div class="mt-10 grid gap-6 md:grid-cols-3">
        <article v-for="(step, index) in game.steps" :key="step.title" class="rounded-2xl border border-zinc-800 bg-zinc-900 p-7">
          <div class="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-orange-600 text-lg font-black text-white">
            {{ index + 1 }}
          </div>
          <h3 class="text-xl font-bold text-white">{{ step.title }}</h3>
          <p class="mt-3 leading-relaxed text-zinc-400">{{ step.description }}</p>
        </article>
      </div>
    </section>

    <!-- Game-specific extras (e.g. the Build Battle gallery strip). -->
    <slot />

    <section class="rounded-3xl border border-orange-500/20 bg-gradient-to-br from-orange-950/40 via-zinc-950 to-zinc-950 p-8 md:p-12">
      <div class="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
        <div>
          <h2 class="text-3xl font-black tracking-tight text-white">{{ game.highlightHeading }}</h2>
          <p class="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-300">{{ game.highlightBody }}</p>
        </div>
        <div class="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <Button class="bg-orange-600 font-bold hover:bg-orange-700" data-join-cta="highlight" data-edition="java" @click="copyText(serverIP, copy.gameUi.serverAddress, 'highlight')">
            <Copy class="mr-2 h-4 w-4" />
            {{ serverIP }}
          </Button>
          <Button as-child variant="outline" class="border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800">
            <NuxtLink to="/player-stats">{{ copy.gameUi.stats }}</NuxtLink>
          </Button>
        </div>
      </div>
    </section>

    <section :aria-labelledby="`${game.slug}-faq-title`" class="mx-auto max-w-4xl">
      <h2 :id="`${game.slug}-faq-title`" class="text-center text-3xl font-black tracking-tight text-white md:text-4xl">
        {{ copy.gameUi.faqTitle(game.name) }}
      </h2>
      <div class="mt-9 space-y-4">
        <details v-for="faq in game.faqs" :key="faq.question" class="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <summary class="cursor-pointer list-none pr-6 text-lg font-bold text-white">{{ faq.question }}</summary>
          <p class="mt-3 leading-relaxed text-zinc-400">{{ faq.answer }}</p>
        </details>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import Badge from "@/components/ui/badge/Badge.vue";
import { Button } from "@/components/ui/button";
import type { GameLanding } from "@/utils/game-landings";
import { COOKIE_BUILD_BEDROCK_PORT, COOKIE_BUILD_SERVER_IP } from "@/utils/game-landings";
import { Copy } from "@lucide/vue";
import { playMode } from "@/shared/play-modes";

defineProps<{ game: GameLanding }>();

const serverIP = COOKIE_BUILD_SERVER_IP;
const bedrockPort = COOKIE_BUILD_BEDROCK_PORT;
const { copy, localizePath } = useSiteLocale();
const { copyText } = useJoinActions("steps");
</script>

<style scoped>
.hero-lobby {
  background-image: url("/lobby-hero-960.webp");
}

@media (min-width: 768px) {
  .hero-lobby {
    background-image: url("/lobby-hero-1600.webp");
  }
}
</style>
