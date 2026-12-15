import { getQuery, setHeader } from "h3";
import { optionalGalleryIdentity } from "../../buildbattle/identity";
import { parseGalleryListQuery } from "../../buildbattle/query";
import { bestOfRewardsEnabled } from "../../services/buildbattle-bestof";
import { listGalleryBuilds } from "../../services/buildbattle-gallery";

/** GET /api/builds?sort=top|recent&period=week|previous|month|all&limit=24&cursor=&player=&locale= */
export default defineEventHandler(async (event) => {
  const params = getQuery(event);
  const query = parseGalleryListQuery(params);
  const personal = params.mine === "1";
  setHeader(event, "Cache-Control", personal ? "private, no-store" : "public, max-age=30, stale-while-revalidate=120");
  const identity = personal ? await optionalGalleryIdentity(event) : null;
  const data = await listGalleryBuilds(query, new Date(), identity?.key);
  return { data: { ...data, weeklyRewardsEnabled: bestOfRewardsEnabled() } };
});
