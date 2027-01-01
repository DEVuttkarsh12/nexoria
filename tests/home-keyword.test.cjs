const test = require('node:test');
const assert = require('node:assert/strict');
const {loadSite, renderRoute} = require('../scripts/build.cjs');

test('homepage targets "AI automation agency in India" in title, description and visible copy', async () => {
  const site = await loadSite();
  const page = (await renderRoute('/', site)).html;
  const title = /<title>([^<]*)<\/title>/.exec(page)[1].replace(/&amp;/g, '&');
  const desc = /name="description" content="([^"]*)"/.exec(page)[1].replace(/&amp;/g, '&');
  assert.match(title, /AI Automation Agency in India/);
  assert.ok(title.length <= 60, `title too long: ${title.length}`);
  assert.match(desc, /AI automation agency in India/);
  assert.ok(desc.length <= 160, `description too long: ${desc.length}`);
  assert.match(page, /As an AI automation agency in India, our five services/);
});

test('homepage metadata consistently covers Chandigarh, India and worldwide across search, social and JSON-LD', async () => {
  const site = await loadSite();
  const page = (await renderRoute('/', site)).html;
  const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const title = decode(/<title>([^<]*)<\/title>/.exec(page)[1]);
  const meta = key => {
    const m = new RegExp('<meta (?:name|property)="' + key + '" content="([^"]*)">').exec(page);
    assert.ok(m, 'missing meta ' + key);
    return decode(m[1]);
  };
  const desc = meta('description');
  assert.match(title, /AI Automation Agency in India/);
  assert.match(title, /Worldwide/);
  assert.match(title, /Zykken/);
  assert.ok(title.length <= 60, 'title too long: ' + title.length);
  assert.match(desc, /AI automation agency in India/);
  assert.match(desc, /based in Chandigarh/);
  assert.match(desc, /serving India and worldwide/);
  assert.ok(desc.length <= 160, 'description too long: ' + desc.length);

  for (const key of ['og:title', 'twitter:title']) assert.equal(meta(key), title, key);
  for (const key of ['og:description', 'twitter:description']) assert.equal(meta(key), desc, key);

  const graph = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap(m => { const d = JSON.parse(m[1]); return d['@graph'] || [d]; });
  const webpage = graph.find(n => n['@type'] === 'WebPage');
  assert.equal(webpage.name, title);
  assert.equal(webpage.description, desc);
  const org = graph.find(n => n['@id'] === 'https://www.zykken.com/#organization');
  for (const phrase of ['based in Chandigarh', 'across India', 'worldwide']) assert.ok(org.description.includes(phrase), phrase);

  const fs = require('node:fs');
  const path = require('node:path');
  const { dist } = require('../scripts/build.cjs');
  if (fs.existsSync(path.join(dist, 'llms-full.txt'))) {
    const built = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
    assert.ok(built.includes('<title>' + title.replace(/&/g, '&amp;') + '</title>'), 'built homepage title');
    assert.ok(fs.readFileSync(path.join(dist, 'llms-full.txt'), 'utf8').includes(desc), 'llms-full.txt homepage description');
  }
});
