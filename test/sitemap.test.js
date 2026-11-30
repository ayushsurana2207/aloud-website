import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');
const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(([, u]) => u);

test('every sitemap URL has a page whose canonical points back to it', () => {
  for (const url of urls) {
    const path = new URL(url).pathname;
    const html = read(path === '/' ? 'index.html' : `${path.slice(1)}.html`);
    assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`), url);
    for (const [, j] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(j);
  }
});

test('homepage links to every guide in the sitemap', () => {
  const home = read('index.html');
  for (const url of urls) {
    const path = new URL(url).pathname;
    if (['/', '/privacy', '/terms', '/about'].includes(path)) continue;
    assert.ok(home.includes(`href="${path}"`), path);
  }
});
