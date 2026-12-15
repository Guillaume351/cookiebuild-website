<template>
  <div class="grid gap-3 text-left" :class="queue ? 'md:grid-cols-3' : 'sm:grid-cols-2'">
    <NuxtLink v-for="choice in choices" :key="choice.mode" :to="localizePath(playModes[choice.mode].path)"
              class="group flex min-w-0 items-center gap-4 rounded-2xl border border-orange-300/20 bg-zinc-950/90 p-4 text-white hover:border-orange-300 sm:p-5">
      <img :src="playModes[choice.mode].icon" alt="" width="42" height="42" class="shrink-0" />
      <span class="min-w-0">
        <span class="block text-lg font-black text-white group-hover:text-orange-200">{{ playModes[choice.mode].name }} →</span>
        <span class="mt-0.5 block text-sm text-zinc-300">{{ choice.text }}</span>
      </span>
    </NuxtLink>
  </div>
</template>
<script setup lang="ts">
import { playModes, QUEUE_MAX_AGE_MS, type PlayMode, type WaitingRoom } from "@/shared/play-modes";

const play = usePlayCopy();
const { localizePath } = useSiteLocale();
const { data, refresh, pending, error } = useFetch<{ data: WaitingRoom | null }>("/api/queue", { server: false });
const now = ref(Date.now());
const queue = computed(() => {
  const row = data.value?.data;
  if (!row || error.value) return null;
  const age = now.value - Date.parse(row.observedAt);
  return age >= 0 && age < QUEUE_MAX_AGE_MS ? row : null;
});
const choices = computed(() => {
  const items: { mode: PlayMode; text: string }[] = [
    { mode: "buildbattles", text: play.value.solo + " · 3 min" },
    { mode: "skyblock", text: play.value.resume },
  ];
  if (queue.value && queue.value.mode !== "buildbattles") {
    items.push({ mode: queue.value.mode, text: play.value.waiting + " · " + queue.value.waiting + "/" + queue.value.minimum });
  }
  return items;
});
let timer: ReturnType<typeof setInterval> | undefined;
function poll() {
  now.value = Date.now();
  if (!document.hidden && !pending.value) void refresh();
}
onMounted(() => {
  document.addEventListener("visibilitychange", poll);
  let ticks = 0;
  timer = setInterval(() => {
    now.value = Date.now();
    if (++ticks % 8 === 0) poll();
  }, 1000);
});
onBeforeUnmount(() => {
  clearInterval(timer);
  document.removeEventListener("visibilitychange", poll);
});
</script>
