const test = require('node:test');
const assert = require('node:assert/strict');
const {loadSite, renderRoute} = require('../scripts/build.cjs');

// /work hub links each India-focused service section to the published case studies it cites and the matching insight guide.
test('/work hub links India service sections, cited case studies and target-term guides', async () => {
  const site = await loadSite();
  const {html} = await renderRoute('/work', site);
  const block = /<section class="section section-tight" id="work-india-guides">[\s\S]*?<\/ul><\/div><\/section>/.exec(html);
  assert.ok(block, '/work has the India guides & proof section');
  const items = block[0].match(/<li class="work-india-item">[\s\S]*?<\/ul><\/li>/g) || [];
  assert.equal(items.length, 6, 'one item per India section');

  const guides = {
    'whatsapp-chatbot-india': '/blog/whatsapp-chatbot-business-india',
    'hindi-voice-agents': '/blog/ai-voice-receptionist-hindi-english',
    'ai-automation-india': '/blog/ai-automation-agency-india',
    'website-development-india': '/blog/website-that-loads-fast-and-sells',
    'real-estate-crm-india': '/blog/real-estate-crm-india'
  };
  const sections = [
    ['carryline', 'whatsapp-chatbot-india', ['luxe-estates', 'noir-clinic', 'kinetic-logistics']],
    ['carryline', 'hindi-voice-agents', ['noir-clinic']],
    ['flowback', 'ai-automation-india', ['kinetic-logistics', 'hearth-home', 'luxe-estates']],
    ['intentpath', 'website-development-india', ['velvet-co', 'hearth-home']],
    ['pledgedesk', 'real-estate-crm-india', ['luxe-estates', 'hearth-home']],
    ['previewops', 'custom-software-india', ['pulse-fit-os']]
  ];
  for (const [i, [svc, id, cases]] of sections.entries()) {
    const item = items[i];
    const href = '/services/' + svc + '#' + id;
    assert.ok(item.includes('href="' + href + '"'), 'links ' + href);
    const target = (await renderRoute('/services/' + svc, site)).html;
    const section = new RegExp('<section[^>]*id="' + id + '"[\\s\\S]*?</section>').exec(target);
    assert.ok(section, href + ' exists');
    const linked = [...item.matchAll(/href="\/case-study\/([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(linked, cases, id + ' lists exactly the case studies it cites');
    for (const slug of cases) {
      const client = site.content.caseStudies.find(c => c.slug === slug).client;
      assert.ok(section[0].includes(client.replace(/&/g, '&amp;')), '#' + id + ' cites ' + client);
    }
    if (guides[id]) {
      assert.ok(item.includes('href="' + guides[id] + '"'), id + ' links guide ' + guides[id]);
      const post = site.content.insights.find(p => '/blog/' + p.slug === guides[id]);
      assert.ok(post && post.cases.some(c => cases.includes(c)), guides[id] + ' is built from a cited case study');
    }
  }
  assert.ok(html.includes('India guides &amp; proof'), 'label rendered once-escaped');
  const graph = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])).flatMap(b => b['@graph'] || [b]);
  assert.equal(graph.find(n => n['@id'] === 'https://www.zykken.com/work#webpage')['@type'], 'CollectionPage');
});
