<template>
  <NuxtLink :to="localizePath(invitePath(mode, next?.startsAt))"
            class="inline-flex min-h-12 flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-orange-400/30 bg-orange-950/60 px-4 py-3 text-center text-sm text-orange-100 hover:border-orange-300">
    <CalendarDays class="h-5 w-5 shrink-0" aria-hidden="true" />
    <template v-if="next">
      <strong>{{ live(next) ? play.live : play.next }}</strong>
      <time :datetime="next.startsAt">{{ time(next) }}</time>
    </template>
    <strong class="text-orange-200">{{ play.invite }} →</strong>
  </NuxtLink>
</template>
<script setup lang="ts">
import { CalendarDays } from "@lucide/vue";
import { invitePath } from "@/utils/invitation";
import type { PlayMode } from "@/shared/play-modes";

withDefaults(defineProps<{ mode?: PlayMode }>(), { mode: "buildbattles" });
const play = usePlayCopy();
const { localizePath } = useSiteLocale();
const { next, time, live } = useCommunitySessions();
</script>
