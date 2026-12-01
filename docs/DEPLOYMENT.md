# Cloudflare Workers deployment — static Astro

The Cloudflare project associated with this repository is a **Worker** named `insightmedicolegal`, not a Pages project. The site is fully static: no SSR or Astro Cloudflare adapter required.

## Why the first deployment failed
On 2 November 2026, `npm run build` succeeded and generated `dist/`. Then `npx wrangler deploy` ran without a Wrangler configuration file, detected Astro and attempted automatic `astro add cloudflare` setup. That process failed with `Missing file or directory: public/.assetsignore`. This is an unnecessary auto-configuration path for a static Astro website.

The fix is the committed [wrangler.jsonc](../wrangler.jsonc):

```json
{
  "name": "insightmedicolegal",
  "compatibility_date": "2026-11-02",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page"
  }
}
```

Wrangler reads that config and directly uploads `dist/` as static Worker assets. **Do not run `astro add cloudflare` for this project unless deliberately switching to SSR.** The custom `src/pages/404.astro` generates the required 404 page.

## Cloudflare settings
- Project type: Workers / Workers Builds with Git integration.
- Worker name: `insightmedicolegal`.
- Repository: `joshfrasershaw/insightmedicolegal`.
- Production branch: `main` (only approved releases).
- Node version: 24.
- Build command: `npm run build` (Bun can install dependencies in the environment).
- Deploy command: `npx wrangler deploy`.
- Assets directory: `./dist` (specified in `wrangler.jsonc`).
- Root directory: repository root.

## Local
```bash
npm install
npm run check
npm run build
npm run preview
npm run preview:cloudflare
```

`npm run deploy` performs an Astro build followed by deployment. Only use it once you intend to deploy to the connected Cloudflare account.

## Release safeguards

- Production domain: https://insightmedicolegal.co.uk.
- Set `PUBLIC_SITE_READY=true` in **production build variables** in Workers Builds, not just runtime bindings. Leave it unset in preview builds.
- Run `npm run build && npm run test:seo` with that same variable for production. CI tests both staging and production.
- The build generates robots.txt and sitemap.xml; the latter lists public canonical routes and excludes the 404.
- Preview HTML retains noindex. Production assets must not be publicly served on staging hostnames: restrict or disable the production workers.dev and preview URLs in Cloudflare as appropriate.
- Configure a permanent www-to-apex redirect in Cloudflare preserving path and query; static _redirects handles documented historical paths.
- Verify deployed robots.txt, sitemap.xml, HTML directives, HTTP headers, redirects and email delivery before final handover.
- Do not commit secrets or sensitive medical records.

Current references:
https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/
https://developers.cloudflare.com/workers/static-assets/
