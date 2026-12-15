<template>
  <img v-if="path && !failed" :key="path" ref="image" :src="path" :alt="alt"
       width="1200" height="630" :loading="eager ? 'eager' : 'lazy'" decoding="async"
       class="h-full w-full object-cover" @error="failed = true" />
  <span v-else :role="alt ? 'img' : undefined" :aria-label="alt || undefined" :aria-hidden="!alt || undefined"
        class="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-950/60 to-stone-950 text-orange-300/70">
    <Boxes class="h-12 w-12" aria-hidden="true" />
  </span>
</template>

<script setup lang="ts">
import { Boxes } from "@lucide/vue";
import { buildPreviewPath } from "@/utils/build-gallery";

const props = defineProps<{ src?: string; alt: string; eager?: boolean }>();
const path = computed(() => buildPreviewPath(props.src));
const failed = ref(false);
const image = ref<HTMLImageElement>();
watch(path, () => { failed.value = false; });
onMounted(() => {
  // A fast error can precede hydration of a server-rendered image.
  if (image.value?.complete && !image.value.naturalWidth) failed.value = true;
});
</script>
