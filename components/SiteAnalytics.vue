<template><span hidden aria-hidden="true"></span></template>
<script setup lang="ts">
import { analyticsPage, type Placement } from "@/utils/site-analytics";

const route = useRoute();
const analytics = useShopAnalytics();
const seen = new Set<string>();
let observer: IntersectionObserver | undefined;
let mutations: MutationObserver | undefined;
let path = "";

function disconnect() {
  observer?.disconnect();
  mutations?.disconnect();
  document.removeEventListener("visibilitychange", observe);
}

function observe() {
  disconnect();
  const currentPath = route.path;
  if (path !== currentPath) {
    path = currentPath;
    seen.clear();
  }
  if (!analytics.enabled || analytics.consent.value !== "granted" || !analyticsPage(path)) return;
  document.addEventListener("visibilitychange", observe);
  if (document.hidden) return;
  if (!seen.has("page") && analytics.trackSite("page_view", currentPath)) seen.add("page");
  if (!("IntersectionObserver" in window)) return;

  // A rendered button may still be outside the viewport or behind a dialog.
  const scan = () => {
    observer?.disconnect();
    for (const element of document.querySelectorAll<HTMLElement>("[data-join-cta], [data-invite-preview]")) {
      observer?.observe(element);
    }
  };
  observer = new IntersectionObserver((entries) => {
    if (document.hidden || currentPath !== route.path) return;
    for (const { target, intersectionRatio, intersectionRect } of entries) {
      if (intersectionRatio < 0.5 || !(target instanceof HTMLElement) || !target.isConnected) continue;
      const { x, y, width, height } = intersectionRect;
      if (!target.contains(document.elementFromPoint(x + width / 2, y + height / 2))) continue;
      const preview = target.hasAttribute("data-invite-preview");
      const placement = target.dataset.joinCta as Placement;
      const edition = target.dataset.edition === "bedrock" ? "bedrock" : "java";
      const key = preview ? "preview" : placement + "-" + edition;
      if (seen.has(key)) continue;
      const sent = preview
        ? analytics.trackSite("invite_preview", currentPath)
        : analytics.trackSite("join_cta_view", currentPath, { placement, edition });
      if (sent) seen.add(key);
    }
  }, { threshold: 0.5 });
  scan();
  // Only react to mounted buttons, dialogs, consent sheets and route changes.
  mutations = new MutationObserver((changes) => {
    if (changes.some((change) => [...change.addedNodes, ...change.removedNodes].some((node) => node instanceof Element))) scan();
  });
  mutations.observe(document.body, { childList: true, subtree: true });
}

onMounted(() => {
  observe();
  watch([() => route.path, analytics.consent], observe, { flush: "post" });
});
onBeforeUnmount(disconnect);
</script>
