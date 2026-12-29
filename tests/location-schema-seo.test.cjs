const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { dist } = require('../scripts/build.cjs');

const graphOf = html => [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  .flatMap(m => { const d = JSON.parse(m[1]); return d['@graph'] || [d]; });

test('Organization and Service schema declare Chandigarh base and Chandigarh/India/worldwide areaServed', () => {
  const home = graphOf(fs.readFileSync(path.join(dist, 'index.html'), 'utf8'));
  const org = home.find(n => n['@id'] === 'https://www.zykken.com/#organization');
  assert.ok(org, 'organization node');
  assert.equal(org.address.addressLocality, 'Chandigarh');
  assert.equal(org.address.addressCountry, 'IN');
  const names = org.areaServed.map(a => a.name);
  for (const n of ['Chandigarh', 'India', 'Worldwide']) assert.ok(names.includes(n), 'areaServed has ' + n);
  const svc = graphOf(fs.readFileSync(path.join(dist, 'services', 'flowback', 'index.html'), 'utf8')).find(n => n['@type'] === 'Service');
  assert.ok(svc && svc.areaServed.some(a => a.name === 'Worldwide') && svc.areaServed.some(a => a.name === 'Chandigarh'));
});

test('/about answers where Zykken is based and llms.txt has a Where we work section', () => {
  const faq = graphOf(fs.readFileSync(path.join(dist, 'about.html'), 'utf8')).find(n => n['@type'] === 'FAQPage');
  const q = faq.mainEntity.find(x => x.name === 'Where is Zykken based, and do you work with clients outside India?');
  assert.ok(q && /Chandigarh/.test(q.acceptedAnswer.text) && /worldwide/.test(q.acceptedAnswer.text));
  const llms = fs.readFileSync(path.join(dist, 'llms.txt'), 'utf8');
  assert.ok(llms.includes('## Where we work') && llms.includes('Chandigarh'));
});
