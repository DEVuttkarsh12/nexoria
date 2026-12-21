const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const root = path.resolve(__dirname, '..');
const slug = 'ai-automation-agency-india';
const origin = 'https://www.zykken.com';

test('AI automation agency India insight renders, links both ways, and stays grounded in published facts', async () => {
  const {insights, caseStudies} = await import(pathToFileURL(path.join(root, 'content.mjs')).href);
  const post = insights.find(i => i.slug === slug);
  assert.ok(post, 'insight exists');
  assert.match(post.seoTitle, /ai automation agency in india/i);
  assert.ok((post.seoTitle + ' — Zykken').length <= 60, 'title fits SERP length');
  assert.ok(post.description.length <= 160, 'meta description fits SERP length');
  assert.deepEqual(post.cases, ['kinetic-logistics', 'hearth-home', 'luxe-estates']);
  assert.equal(post.faqs.length, 3);

  const text = [post.intro, post.description, ...post.sections.flat(), ...post.faqs.flat()].join(' ');
  for (const fact of ['31 hours', '50% in 60 days', '14 days', '4 days early', 'Goa', 'Kochi', 'first live in 2 days', 'under 60 seconds', '60-day auto follow-up', '2.6x', 'no new hires', '12 days', 'Mumbai', '6-hour', '16 days', '38 seconds', '312% in 90 days', 'free 30-minute audit', 'custom-quoted']) {
    assert.ok(text.includes(fact), 'article states ' + fact);
  }
  assert.doesNotMatch(text, /₹|\$|Rs\.?\s?\d|per month|lakh|crore|\bCr\b|fixed price/i, 'no prices or money figures');
  for (const other of caseStudies.filter(c => !post.cases.includes(c.slug))) {
    assert.ok(!text.includes(other.client), 'does not cite ' + other.client);
  }

  const build = require('../scripts/build.cjs');
  const site = await build.loadSite();
  assert.ok(build.publicRoutes(site).includes('/blog/' + slug), 'in sitemap routes');
  const page = await build.renderRoute('/blog/' + slug, site);
  assert.equal(page.status, 200);
  const canonical = page.html.match(/<link rel="canonical" href="([^"]*)"/)[1];
  assert.equal(canonical, origin + '/blog/' + slug);
  for (const href of ['/case-study/kinetic-logistics', '/case-study/hearth-home', '/case-study/luxe-estates', '/services/flowback']) {
    assert.ok(page.html.includes('href="' + href + '"'), 'links ' + href);
  }
  for (const route of ['/services/flowback', '/case-study/kinetic-logistics', '/case-study/hearth-home', '/case-study/luxe-estates']) {
    const p = await build.renderRoute(route, site);
    assert.ok(p.html.includes('href="/blog/' + slug + '"'), route + ' links the article');
  }
  const svc = (await build.renderRoute('/services/flowback', site)).html;
  const section = /<section[^>]*id="ai-automation-india"[\s\S]*?<\/section>/.exec(svc)[0];
  assert.ok(section.includes('href="/blog/' + slug + '"'), 'AI automation India section links the article');
  const graph = [...page.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])).flatMap(b => b['@graph'] || [b]);
  const article = graph.find(n => n['@type'] === 'BlogPosting');
  assert.equal(article.url, origin + '/blog/' + slug);
  assert.deepEqual(article.about.map(a => a['@id']), [origin + '/services/flowback#service']);
  const faq = graph.find(n => n['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 3);
  for (const q of faq.mainEntity) assert.ok(page.html.includes(q.name.replace(/&/g, '&amp;')) || page.html.includes(q.name), 'FAQ visible: ' + q.name);
  const hub = await build.renderRoute('/insights', site);
  assert.ok(hub.html.includes('href="/blog/' + slug + '"'), 'listed on /insights');
  assert.ok(hub.html.match(/<meta name="description" content="([^"]*)"/)[1].length <= 160);
  const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
  assert.ok(llms.includes('/blog/' + slug), 'listed in llms.txt');
});
