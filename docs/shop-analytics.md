# Consent-based site and shop analytics

`NUXT_PUBLIC_GA_MEASUREMENT_ID` defaults to empty. Set only the verified GA4 web-stream ID.
Only `cookie-build.com` and `www.cookie-build.com` can load or emit to the live stream. Local and preview hosts are disabled. DNT/GPC default to refusal when no current choice exists.
Before enabling it, turn off every Enhanced Measurement automatic event in the GA4 stream
(page views, outbound clicks, forms, search, scroll, downloads and video). This integration emits
explicit events only: automatic outbound/form capture could otherwise include a checkout URL or
recipient search. Advertising signals and automatic page views are disabled in the tag configuration.

Google's basic consent mode is used: the tag is not loaded and no events are queued before permission.
Decline and Allow have equal prominence; footer preferences allow withdrawal. The first-party choice
expires after 180 days; GA cookie expiry is also limited to 180 days without renewal on visits.
The expanded site-wide scope uses `cb_analytics_consent_v2`: previous shop-only permission is not reused, while an existing refusal is preserved. Withdrawal disables the tag, updates consent and removes GA cookies for this
site. If withdrawal happens while the tag is still loading, pending events are discarded and its script is detached. Previously sent measurements are not retroactively removed by withdrawing permission.

| Event | Trigger | Allowed business fields |
| --- | --- | --- |
| `page_view` | Initial public page and SPA path navigation after consent | bounded page category, site language, source group |
| `join_cta_view` | At least half the control is visible with its visible centre unobstructed, once per placement and edition on this route | placement, edition |
| `join_guide_open` | Open a connection guide or dialog | placement when available |
| `server_address_copy` | Clipboard request for the server address, followed by its result. Port copies are excluded | placement, outcome (attempt/success/failure) |
| `bedrock_server_add` | Click the Minecraft link | placement, edition |
| `gallery_play` | Open the game guide or click a join control from a public build | placement and edition when available |
| `gallery_like` | API reports this build liked | outcome (success) |
| `gallery_share` | External share link clicked or copy/native share resolved | outcome (attempt/success/failure) |
| `invite_preview` | Preview visible under the same conditions as the join controls | public page context only |
| `invite_share` | Native share resolved or copy completed | outcome (success/failure) |
| `invite_calendar` | Click on local calendar download | public page context only |
| `discord_open` | Click home Discord link | same public page context |
| `shop_entry` | Click header/footer/home shop link | same public page context |
| `shop_view` | Mounted shop page with consent, once per mount | none |
| `free_effect_click` | Free-offer CTA | source: home/shop; fixed free item ID |
| `recipient_selected` | Existing recipient chosen | edition: java/bedrock |
| `player_link_success` | Player-link request confirmed | none |
| `begin_checkout` | Checkout creation request confirmed | canonical product, category, price, EUR, quantity 1 |
| `portal_open` | Billing portal creation request confirmed | none |

Shop events retain their fixed `/shop` page location. Site events use allowlisted public paths. News, builds and maps become `/updates/article`, `/builds/detail` and `/maps/detail`. Admin, account, checkout and arbitrary paths do not generate page views. All events use an empty referrer and fixed titles. Public route changes also set these sanitized fields globally for any automatic engagement context. Source groups (direct/internal/google/bing/duckduckgo/discord/social/directory/other) are classified locally from the document referrer; neither its hostname nor URL is exported. Query strings, hashes and UTM values are never captured. Source groups describe the current document entry, not a reconstructed cross-device acquisition journey.

Caller objects are never forwarded:
names, player UUIDs, linking codes, recipient searches, order/session references, URLs and email are
excluded. There is no `purchase` event on the Stripe return page. Revenue and completed purchases
must use confirmed payment records, not these browser actions; a future GA purchase integration
needs explicit consent propagation and transaction deduplication first.

Consent-based funnel counts are incomplete by design. Compare them with operational/payment counts
in Grafana without treating unconsented sessions or blocked tags as failed conversions.

Official references:
- https://developers.google.com/tag-platform/security/concepts/consent-mode
- https://developers.google.com/tag-platform/gtagjs/reference
- https://developers.google.com/analytics/devguides/collection/ga4/ecommerce

Keep Enhanced Measurement disabled in GA4. Register `page_group`, `site_language`, `traffic_source_group`, `placement`, `outcome` and `device_group` as event-scoped dimensions. Device group is a pointer-type approximation (coarse → mobile, otherwise desktop). Existing `source` and `edition` shop dimensions remain unchanged.

Start a new baseline at the production cutover and exclude the transition day in daily reports. Filter `server_address_copy` to `outcome = success`. Older home-page events included clipboard refusals because that handler ignored the copy result. Older game-page handlers did check the result. Keep the two historical surfaces separate and treat old home-page counts as attempts of unknown outcome. A raw count after cutover combines attempts and outcomes. Compare successes with attempts for clipboard reliability and with visible controls for engagement. Server joins and returns need separate game-side counts. Likewise, a click on a Minecraft link, a calendar download or a successful share cannot confirm an app launch, an import or a recipient. Neither a gallery code nor an invitation date is exported.
