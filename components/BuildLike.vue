<template>
  <div class="relative z-10 shrink-0">
    <button type="button" class="inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 font-bold transition-colors hover:border-rose-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 motion-reduce:transition-none"
            :class="liked ? 'border-rose-500 bg-rose-700 text-white' : 'border-zinc-700 bg-zinc-950 text-rose-200'"
            :aria-pressed="liked" :aria-label="label" :disabled="busy" @click="toggle">
      <Heart class="h-5 w-5" :class="liked ? 'fill-white' : 'text-rose-400'" aria-hidden="true" />
      <span aria-hidden="true">{{ formatNumber(count) }}</span>
    </button>
    <p v-if="failed" role="alert" class="mt-2 max-w-32 text-sm text-red-300">{{ copy.detail.likeError }}</p>
  </div>
</template>

<script setup lang="ts">
import { Heart } from "@lucide/vue";
import type { BuildSummary } from "@/utils/build-gallery";

const props = defineProps<{ build: BuildSummary }>();
const api = useBuildApi();
const { track } = useSiteAnalytics();
const { copy, formatLikes, formatNumber } = useBuildGalleryCopy();
// Serialize initial writes: two parallel first likes must not issue different anonymous cookies.
const busy = useState("gallery-like-pending", () => false);
const failed = ref(false);
const liked = ref(props.build.liked ?? false);
const count = ref(props.build.likeCount);
const label = computed(() => (liked.value ? copy.value.detail.unlike : copy.value.detail.like)
  + " · " + props.build.theme + " · " + formatLikes(count.value));
watch(() => props.build, (build) => {
  liked.value = build.liked ?? false;
  count.value = build.likeCount;
  failed.value = false;
});

async function toggle() {
  if (busy.value) return;
  const previous = { liked: liked.value, count: count.value };
  const id = props.build.shortCode;
  const next = !liked.value;
  busy.value = true;
  failed.value = false;
  liked.value = next;
  count.value = Math.max(0, previous.count + (next ? 1 : -1));
  try {
    const result = await api.setLiked(id, next, previous.count);
    if (result.liked) track("gallery_like", { outcome: "success" });
    if (props.build.shortCode !== id) return;
    liked.value = result.liked;
    count.value = result.likeCount;
  } catch {
    if (props.build.shortCode !== id) return;
    liked.value = previous.liked;
    count.value = previous.count;
    failed.value = true;
  } finally {
    busy.value = false;
  }
}
</script>
