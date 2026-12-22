const test = require('node:test');
const assert = require('node:assert/strict');
const {loadSite, renderRoute} = require('../scripts/build.cjs');

test('Custom Software & Portals page has a custom software for businesses in India section built from Pulse Fit OS', async () => {
  const site = await loadSite();
  const html = (await renderRoute('/services/previewops', site)).html;
  const section = /<section[^>]*id="custom-software-india"[\s\S]*?<\/section>/.exec(html);
  assert.ok(section, 'section rendered');
  assert.match(section[0], /<h2 id="software-india-title">Custom software and portals for businesses in India\.<\/h2>/);
  assert.match(section[0], /Pulse Fit OS in Bengaluru/);
  assert.match(section[0], /−1,100h admin saved per year/);
  assert.match(section[0], /\+28% member retention in 4 months/);
  assert.match(section[0], /19 days/);
  assert.ok(section[0].includes('href="/case-study/pulse-fit-os"'), 'links pulse-fit-os');
  assert.doesNotMatch(section[0], /₹|\$|Rs\.?\s?\d/);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
  const faq = ld.flatMap(d => d['@graph'] || [d]).find(n => n['@type'] === 'FAQPage');
  for (const q of [/What kinds of custom software and portals does Zykken build\?/, /How long does it take to build custom software or an internal portal\?/]) {
    assert.match(html, new RegExp(`<summary><span>${q.source}</span>`));
    assert.ok(faq.mainEntity.find(x => q.test(x.name)), 'FAQPage schema');
  }
  for (const slug of ['pledgedesk', 'intentpath', 'carryline', 'flowback']) {
    const other = (await renderRoute(`/services/${slug}`, site)).html;
    assert.ok(!other.includes('id="custom-software-india"'), `${slug} should not include the software section`);
  }
});
