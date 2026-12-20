const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const root = path.resolve(__dirname, '..');
const slug = 'whatsapp-chatbot-business-india';
const origin = 'https://www.zykken.com';

test('WhatsApp chatbot for business India insight renders, links both ways, and stays grounded in published facts', async () => {
  const {insights, caseStudies} = await import(pathToFileURL(path.join(root, 'content.mjs')).href);
  const post = insights.find(i => i.slug === slug);
  assert.ok(post, 'insight exists');
  assert.match(post.seoTitle, /whatsapp chatbot.*india/i);
  assert.ok((post.seoTitle + ' — Zykken').length <= 60, 'title fits SERP length');
  assert.ok(post.description.length <= 160, 'meta description fits SERP length');
  assert.deepEqual(post.cases, ['luxe-estates', 'noir-clinic', 'kinetic-logistics']);
  assert.equal(post.faqs.length, 3);

  const text = [post.intro, post.description, ...post.sections.flat(), ...post.faqs.flat()].join(' ');
  for (const fact of ['6 hours', '38 seconds', '312%', '90 days', '16 days', 'Mumbai', 'Pune', '11 days', '40%', '0 missed calls in 4 months', 'Goa', '14 days', '31 hours', '50% in 60 days', 'Hindi and English', 'WhatsApp API', 'free 30-minute audit']) {
    assert.ok(text.includes(fact), 'article states ' + fact);
  }
  assert.doesNotMatch(text, /₹|\$|Rs\.?\s?\d|per month|lakh|crore|\bCr\b|\bL\b/, 'no prices or money figures');
  for (const other of caseStudies.filter(c => !post.cases.includes(c.slug))) {
    assert.ok(!text.includes(other.client), 'does not cite ' + other.client);
  }

  const build = require('../scripts/build.cjs');
  const site = await build.loadSite();
  assert.ok(build.publicRoutes(site).includes('/blog/' + slug), 'in sitemap routes');
  const page = await build.renderRoute('/blog/' + slug, site);
  assert.equal(page.status, 200);
  for (const href of ['/case-study/luxe-estates', '/case-study/noir-clinic', '/case-study/kinetic-logistics', '/services/carryline']) {
    assert.ok(page.html.includes('href="' + href + '"'), 'links ' + href);
  }
  for (const route of ['/services/carryline', '/case-study/luxe-estates', '/case-study/noir-clinic', '/case-study/kinetic-logistics']) {
    const p = await build.renderRoute(route, site);
    assert.ok(p.html.includes('href="/blog/' + slug + '"'), route + ' links the article');
  }
  const wa = (await build.renderRoute('/services/carryline', site)).html;
  const section = /<section[^>]*id="whatsapp-chatbot-india"[\s\S]*?<\/section>/.exec(wa)[0];
  assert.ok(section.includes('href="/blog/' + slug + '"'), 'WhatsApp chatbot India section links the article');
  const graph = [...page.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])).flatMap(b => b['@graph'] || [b]);
  const article = graph.find(n => n['@type'] === 'BlogPosting');
  assert.equal(article.url, origin + '/blog/' + slug);
  assert.deepEqual(article.about.map(a => a['@id']), [origin + '/services/carryline#service']);
  const faq = graph.find(n => n['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 3);
  const hub = await build.renderRoute('/insights', site);
  assert.ok(hub.html.includes('href="/blog/' + slug + '"'), 'listed on /insights');
  assert.ok(hub.html.match(/<meta name="description" content="([^"]*)"/)[1].length <= 160);
  const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
  assert.ok(llms.includes('/blog/' + slug), 'listed in llms.txt');
});
