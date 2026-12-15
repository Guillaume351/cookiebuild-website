<template>
  <nav class="fixed top-0 left-0 right-0 z-50 bg-black/40 backdrop-blur-md">
    <div
      class="container mx-auto flex items-center justify-between px-4 py-3"
    >
      <div class="flex items-center">
        <NuxtLink :to="localizePath('/')" class="flex items-center">
          <img
            src="/cookie-build-mark.png"
            alt=""
            width="40"
            height="40"
            class="mr-3 h-10 w-10 rounded-xl"
          />
          <span class="text-xl font-bold text-white">Cookie Build</span>
          <span v-if="seasonalTheme === 'halloween'" aria-hidden="true" class="ml-2 text-lg leading-none">🎃</span>
          <span v-if="seasonalTheme === 'christmas'" aria-hidden="true" class="ml-2 text-lg leading-none">❄️</span>
        </NuxtLink>
      </div>
      <div class="hidden items-center space-x-4 text-sm xl:flex">
        <NuxtLink :to="localizePath('/')" class="text-white hover:text-gray-300 transition-colors">{{ copy.navigation.home }}</NuxtLink>
        <NuxtLink :to="localizePath('/games')" class="text-white hover:text-gray-300 transition-colors">{{ copy.navigation.games }}</NuxtLink>
        <NuxtLink :to="localizePath('/maps')" class="text-white hover:text-gray-300 transition-colors">{{ copy.navigation.maps }}</NuxtLink>
        <NuxtLink :to="localizePath('/builds')" class="text-white hover:text-gray-300 transition-colors">{{ copy.navigation.builds }}</NuxtLink>
        <NuxtLink :to="localizePath('/player-stats')" class="text-white hover:text-gray-300 transition-colors"
          >{{ copy.navigation.playerStats }}</NuxtLink
        >
        <NuxtLink :to="localizePath('/updates')" class="text-white hover:text-gray-300 transition-colors">{{ copy.navigation.updates }}</NuxtLink>
        <NuxtLink :to="localizePath('/shop')" @click="siteAnalytics.track('shop_entry')" class="text-white hover:text-gray-300 transition-colors">{{ copy.navigation.shop }}</NuxtLink>
        <NuxtLink :to="localizePath('/status')" class="text-white hover:text-gray-300 transition-colors">{{ copy.navigation.status }}</NuxtLink>
        <a :href="DISCORD_INVITE_URL" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600/90 px-3 py-2 font-bold text-white transition-colors hover:bg-indigo-500" @click="siteAnalytics.track('discord_open')">
          <MessageCircle class="h-4 w-4" aria-hidden="true" />
          {{ copy.navigation.discord }}
        </a>
        <label class="relative">
          <span class="sr-only">{{ copy.navigation.language }}</span>
          <select
            :value="locale.code"
            class="min-h-10 rounded-lg border border-white/15 bg-zinc-950/90 px-3 pr-8 text-sm font-bold text-white outline-none ring-orange-400 focus:ring-2"
            :aria-label="copy.navigation.language"
            @change="changeLanguage"
          >
            <option v-for="language in SITE_LOCALES" :key="language.code" :value="language.code" :selected="language.code === locale.code">
              {{ language.nativeLabel }}
            </option>
          </select>
        </label>
      </div>
      <button
        type="button"
        class="rounded-lg border border-white/15 p-2 text-white transition-colors hover:bg-white/10 xl:hidden"
        :aria-expanded="mobileMenuOpen"
        aria-controls="mobile-navigation"
        :aria-label="copy.navigation.toggle"
        @click="mobileMenuOpen = !mobileMenuOpen"
      >
        <X v-if="mobileMenuOpen" class="h-5 w-5" aria-hidden="true" />
        <Menu v-else class="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
    <div
      v-if="mobileMenuOpen"
      id="mobile-navigation"
      class="border-t border-white/10 bg-zinc-950/95 px-4 py-3 xl:hidden"
    >
      <div class="container mx-auto flex flex-col gap-1">
        <NuxtLink
          :to="localizePath('/')"
          class="rounded-lg px-3 py-3 text-white hover:bg-white/10"
          @click="mobileMenuOpen = false"
        >
          {{ copy.navigation.home }}
        </NuxtLink>
        <NuxtLink
          :to="localizePath('/games')"
          class="rounded-lg px-3 py-3 text-white hover:bg-white/10"
          @click="mobileMenuOpen = false"
        >
          {{ copy.navigation.games }}
        </NuxtLink>
        <NuxtLink :to="localizePath('/maps')" class="rounded-lg px-3 py-3 text-white hover:bg-white/10" @click="mobileMenuOpen = false">{{ copy.navigation.maps }}</NuxtLink>
        <NuxtLink :to="localizePath('/builds')" class="rounded-lg px-3 py-3 text-white hover:bg-white/10" @click="mobileMenuOpen = false">{{ copy.navigation.builds }}</NuxtLink>
        <NuxtLink
          :to="localizePath('/player-stats')"
          class="rounded-lg px-3 py-3 text-white hover:bg-white/10"
          @click="mobileMenuOpen = false"
        >
          {{ copy.navigation.playerStats }}
        </NuxtLink>
        <NuxtLink
          :to="localizePath('/updates')"
          class="rounded-lg px-3 py-3 text-white hover:bg-white/10"
          @click="mobileMenuOpen = false"
        >
          {{ copy.navigation.updates }}
        </NuxtLink>
        <NuxtLink :to="localizePath('/shop')" @click="siteAnalytics.track('shop_entry'); mobileMenuOpen = false" class="rounded-lg px-3 py-3 text-white hover:bg-white/10">{{ copy.navigation.shop }}</NuxtLink>
        <NuxtLink
          :to="localizePath('/status')"
          class="rounded-lg px-3 py-3 text-white hover:bg-white/10"
          @click="mobileMenuOpen = false"
        >
          {{ copy.navigation.status }}
        </NuxtLink>
        <a :href="DISCORD_INVITE_URL" target="_blank" rel="noopener" class="rounded-lg px-3 py-3 font-bold text-indigo-200 hover:bg-white/10" @click="siteAnalytics.track('discord_open'); mobileMenuOpen = false">
          {{ copy.navigation.discord }}
        </a>
        <label class="mt-2 border-t border-white/10 pt-3">
          <span class="mb-2 block px-3 text-xs font-bold uppercase tracking-wider text-zinc-400">{{ copy.navigation.language }}</span>
          <select
            :value="locale.code"
            class="min-h-11 w-full rounded-lg border border-white/15 bg-zinc-900 px-3 text-white outline-none ring-orange-400 focus:ring-2"
            :aria-label="copy.navigation.language"
            @change="changeLanguage"
          >
            <option v-for="language in SITE_LOCALES" :key="language.code" :value="language.code" :selected="language.code === locale.code">
              {{ language.nativeLabel }}
            </option>
          </select>
        </label>
      </div>
    </div>
    <div
      v-if="seasonalTheme === 'halloween'"
      aria-hidden="true"
      class="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-purple-600/80 via-orange-500 to-purple-600/80"
    />
    <div
      v-if="seasonalTheme === 'christmas'"
      aria-hidden="true"
      class="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-red-600/80 via-amber-200 to-emerald-600/80"
    />
  </nav>
</template>

<script setup lang="ts">
import { Menu, MessageCircle, X } from "@lucide/vue";
import { DISCORD_INVITE_URL } from "@/utils/site-links";
import { SITE_LOCALES, type SiteLocaleCode } from "@/utils/site-locales";

const siteAnalytics = useSiteAnalytics();
const mobileMenuOpen = ref(false);
const route = useRoute();
const { locale, copy, localizePath, switchLocalePath } = useSiteLocale();
const { theme: seasonalTheme } = useSeasonalTheme();

const changeLanguage = async (event: Event) => {
  const code = (event.target as HTMLSelectElement).value as SiteLocaleCode;
  const target = switchLocalePath(code);
  mobileMenuOpen.value = false;
  if (target === route.fullPath) return;
  // A full document navigation guarantees that Nuxt resolves the translated
  // route and refreshes every SSR SEO signal, even when two URLs are aliases
  // of the same page record.
  await navigateTo(target, { external: true });
};
</script>
