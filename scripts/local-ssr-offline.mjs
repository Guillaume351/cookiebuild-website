// The SSR test exercises the unavailable-status fallback without contacting live game servers.
const fetchLocal = globalThis.fetch;
globalThis.fetch = async (input, ...options) => {
  const request = input instanceof Request ? input.url : String(input);
  const target = new URL(request, "http://127.0.0.1");
  if (target.hostname !== "127.0.0.1" && target.hostname !== "localhost" && target.hostname !== "[::1]") {
    throw new Error("External fetch disabled for local SSR checks");
  }
  return fetchLocal(input, ...options);
};
