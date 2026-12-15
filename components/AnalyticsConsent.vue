<template>
  <ClientOnly>
    <div v-if="analytics.enabled" class="consent-panel fixed inset-x-2 z-50 mx-auto max-w-lg sm:inset-x-3">
      <section v-if="analytics.consent.value === null || analytics.preferencesOpen.value" aria-labelledby="analytics-consent-title" class="consent-body overflow-y-auto overscroll-contain rounded-2xl border border-zinc-600 bg-zinc-950 p-3 text-white shadow-2xl sm:p-4">
        <div>
          <h2 id="analytics-consent-title" class="text-base font-bold leading-5">{{ consentCopy.title }}</h2>
          <p class="mt-1 text-sm leading-5 text-zinc-300 sm:mt-2 sm:leading-relaxed">{{ consentCopy.description }}</p>
          <NuxtLink :to="localizePath('/privacy')" class="mt-1 inline-flex min-h-6 items-center text-sm text-orange-300 underline sm:mt-2">{{ copy.footer.privacy }}</NuxtLink>
        </div>
        <div class="consent-actions mt-2 grid grid-cols-2 gap-2 sm:mt-4 sm:gap-3">
          <button type="button" class="min-h-11 rounded-lg border border-zinc-500 px-2 py-2 font-bold hover:bg-zinc-800 sm:px-4 sm:py-3" @click="analytics.setConsent('denied')">{{ consentCopy.decline }}</button>
          <button type="button" class="min-h-11 rounded-lg border border-zinc-500 px-2 py-2 font-bold hover:bg-zinc-800 sm:px-4 sm:py-3" @click="analytics.setConsent('granted')">{{ consentCopy.allow }}</button>
        </div>
      </section>
    </div>
  </ClientOnly>
</template>
<script setup lang="ts">
import { ANALYTICS_CONSENT_COPY } from "@/utils/analytics-consent-copy";
const analytics = useShopAnalytics();
const { locale, copy, localizePath } = useSiteLocale();
const consentCopy = computed(() => ANALYTICS_CONSENT_COPY[locale.value.code]);
</script>

<style scoped>
.consent-panel {
  bottom: max(0.5rem, env(safe-area-inset-bottom));
}
.consent-body {
  max-height: calc(100dvh - 1rem - env(safe-area-inset-bottom));
}
@media (min-width: 35rem) and (max-height: 28rem) {
  .consent-panel {
    max-width: 44rem;
  }
  .consent-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 9rem;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem;
  }
  .consent-actions {
    grid-template-columns: 1fr;
    margin-top: 0;
  }
}
</style>
