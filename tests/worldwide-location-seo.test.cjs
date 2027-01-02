const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const build = require('../scripts/build.cjs');
const { root } = build;
const cache = new Map();
const read = f => { assert.ok(cache.has(f), 'missing ' + f); return cache.get(f); };

const fileFor = route => {
  const clean = route.split('#')[0];
  return clean.split('/').length > 2 ? clean.slice(1) + '/index.html' : clean.slice(1) + '.html';
};
const decode = s => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const graphOf = html => [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m => {
  const d = JSON.parse(m[1]);
  return d['@graph'] || [d];
});
const mainOf = html => (/<main\b[^>]*>([\s\S]*?)<\/main>/.exec(html) || [])[1] || '';

test.before(async () => {
  const site = await build.loadSite();
  const facts = [];
  for (const route of build.publicRoutes(site)) {
    const page = await build.renderRoute(route, site);
    assert.equal(page.status, 200, route);
    cache.set(page.filename, page.html);
    facts.push(build.pageFacts(route, page.html));
  }
  const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
  cache.set('llms.txt', llms);
  cache.set('llms-full.txt', build.llmsFullTxt(llms, facts));
  cache.set('sitemap.xml', build.sitemapXml(site));
});

test('/faq answers Chandigarh and worldwide questions consistently in visible copy, schema and llms files', () => {
  const html = read('faq.html');
  assert.ok(html.includes('href="#chandigarh-worldwide"'));
  const group = /<section class="topic-faq-group" id="chandigarh-worldwide"[\s\S]*?<\/section>/.exec(html);
  assert.ok(group, 'Chandigarh & worldwide FAQ group exists');
  const visible = [...group[0].matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<div class="faq-answer">([\s\S]*?)<\/div>\s*<\/details>/g)]
    .map(m => ({ question: decode(m[1]), answer: decode(m[2]) }));
  assert.equal(visible.length, 6);

  const graph = graphOf(html);
  const faq = graph.find(n => n['@type'] === 'FAQPage');
  assert.ok(faq);
  const full = read('llms-full.txt');
  for (const { question, answer } of visible) {
    const entry = faq.mainEntity.find(q => q.name === question);
    assert.ok(entry, question);
    assert.equal(entry.acceptedAnswer.text.replace(/\s+/g, ' ').trim(), answer);
    assert.ok(full.includes('Q: ' + question + '\nA: ' + answer), question + ' in llms-full.txt');
    assert.doesNotMatch(answer, /₹\s?\d|\$\s?\d|Rs\.?\s?\d/);
  }
  const text = decode(group[0]);
  assert.match(text, /outside India/);
  assert.match(text, /another country/);
  assert.match(text, /Chandigarh/);
  assert.match(text, /Mohali and Panchkula/);
  assert.match(text, /published case studies are with businesses in India/);

  const title = decode(/<title>([^<]*)<\/title>/.exec(html)[1]);
  const desc = decode(/<meta name="description" content="([^"]*)"/.exec(html)[1]);
  for (const value of [title, desc]) {
    assert.match(value, /India/);
    assert.match(value, /Worldwide/i);
  }
  const webpage = graph.find(n => n['@type'] === 'WebPage');
  assert.equal(webpage.name, title);
  assert.equal(webpage.description, desc);

  const og = /<meta property="og:title" content="([^"]*)"/.exec(html);
  const ogDesc = /<meta property="og:description" content="([^"]*)"/.exec(html);
  if (og) assert.equal(decode(og[1]), title);
  if (ogDesc) assert.equal(decode(ogDesc[1]), desc);

  assert.ok(read('sitemap.xml').includes('<loc>https://www.zykken.com/faq</loc>'));
  assert.ok(read('llms.txt').includes('https://www.zykken.com/faq#chandigarh-worldwide'));
  assert.ok(full.includes(title));

  const directory = /<section class="section section-tight" id="faq-location-links"[\s\S]*?<\/section>/.exec(html);
  assert.ok(directory);
  for (const href of ['/ai-agency-chandigarh#ai-automation-chandigarh', '/ai-agency-chandigarh#website-agency-chandigarh', '/work', '/blog/how-to-choose-an-ai-automation-agency']) {
    assert.ok(directory[0].includes('href="' + href + '"'), href);
  }
  assert.ok(mainOf(read('ai-agency-chandigarh.html')).includes('href="/faq#chandigarh-worldwide"'));
});

test('services, company pages and guides link contextually to Chandigarh while stating worldwide availability', () => {
  const routes = [
    '/services/flowback', '/services/carryline', '/services/intentpath', '/services/previewops', '/services/pledgedesk',
    '/about', '/contact', '/process',
    '/blog/how-to-choose-an-ai-automation-agency',
    '/blog/ai-automation-agency-india',
    '/blog/whatsapp-chatbot-business-india',
    '/blog/ai-voice-receptionist-hindi-english',
    '/blog/website-that-loads-fast-and-sells',
    '/blog/real-estate-crm-india'
  ];
  for (const route of routes) {
    const html = read(fileFor(route));
    const main = mainOf(html);
    assert.equal((main.match(/id="where-we-work"/g) || []).length, 1, route);
    const section = /<(section|aside)\b[^>]*\bid="where-we-work"[^>]*>([\s\S]*?)<\/\1>/.exec(main);
    assert.ok(section, route);
    const body = section[2];
    const text = decode(body);
    assert.match(text, /Chandigarh/, route);
    assert.match(text, /across India|elsewhere in India/, route);
    assert.match(text, /worldwide/, route);
    assert.doesNotMatch(text, /₹\s?\d|\$\s?\d|Rs\.?\s?\d/, route);
    assert.doesNotMatch(text, /(our|past|previous) (clients|customers|projects) in (Chandigarh|Mohali|Panchkula)|international clients|overseas clients/i, route);
    const links = [...body.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    assert.ok(links.some(h => h.startsWith('/ai-agency-chandigarh')), route);
    assert.ok(links.includes('/faq#chandigarh-worldwide'), route);
    for (const href of links) {
      const target = read(fileFor(href));
      const fragment = href.split('#')[1];
      if (fragment) assert.ok(target.includes('id="' + fragment + '"'), route + ' -> ' + href);
    }
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, route);
  }
});
