import { fetchMobileServerStatus, withFreshModes } from "../services/mobile-status";

// Both public formats describe the same network. Only cache the shared data
// on the server. An expired entry must not be sent to the first visitor
// after a quiet period while a background request renews it.
const cachedStatus = defineCachedFunction(fetchMobileServerStatus, {
  name: "cookie-build-network-status-v2",
  maxAge: 30,
  swr: false,
});

export async function currentServerStatus() {
  const snapshot = await cachedStatus();
  return withFreshModes(snapshot, Date.now());
}
