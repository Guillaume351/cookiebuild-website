import type { Placement } from "@/utils/site-analytics";
import { SERVER_ADDRESS } from "@/utils/site-links";

export function useJoinActions(placement: Placement) {
  const { track } = useSiteAnalytics();
  const { copyToClipboard } = useCopyToast();

  async function copyText(value: string, label: string, at: Placement = placement) {
    if (value !== SERVER_ADDRESS) return copyToClipboard(value, label);
    if (at === "gallery") track("gallery_play", { placement: at, edition: "java" });
    track("server_address_copy", { placement: at, outcome: "attempt" });
    const copied = await copyToClipboard(value, label);
    track("server_address_copy", { placement: at, outcome: copied ? "success" : "failure" });
    return copied;
  }
  function addBedrock() {
    if (placement === "gallery") track("gallery_play", { placement, edition: "bedrock" });
    track("bedrock_server_add", { placement, edition: "bedrock" });
  }
  function guide() {
    track("join_guide_open", { placement });
  }
  return { copyText, addBedrock, guide };
}
