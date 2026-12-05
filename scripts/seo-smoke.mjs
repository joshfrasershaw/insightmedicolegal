import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const origin = 'https://insightmedicolegal.co.uk';
const ready = process.env.PUBLIC_SITE_READY === 'true';
const read = path => readFileSync(join('dist', path), 'utf8');
const files = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]);
const htmlFiles = files('dist').filter(p => p.endsWith('.html'));
const sitemap = read('sitemap.xml');
const robots = read('robots.txt');
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.equal(new Set(listed).size, listed.length, 'Duplicate sitemap URL');
assert.match(robots, /User-agent: \*/);
assert.match(robots, /Allow: \//);
assert.equal(robots.includes('Sitemap: ' + origin + '/sitemap.xml'), ready);
const expected = [];
for (const file of htmlFiles) {
  const path = relative('dist', file).replaceAll('\\', '/');
  const route = '/' + path.replace(/(?:^|\/)index\.html$/, '').replace(/\.html$/, '');
  const notFound = route === '/404';
  const html = read(path);
  const indexable = ready && !notFound;
  assert.match(html, new RegExp('<meta name="robots" content="' + (indexable ? 'index,follow' : 'noindex,nofollow') + '"'), path);
  if (notFound) continue;
  const canonical = origin + route;
  assert.ok(html.includes('rel="canonical" href="' + canonical + '"'), path + ': canonical mismatch');
  assert.match(html, /<title>[^<]+<\/title>/, path);
  assert.match(html, /<meta name="description" content="[^"]+"/, path);
  if (indexable) {
    expected.push(canonical);
    const json = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
    assert.ok(json, path + ': structured data missing');
    assert.ok(JSON.parse(json[1])['@graph'].length >= 3, path + ': invalid graph');
  }
}
assert.ok(htmlFiles.length >= 20, 'Expected at least 20 rendered HTML pages');
assert.deepEqual(listed.sort(), expected.sort(), 'Sitemap must match indexable HTML routes');
const redirects = read('_redirects');
for (const line of redirects.trim().split(/\r?\n/)) {
  const [from, to, status] = line.split(/\s+/);
  assert.equal(status, '301');
  assert.notEqual(from, to);
  assert.ok(htmlFiles.some(p => p === join('dist', to.slice(1), 'index.html') || p === join('dist', to.slice(1) + '.html')), 'Missing redirect target: ' + to);
}
// Prevent regressions for the legacy sitemap and older HTML links.
const routeFiles = new Set(htmlFiles.map(file => {
  const p = relative('dist', file).replaceAll('\\', '/');
  return '/' + p.replace(/(?:^|\/)index\.html$/, '').replace(/\.html$/, '');
}));
const redirectMap = new Map();
for (const line of redirects.trim().split(/\r?\n/)) {
  const [from, to] = line.trim().split(/\s+/);
  assert.ok(!redirectMap.has(from), 'Duplicate redirect: ' + from);
  assert.ok(!routeFiles.has(from), 'Redirect shadows a current route: ' + from);
  redirectMap.set(from, to);
}
for (const [from, to] of redirectMap) {
  assert.ok(routeFiles.has(to) && to !== '/404', 'Invalid redirect target: ' + to);
  assert.ok(!redirectMap.has(to), 'Redirect chain: ' + from);
}
const legacyPaths = [
  "/instruction",
  "/about-dr-yameen-qureshi",
  "/instructing",
  "/instructing/check-availability",
  "/instructing/letter-of-instruction",
  "/instructing/the-assessment",
  "/instructing/reports",
  "/locations",
  "/locations/glasgow",
  "/locations/edinburgh",
  "/locations/scotland",
  "/locations/remote-assessments",
  "/expertise",
  "/expertise/personal-injury",
  "/expertise/ptsd-and-psychological-trauma",
  "/expertise/anxiety-and-depression",
  "/expertise/chronic-pain-and-somatisation",
  "/expertise/alcohol-and-substance-misuse",
  "/expertise/personality-disorders",
  "/expertise/clinical-negligence",
  "/expertise/fitness-to-practise",
  "/expertise/employment-and-occupational-health",
  "/expertise/criminal-law",
  "/expertise/family-law",
  "/expertise/immigration-and-asylum",
  "/instructions.html",
  "/contact.html",
  "/index.html",
  "/documents/CV.pdf"
];
for (const from of legacyPaths) {
  assert.ok(redirectMap.has(from), 'Missing legacy redirect: ' + from);
  if (!/\.[a-z]+$/i.test(from)) assert.equal(redirectMap.get(from + '/'), redirectMap.get(from), 'Missing slash alias: ' + from);
}
for (const file of htmlFiles) {
  const p = relative('dist', file);
  const html = read(p);
  for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
    const href = match[1].replaceAll('&amp;', '&');
    if (!href.startsWith('/') && !href.startsWith(origin + '/')) continue;
    const url = new URL(href, origin);
    if (url.origin !== origin) continue;
    const path = url.pathname.replace(/\/$/, '') || '/';
    assert.ok(routeFiles.has(path) || files('dist').includes(join('dist', url.pathname.slice(1))), p + ': broken or noncanonical internal link ' + href);
  }
}
console.log('Redirect and internal-link smoke passed: ' + redirectMap.size + ' permanent redirects.');
console.log('SEO smoke passed: ' + htmlFiles.length + ' pages, ' + listed.length + ' sitemap URLs, production=' + ready);
