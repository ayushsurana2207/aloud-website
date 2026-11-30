import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const decode = (s) => s.replace(/&amp;/g, '&');

test('FAQPage JSON-LD matches the visible FAQ word for word', () => {
  const visible = [...html.matchAll(/<div class="faq-item"><h3>(.*?)<\/h3><p>(.*?)<\/p><\/div>/g)]
    .map(([, q, a]) => [decode(q), decode(a)]);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(([, j]) => JSON.parse(j)).find((j) => j['@type'] === 'FAQPage');
  assert.ok(visible.length > 0, 'no visible FAQ items found');
  assert.ok(ld, 'no FAQPage JSON-LD found');
  assert.deepEqual(ld.mainEntity.map((e) => [e.name, e.acceptedAnswer.text]), visible);
});
