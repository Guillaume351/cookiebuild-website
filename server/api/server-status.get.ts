import { currentServerStatus } from "../utils/current-server-status";

export default defineEventHandler(async (event) => {
  setHeader(event, "Cache-Control", "no-store");
  const status = await currentServerStatus();
  return {
    ...status,
    // Both editions share a network. Summing them would count players twice.
    players: Math.max(status.java.players, status.bedrock.players),
  };
});
