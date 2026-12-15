import { currentServerStatus } from "../../../utils/current-server-status";

export default defineEventHandler(async (event) => {
  setHeader(event, "Cache-Control", "no-store");
  return { data: await currentServerStatus() };
});
