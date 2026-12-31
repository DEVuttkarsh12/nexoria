const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const build = require('../scripts/build.cjs');

const slug = 'how-to-choose-an-ai-automation-agency';
const route = '/blog/' + slug;
const url = 'https://www.zykken.com' + route;

test('global AI automation agency guide is discoverable, grounded and open to worldwide readers', async () => {
  const site = await build.loadSite();
  const post = site.content.insights.find(i => i.slug === slug);
  assert.ok(post, 'global guide exists');
  const page = await build.renderRoute(route, site);
  assert.equal(page.status, 200);
  const title = /<title>([^<]*)<\/title>/.exec(page.html)[1];
  assert.equal(title, 'How to Choose an AI Automation Agency — Zykken');
  assert.ok(title.length <= 60);
  assert.ok(post.description.length <= 160);
  assert.doesNotMatch(title + post.description, /India/);
  assert.ok(page.html.includes('<link rel="canonical" href="' + url + '"'));
  assert.ok(build.sitemapXml(site).includes('<loc>' + url + '</loc>'));

  const text = [post.intro, post.description, ...post.sections.flat(), ...post.faqs.flat()].join(' ');
  for (const fact of ['custom AI workflow automation', 'WhatsApp business chatbot', 'AI voice agent for business', 'worldwide', 'Chandigarh, India', 'free 30-minute audit', 'custom-quoted', '31 hours', '14 days', '38 seconds', 'Goa, India', 'Mumbai, India', 'Pune, India']) {
    assert.ok(text.toLowerCase().includes(fact.toLowerCase()), 'guide includes ' + fact);
  }
  assert.doesNotMatch(text, /₹|\$|€|£|Rs\.?\s?\d|per month|lakh|crore|fixed price/i);
  assert.match(text, /published case studies are projects for businesses in India/);

  const graph = [...page.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])).flatMap(b => b['@graph'] || [b]);
  const article = graph.find(n => n['@type'] === 'BlogPosting');
  assert.equal(article.url, url);
  assert.deepEqual(article.about.map(a => a['@id']), ['https://www.zykken.com/services/flowback#service', 'https://www.zykken.com/services/carryline#service']);
  const faq = graph.find(n => n['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, post.faqs.length);

  for (const href of ['/case-study/kinetic-logistics', '/case-study/luxe-estates', '/case-study/noir-clinic', '/services/flowback', '/services/carryline', '/process', '/custom-quote', '/contact']) {
    assert.ok(page.html.includes('href="' + href + '"'), 'guide links ' + href);
    assert.equal((await build.renderRoute(href, site)).status, 200);
  }
  for (const from of ['/', '/insights', '/services/flowback', '/services/carryline', '/process']) {
    const p = await build.renderRoute(from, site);
    const main = /<main[\s\S]*?<\/main>/.exec(p.html);
    assert.ok((main ? main[0] : p.html).includes('href="' + route + '"'), from + ' links the global guide');
  }
  const llms = fs.readFileSync(path.join(__dirname, '..', 'llms.txt'), 'utf8');
  assert.ok(llms.includes(url));
  const full = build.llmsFullTxt(llms, [build.pageFacts(route, page.html)]);
  assert.ok(full.includes('URL: ' + url));
  assert.ok(full.includes('Q: Can Zykken work with companies outside India?'));
});
