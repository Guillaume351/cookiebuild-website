<template>
  <div class="flex flex-col gap-3">
    <slot name="intro" />
    <div class="join-buttons order-first flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3 md:order-none">
      <a :href="BEDROCK_ADD_SERVER_URL" :data-join-cta="placement" data-edition="bedrock" @click="addBedrock"
         class="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-2 py-2 text-center text-[15px] font-black text-zinc-950 hover:bg-emerald-300 focus-visible:outline focus-visible:outline-offset-4 sm:px-5 sm:py-3 sm:text-base">
        <Gamepad2 class="h-5 w-5 shrink-0" aria-hidden="true" />{{ play.add }}
      </a>
      <button type="button" :data-join-cta="placement" data-edition="java" @click="copyText(SERVER_ADDRESS, copy.common.serverAddress)"
              class="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-zinc-900/80 px-2 py-2 text-center text-[15px] font-bold text-white hover:bg-zinc-800 focus-visible:outline focus-visible:outline-offset-4 sm:px-5 sm:py-3 sm:text-base">
        <Copy class="h-5 w-5 shrink-0" aria-hidden="true" />{{ play.copy }}
      </button>
    </div>
    <p class="text-sm text-zinc-200">
      <code class="select-all font-bold text-white">{{ SERVER_ADDRESS }}</code>
      <span class="inline-block"> · {{ copy.common.bedrockPort }} <code class="select-all">{{ BEDROCK_PORT }}</code></span>
    </p>
    <div class="flex flex-wrap gap-x-6 text-sm font-bold text-orange-200">
      <NuxtLink :to="localizePath('/join')" class="inline-flex min-h-10 items-center underline underline-offset-4 hover:text-white" @click="guide">
        {{ play.guide }} →
      </NuxtLink>
      <NuxtLink v-if="mode" :to="localizePath(invitePath(mode))" class="inline-flex min-h-10 items-center gap-2 hover:text-white">
        <UserPlus class="h-4 w-4" aria-hidden="true" />{{ play.invite }}
      </NuxtLink>
    </div>
  </div>
</template>
<script setup lang="ts">
import { Copy, Gamepad2, UserPlus } from "@lucide/vue";
import { BEDROCK_ADD_SERVER_URL, SERVER_ADDRESS, BEDROCK_PORT } from "@/utils/site-links";
import type { PlayMode } from "@/shared/play-modes";
import type { Placement } from "@/utils/site-analytics";
import { invitePath } from "@/utils/invitation";

const props = defineProps<{ placement: Placement; mode?: PlayMode }>();
const { copy, localizePath } = useSiteLocale();
const play = usePlayCopy();
const { copyText, addBedrock, guide } = useJoinActions(props.placement);
</script>

<style scoped>
/* Keep both actions in reach above the consent panel on short phones. */
@media (max-height: 41rem) and (max-width: 40rem) {
  .join-buttons {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .join-buttons > :is(a, button) {
    padding: 0.375rem;
    font-size: 0.875rem;
    line-height: 1.125rem;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }
}
@media (max-height: 41rem) and (max-width: 26rem) {
  .join-buttons :deep(svg) {
    display: none;
  }
}
</style>
