# Implementation log

## Bootstrap — 2 November 2026
- Created a dedicated GitHub repository for Insight Medicolegal, separate from joshfrasershaw/insight.
- Added Codex agent instructions, approved design specification, route list, image sources, Cloudflare setup and QA criteria.
- Added a minimal Astro static-site scaffold to be completed by Codex.

## Deployment fix — 2 November 2026
- First Cloudflare build succeeded but Wrangler automatic Astro configuration failed with `Missing file or directory: public/.assetsignore`.
- Added explicit `wrangler.jsonc` for static assets served from `./dist` through Worker `insightmedicolegal`, bypassing Astro adapter auto-setup.
- Added a small custom Astro 404 and configured `not_found_handling: "404-page"`.
- Added Wrangler as a development dependency and deploy/preview scripts.
- Updated README and deployment guidance from Pages to the actual Cloudflare Workers configuration.
- **Cloudflare redeployment outcome: pending verification.** Do not claim success without a completed deployment log.

## Codex implementation
Pending. For each significant change, record date, files changed, reason, actual checks run, result, unresolved issues and relevant PR/preview link. Do not claim tests passed until executed.

## Art direction revision — 2 November 2026
- Client explicitly requested that no photograph of Dr Yameen Qureshi appear on the website. Removed the homepage CSS portrait and About image and replaced them with CSS-only editorial typographic artwork.
- Added restrained paper-grain, fine arch/contour and hairline textures to selected sections and internal-page backgrounds; no new image libraries or external scripts.
- Updated the project instructions and asset policies to ensure future coding agents do not restore the portrait.
- Build/CI status to be recorded once the revision is checked.

## Layout clarification — 2 November 2026
- Removed the portrait *and* the entire portrait/artwork box on both the homepage and About page. Centre-aligned their doctor introduction and body text.
- Consolidated the homepage's separate ContactBanner and footer into one shared, cloisters-photo-backed footer on every route, with CTA on left and brand/navigation/legal details on right, stacked on mobile.
- Harmonised minimal grain and architectural arch motifs across the cream/white/blue sections without adding competing ornaments or new image assets.
- Verification pending GitHub Actions.

## Plain-English revision — 2 November 2026
- Replaced marketing-led hero copy with "Psychiatric expert reports." and factual supporting text.
- Simplified biography, expertise, instructions, FAQs, contact and the shared footer.
- Replaced generic repeated specialist/location copy with ten short, topic-specific summaries and bullets.
- Removed compulsory-sounding first-enquiry checklists and avoided unverified promises about fees or deadlines.
- Updated agent guidance. The legal pages still require an independent compliance review.

## UK privacy and cookie compliance revision — 2 November 2026
- Expanded the privacy notice for controller identity, purposes, Article 6 bases, Article 9 legal claims, sources, recipients, storage, overseas transfers, retention criteria, data rights, objections and the DUAA 2025 organisational complaints process.
- Added general engagement terms: acceptance, expert independence, case records, assessments, written fees and payment, cancellation, confidentiality and report limitations, without inventing a contract.
- Added a complete cookie preference UI, persistent necessary-choice record, settings dialog, necessary/analytics/advertising categories, re-open buttons and no pre-consent tracking.
- Current site intentionally has no analytics/advertising integrations; those categories are disabled. See docs/COMPLIANCE.md before installing third-party scripts.
- Practice-specific records/providers/retention/contract terms must be verified against actual operations; code cannot certify them.

## Shared internal content-page redesign — 20 November 2026
- Created `src/layouts/ContentPageLayout.astro` and `src/styles/content-pages.css`, imported after existing styles.
- Standardised all non-home routes: navy hero with page title/subtitle, white middle content section using light-blue panels and orange primary actions, existing HomeLetsTalk navy contact section, and shared footer.
- Updated About (approved three-paragraph biography and qualifications), How it works, Contact, Types of reports, the eight specialist pages plus Glasgow/Edinburgh (shared dynamic slug route), privacy/cookie/terms/accessibility pages and custom 404.
- Preserved approved content and professional restrictions; retained all report links and contact targets. Added four-column reports index with two-column tablet and one-column mobile states.
- Source verification: fetched changed files back from GitHub and checked common layout usage, CSS selectors, import order and route templates.
- **Checks not executed:** npm install, Astro check/build, browser/mobile visual QA and Cloudflare deployment verification. These need a build-capable runtime or deployment preview.

## Mobile visual QA and arrow corrections — 20 November 2026
- Replaced every inline font-dependent northeast arrow glyph in active pages and components with the shared `ArrowIcon.astro` SVG icon; also replaced the homepage benefit tick characters with CSS-drawn checks.
- Added `src/styles/mobile-polish.css` to control icon alignment, mobile navigation label, stacked centred credentials, full-width report cards, process CTA and responsive footer spacing.
- Added `scripts/mobile-layout-smoke.mjs` and a GitHub Actions step using a real headless Chrome viewport; captures five 390px mobile screenshots as workflow artifacts.
- **Verification passed:** GitHub Actions run https://github.com/joshfrasershaw/insightmedicolegal/actions/runs/44749086872. Astro check, build and consent checks passed. Browser check passed **21 page-width combinations at 320px, 390px and 768px**, with no horizontal overflow, offscreen primary content or mis-stacked mobile credentials.
- Inspected generated 390px screenshots for homepage, reports index, About, How it works and Contact. Arrow icons, responsive layout and main CTAs appear correctly aligned. Actual Cloudflare preview refresh is still dependent on deployment; GitHub source and CI are verified.


## Production SEO — 1 December 2026
- Added build-dependent robots.txt, generated sitemap, structured data, legacy redirects and SEO smoke checks for both staging and production. Preserved canonical implementation and approved visible content.
- Production build requires PUBLIC_SITE_READY=true. CI and live deployment verification pending; no local build executed in the connector environment.

## Enquiry email correction — 5 December 2026
- At the site owner's request, replaced the public enquiry address with yameenqureshi@protonmail.com and centralised both hard-coded homepage mailto links on site.email. No DNS or email forwarding changes. Source and deployment checks remain separate; no test email sent.

## Legacy URL migration — 5 December 2026
- Audited all 30 URLs in the old React site's sitemap: six remain canonical and 24 changed. Added explicit 301s for all 24 changed URLs, retained the singular instruction alias, covered trailing slashes, and added older indexed HTML/CV URL aliases. Total 54 redirect rules.
- Consolidated retired criminal, family and immigration report pages into the current reports index without reintroducing unapproved service claims. The old CV URL leads to the current About page rather than republishing a potentially outdated PDF.
- Expanded SEO smoke checks for unique redirects, valid terminal destinations, legacy coverage and internal page links. Unknown paths retain the genuine custom 404. Live HTTP validation requires deployment and network access.
