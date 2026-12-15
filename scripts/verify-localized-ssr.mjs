import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import net from "node:net";
import process from "node:process";

const origin = "https://www.cookie-build.com";
const localeContract = JSON.parse(await readFile(new URL("../contracts/locales-v1.json", import.meta.url), "utf8"));
const locales = localeContract.locales.map((locale) => ({
  code: locale.code,
  segment: locale.pathSegment,
  // SEO tags are language-only (the contract's regional languageTag is kept for the app).
  lang: locale.code,
}));

// Mirrors LOCALIZED_SLUGS in utils/site-locales.ts.
const localizedSlugs = { "/join": { fr: "/rejoindre" }, "/history": { fr: "/notre-histoire" }, "/builds": { fr: "/galerie" } };
const translateSlug = (path, locale) => {
  for (const [canonical, slugs] of Object.entries(localizedSlugs)) {
    const translated = slugs[locale.code];
    if (translated && (path === canonical || path.startsWith(`${canonical}/`))) return translated + path.slice(canonical.length);
  }
  return path;
};
const localize = (path, locale) => {
  const translated = translateSlug(path, locale);
  return locale.segment
    ? translated === "/" ? `/${locale.segment}` : `/${locale.segment}${translated}`
    : translated;
};

const getFreePort = () => new Promise((resolve, reject) => {
  const server = net.createServer();
  server.once("error", reject);
  server.listen(0, "127.0.0.1", () => {
    const address = server.address();
    server.close(() => resolve(address.port));
  });
});

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const externalOrigin = process.env.COOKIEBUILD_SSR_BASE_URL;
const port = externalOrigin ? null : await getFreePort();
const localOrigin = externalOrigin || `http://127.0.0.1:${port}`;
const server = externalOrigin ? null : spawn(process.execPath, ["--import", "./scripts/local-ssr-offline.mjs", ".output/server/index.mjs"], {
  cwd: process.cwd(),
  env: {
    ...process.env,
    HOST: "127.0.0.1",
    PORT: String(port),
    NUXT_DATABASE_URL: "postgresql://unused:unused@127.0.0.1:1/unused",
    COOKIEBUILD_BUILD_GALLERY_MOCK: "1",
    MOBILE_RETENTION_WORKER_ENABLED: "false",
    MOBILE_NOTIFICATION_WORKER_ENABLED: "false",
    MOBILE_SOIREE_COOKIE_ENABLED: "false",
    DISCORD_EVENTS_WEBHOOK_URL: "",
    BB_GALLERY_BESTOF_REWARDS_ENABLED: "false",
    STRIPE_SECRET_KEY: "",
  },
  stdio: ["ignore", "ignore", "pipe"],
});
let serverErrors = "";
server?.stderr.setEncoding("utf8").on("data", (chunk) => { serverErrors += chunk; });

try {
  let ready = false;
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(`${localOrigin}/sitemap.xml`);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      // The process is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert(ready, "Nuxt server did not become ready");

  const sitemapResponse = await fetch(`${localOrigin}/sitemap.xml`);
  const sitemap = await sitemapResponse.text();
  assert(sitemapResponse.status === 200, "sitemap did not return 200");
  assert(sitemapResponse.headers.get("content-type")?.includes("application/xml"), "sitemap content type is not XML");
  const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert(sitemapUrls.length === new Set(sitemapUrls).size, "sitemap has duplicate URLs");
  // Update articles are single-language: one canonical URL each, no alternates.
  const isArticle = (url) => /^(?:\/[a-z-]+)?\/updates\/(?!fat-king-preview$|nomad-wars-preview$)[a-z0-9-]+$/.test(new URL(url).pathname);
  const articleUrls = sitemapUrls.filter(isArticle);
  for (const url of articleUrls) {
    const route = new URL(url).pathname;
    const response = await fetch(`${localOrigin}${route}`);
    const html = await response.text();
    assert(response.status === 200, `${route}: expected 200, got ${response.status}`);
    assert(html.includes(`rel="canonical" href="${origin}${route}"`), `${route}: article canonical is not self`);
    assert(!html.includes("hreflang="), `${route}: single-language article must not declare hreflang`);
  }
  const paths = sitemapUrls.filter((url) => !isArticle(url)).map((url) => new URL(url).pathname).filter((path) =>
    !locales.some((locale) => locale.segment && (path === `/${locale.segment}` || path.startsWith(`/${locale.segment}/`))),
  );
  for (const required of ["/nomad-wars", "/fat-king", "/maps", "/maps/nomad-oasis", "/maps/fat-king-crown", "/updates/nomad-wars-preview", "/updates/fat-king-preview"]) {
    assert(paths.includes(required), `sitemap missing ${required}`);
  }
  let routeCount = 0;
  for (const path of [...paths, "/account/delete"]) {
    for (const locale of locales) {
      const route = localize(path, locale);
      const response = await fetch(`${localOrigin}${route}`);
      const html = await response.text();
      assert(response.status === 200, `${route}: expected 200, got ${response.status}`);
      assert(html.includes(`lang="${locale.lang}"`), `${route}: missing html lang ${locale.lang}`);
      assert(html.includes(`rel="canonical" href="${origin}${route}"`), `${route}: missing self canonical`);
      if (path === "/") {
        assert(!/<h3\b(?:(?!<\/h3>)[\s\S])*?<h[1-6]\b/i.test(html), `${route}: nested heading will break hydration`);
      }
      if (path === "/builds") {
        assert(!/<img\b[^>]*\bsrc="https:\/\/www\.cookie-build\.com\/api\/builds\//.test(html),
          `${route}: preview should stay on its own host`);
      }
      const sharingUrls = [...html.matchAll(/property="og:url" content="([^"]+)"/g)].map((match) => match[1]);
      assert(sharingUrls.length === 1 && sharingUrls[0] === `${origin}${route}`, `${route}: sharing URL points to the wrong page or is duplicated`);
      for (const alternate of locales) {
        const alternateRoute = localize(path, alternate);
        assert(
          html.includes(`hreflang="${alternate.lang}" href="${origin}${alternateRoute}"`),
          `${route}: missing ${alternate.lang} alternate`,
        );
      }
      assert(html.includes(`hreflang="x-default" href="${origin}${path}"`), `${route}: missing x-default`);
      assert(
        new RegExp(`<option value="${locale.code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}" selected>`).test(html),
        `${route}: current language option is not selected in SSR`,
      );
      const jsonLdBodies = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .map((match) => match[1].trim())
        .filter(Boolean);
      if (["/", "/games", "/bedwars", "/skyblock", "/build-battle", "/microbattles", "/pitchout", "/skywars", "/turfwars"].includes(path)) {
        assert(jsonLdBodies.length > 0, `${route}: JSON-LD is empty`);
      }
      for (const body of jsonLdBodies) JSON.parse(body);
      routeCount += 1;
    }
  }

  for (const locale of locales) {
    const route = localize("/invite", locale);
    const response = await fetch(`${localOrigin}${route}?game=skyblock&at=2020-04-04T19:00:00Z`);
    const html = await response.text();
    assert(response.status === 200, `${route}: expected a working invitation`);
    assert(html.includes('name="robots" content="noindex, follow"'), `${route}: not excluded from indexing`);
    assert(html.includes('data-join-cta="invite"') && html.includes('minecraft://?addExternalServer'), `${route}: missing join actions`);
    assert(/<h1[^>]*>Skyblock<\/h1>/.test(html), `${route}: missing selected mode`);
    assert(!html.includes("DTSTART%3A20200404T190000Z"), `${route}: expired date produced a calendar`);
    assert(!sitemapUrls.includes(origin + route), `${route}: invitations must not be in the sitemap`);
    routeCount += 1;
  }
  // Verify direct Nitro compression locally. Reverse proxies may renegotiate it.
  if (["127.0.0.1", "localhost", "[::1]"].includes(new URL(localOrigin).hostname)) {
    for (const encoding of ["gzip", "br"]) {
      const response = await fetch(`${localOrigin}/fr`, { headers: { accept: "text/html", "accept-encoding": encoding } });
      assert(response.status === 200, `/fr: expected 200 for ${encoding}`);
      assert(response.headers.get("content-encoding") === encoding, `/fr: missing ${encoding} compression`);
      assert((await response.text()).includes('lang="fr"'), `/fr: unreadable HTML for ${encoding}`);
    }
  }
  const missing = await fetch(`${localOrigin}/bg/not-a-cookie-build-page`);
  assert(missing.status === 404, `localized catch-all expected 404, got ${missing.status}`);

  const missingBuilds = [
    { route: "/builds/null", title: "This page could not be found" },
    { route: "/fr/galerie/null", title: "Cette page est introuvable" },
    { route: "/fr/galerie/null/embed", title: "Cette page est introuvable" },
  ];
  for (const { route, title } of missingBuilds) for (const encoding of ["identity", "gzip", "br"]) {
    const response = await fetch(`${localOrigin}${route}`, { headers: { accept: "text/html", "accept-encoding": encoding } });
    assert(response.status === 404, `${route}: expected 404, got ${response.status}`);
    assert(response.headers.get("content-type")?.includes("text/html"), `${route}: expected an HTML error page`);
    assert((await response.text()).includes(`<title>${title} | Cookie Build</title>`), `${route}: missing localized 404 page for ${encoding}`);
  }

  const localizedUrlCount = paths.length * locales.length;
  assert(sitemapUrls.length === localizedUrlCount + articleUrls.length, `sitemap must contain ${localizedUrlCount} localized URLs plus ${articleUrls.length} articles`);
  for (const path of paths) for (const locale of locales) {
    assert(sitemapUrls.includes(origin + localize(path, locale)), `sitemap missing ${localize(path, locale)}`);
  }
  for (const locale of locales) {
    assert((sitemap.match(new RegExp(`hreflang="${locale.lang}"`, "g")) || []).length === localizedUrlCount, `sitemap ${locale.lang} alternate count mismatch`);
  }
  assert((sitemap.match(/hreflang="x-default"/g) || []).length === localizedUrlCount, "sitemap x-default count mismatch");
  const mobileAgents = [
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36",
  ];
  for (const ua of mobileAgents) for (const path of ["/fr/nomad-wars", "/fr/fat-king", "/pt-br/maps/nomad-oasis", "/de/updates/fat-king-preview"]) {
    const url = `${localOrigin}${path}?utm_source=friend`;
    const response = await fetch(url, { redirect: "manual", headers: { "user-agent": ua, "accept-language": "en-US,en;q=0.9", cookie: "i18n_redirected=en" } });
    const html = await response.text();
    assert(response.status === 200 && response.headers.get("location") === null, `${path}: mobile redirect`);
    assert(html.includes(`property="og:url" content="${origin}${path}"`), `${path}: mobile sharing URL`);
  }

  if (server) {
    const requestErrors = serverErrors.split("\n").filter((line) => line.includes("[request error]"));
    for (const { route } of missingBuilds) {
      assert(!requestErrors.some((line) => line.includes(route)), `${route}: an expected 404 was logged as a request error`);
    }
  }
  process.stdout.write(`Localized SSR verified: ${routeCount} routes, ${1 + missingBuilds.length} 404s, ${localizedUrlCount} sitemap URLs.\n`);
} finally {
  server?.kill("SIGTERM");
}
