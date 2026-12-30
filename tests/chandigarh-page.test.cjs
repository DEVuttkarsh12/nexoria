const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { dist } = require('../scripts/build.cjs');
const read = f => fs.readFileSync(path.join(dist, f), 'utf8');

test('/ai-agency-chandigarh targets the Chandigarh terms with one H1 and FAQ schema', () => {
  const html = read('ai-agency-chandigarh.html');
  assert.match(html, /<title>AI Agency in Chandigarh[^<]*<\/title>/);
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1);
  for (const term of ['AI agency in Chandigarh', 'AI automation agency in Chandigarh', 'Website agency in Chandigarh']) assert.ok(html.includes(term), term);
  const graph = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m => { const d = JSON.parse(m[1]); return d['@graph'] || [d]; });
  const faq = graph.find(n => n['@type'] === 'FAQPage');
  assert.ok(faq && faq.mainEntity.length >= 5);
});

test('Chandigarh page stays truthful: no prices, no claimed Chandigarh clients', () => {
  const html = read('ai-agency-chandigarh.html');
  assert.doesNotMatch(html, /₹\s?\d|\$\s?\d|Rs\.?\s?\d/);
  assert.doesNotMatch(html, /(our|past|previous) (clients|customers|projects) in Chandigarh|Chandigarh (clients|case stud)/i);
  assert.match(html, /published case studies are with businesses in/);
});

test('Chandigarh page is linked from home and services, in the sitemap and llms.txt', () => {
  assert.ok(read('index.html').includes('href="/ai-agency-chandigarh"'));
  assert.ok(read('services.html').includes('href="/ai-agency-chandigarh"'));
  assert.ok(read('sitemap.xml').includes('<loc>https://www.zykken.com/ai-agency-chandigarh</loc>'));
  assert.ok(read('llms.txt').includes('https://www.zykken.com/ai-agency-chandigarh'));
  assert.ok(read('llms-full.txt').includes('Is Zykken an AI agency in Chandigarh?'));
});
