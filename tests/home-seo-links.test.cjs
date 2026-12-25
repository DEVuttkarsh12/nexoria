const test = require('node:test');
const assert = require('node:assert/strict');
const {loadSite, renderRoute} = require('../scripts/build.cjs');

test('homepage deep-links all India service sections and features the 5 target-term insight guides', async () => {
  const site = await loadSite();
  const {html} = await renderRoute('/', site);

  const indiaTargets = [
    ['flowback', 'ai-automation-india'],
    ['carryline', 'whatsapp-chatbot-india'],
    ['carryline', 'hindi-voice-agents'],
    ['intentpath', 'website-development-india'],
    ['pledgedesk', 'real-estate-crm-india'],
    ['previewops', 'custom-software-india']
  ];
  for (const [svc, id] of indiaTargets) {
    const href = '/services/' + svc + '#' + id;
    assert.ok(html.includes('href="' + href + '"'), 'homepage links ' + href);
    const targetHtml = (await renderRoute('/services/' + svc, site)).html;
    assert.ok(targetHtml.includes('id="' + id + '"'), href + ' target exists');
  }

  const insightsBlock = /<section class="home-insights section" id="insights">[\s\S]*?<\/section>/.exec(html);
  assert.ok(insightsBlock, 'homepage has #insights section');
  const expectedGuides = [
    '/blog/ai-automation-agency-india',
    '/blog/whatsapp-chatbot-business-india',
    '/blog/ai-voice-receptionist-hindi-english',
    '/blog/real-estate-crm-india',
    '/blog/website-that-loads-fast-and-sells'
  ];
  for (const href of expectedGuides) {
    assert.ok(insightsBlock[0].includes('href="' + href + '"'), '#insights links ' + href);
  }
  assert.ok(insightsBlock[0].includes('href="/insights"'), '#insights links /insights');
  assert.ok(insightsBlock[0].includes('Insights &amp; Guides'), 'tag rendered once-escaped');
});
