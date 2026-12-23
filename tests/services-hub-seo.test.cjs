const test = require('node:test');
const assert = require('node:assert/strict');
const {loadSite, renderRoute} = require('../scripts/build.cjs');

test('/services hub has CollectionPage + ItemList schema and links India sections, proof cases and target insights', async () => {
  const site = await loadSite();
  const {html} = await renderRoute('/services', site);

  // 1. CollectionPage + ItemList JSON-LD listing all 5 services in order
  const ldMatch = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  assert.ok(ldMatch, '/services has JSON-LD');
  const graph = JSON.parse(ldMatch[1])['@graph'];
  const pageNode = graph.find(n => n['@id'] === 'https://www.zykken.com/services#webpage');
  assert.equal(pageNode['@type'], 'CollectionPage');
  assert.deepEqual(pageNode.mainEntity, {'@id': 'https://www.zykken.com/services#list'});
  const listNode = graph.find(n => n['@type'] === 'ItemList' && n['@id'] === 'https://www.zykken.com/services#list');
  assert.ok(listNode, '/services has ItemList');
  assert.equal(listNode.itemListElement.length, 5);
  assert.deepEqual(
    listNode.itemListElement.map(i => i.url),
    site.content.services.map(s => `https://www.zykken.com/services/${s.slug}`)
  );

  // 2. Five .service-hub-links blocks, linking every India section anchor, primary case study and key insight
  const blocks = html.match(/<div class="service-hub-links">/g) || [];
  assert.equal(blocks.length, 5, 'one hub link block per service');

  const expectedHrefs = [
    '/services/flowback#ai-automation-india',
    '/services/carryline#whatsapp-chatbot-india',
    '/services/carryline#hindi-voice-agents',
    '/services/intentpath#website-development-india',
    '/services/previewops#custom-software-india',
    '/services/pledgedesk#real-estate-crm-india',
    '/case-study/kinetic-logistics',
    '/case-study/noir-clinic',
    '/case-study/velvet-co',
    '/case-study/pulse-fit-os',
    '/case-study/luxe-estates',
    '/blog/ai-automation-agency-india',
    '/blog/whatsapp-chatbot-business-india',
    '/blog/ai-voice-receptionist-hindi-english',
    '/blog/website-that-loads-fast-and-sells',
    '/blog/real-estate-crm-india'
  ];

  for (const href of expectedHrefs) {
    assert.ok(html.includes(`href="${href}"`), `/services links ${href}`);
    const [path, id] = href.split('#');
    const target = (await renderRoute(path, site)).html;
    if (id) assert.ok(target.includes(`id="${id}"`), `${path} has #${id}`);
  }
});
