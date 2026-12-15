<template>
  <div class="space-y-3">
    <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <a :href="BEDROCK_ADD_SERVER_URL" :data-join-cta="placement" data-edition="bedrock" @click="addBedrock"
         class="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-center font-black text-zinc-950 hover:bg-emerald-300 focus-visible:outline focus-visible:outline-offset-4">
        <Gamepad2 class="h-5 w-5 shrink-0" aria-hidden="true" />{{ play.add }}
      </a>
      <button type="button" :data-join-cta="placement" data-edition="java" @click="copyText(SERVER_ADDRESS, copy.common.serverAddress)"
              class="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-zinc-900/80 px-5 py-3 text-center font-bold text-white hover:bg-zinc-800 focus-visible:outline focus-visible:outline-offset-4">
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
