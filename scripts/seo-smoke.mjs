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
console.log('SEO smoke passed: ' + htmlFiles.length + ' pages, ' + listed.length + ' sitemap URLs, production=' + ready);
