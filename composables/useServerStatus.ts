import { recentStatus, STATUS_EXPIRY_MS, STATUS_REFRESH_MS, type ServerStatus } from "@/utils/status-freshness";

// The join controls and localized HTML must never have to wait for a game probe.
export function useServerStatus() {
  const status = shallowRef<ServerStatus | null>(null);
  const pending = ref(true);
  let request: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let nextCheck = 0;
  let disposed = false;

  function update() {
    clearTimeout(timer);
    if (disposed || document.hidden) return;
    const now = Date.now();
    if (!recentStatus(status.value, now)) status.value = null;
    if (!request && now >= nextCheck) {
      void refresh();
      return;
    }
    // An in-flight request may outlive the previous reading.
    const expiry = status.value && Date.parse(status.value.checkedAt) + STATUS_EXPIRY_MS;
    const due = request ? expiry : Math.min(nextCheck, expiry ?? nextCheck);
    if (due != null) timer = setTimeout(update, Math.max(1, due - now));
  }

  async function refresh() {
    if (request || disposed || document.hidden) return;
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 6_000);
    request = controller;
    pending.value = true;
    update();
    try {
      const result = await $fetch<ServerStatus>("/api/server-status", {
        signal: controller.signal, retry: 0, cache: "no-store",
      });
      if (!disposed) status.value = recentStatus(result, Date.now()) ? result : null;
    } catch {
      status.value = null;
    } finally {
      clearTimeout(deadline);
      request = undefined;
      pending.value = false;
      const now = Date.now();
      const checked = status.value ? Date.parse(status.value.checkedAt) : now;
      // Avoid immediate retries if an intermediary returns an already old reading.
      nextCheck = Math.max(now + 5_000, Math.min(checked, now) + STATUS_REFRESH_MS);
      update();
    }
  }

  onMounted(() => {
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    update();
  });
  onBeforeUnmount(() => {
    disposed = true;
    clearTimeout(timer);
    request?.abort();
    document.removeEventListener("visibilitychange", update);
    window.removeEventListener("pageshow", update);
  });
  return { status, pending, refresh };
}
