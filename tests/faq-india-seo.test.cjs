const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { root, dist } = require('../scripts/build.cjs');

test('/faq includes India services & proof FAQ group, FAQPage JSON-LD, llms-full.txt coverage, and deep-links', () => {
  const html = fs.readFileSync(path.join(dist, 'faq.html'), 'utf8');

  // Jump nav and India services FAQ group
  assert.ok(html.includes('href="#india-services"'), 'jump nav links to #india-services');
  assert.ok(html.includes('id="india-services"'), '#india-services section exists');
  assert.ok(html.includes('id="faq-india-guides"'), '#faq-india-guides directory exists');

  // FAQPage JSON-LD includes all 6 India service questions
  const ldMatches = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const graph = ldMatches.flatMap(m => {
    const d = JSON.parse(m[1]);
    return d['@graph'] || [d];
  });
  const faq = graph.find(n => n['@type'] === 'FAQPage');
  assert.ok(faq, 'FAQPage schema exists on /faq');
  const qNames = faq.mainEntity.map(q => q.name);
  for (const expected of [
    'What does Zykken automate as an AI automation agency in India?',
    'How do Zykken’s WhatsApp chatbots for businesses in India work?',
    'How does Zykken’s Hindi and English AI voice agent handle phone calls?',
    'What is included in Zykken’s CRM for real estate businesses in India?',
    'How long does website development for a business in India take?',
    'Do you build custom software, portals and dashboards for businesses in India?'
  ]) {
    assert.ok(qNames.includes(expected), `FAQPage includes "${expected}"`);
  }

  // Deep-links to all 6 India service sections
  for (const href of [
    '/services/flowback#ai-automation-india',
    '/services/carryline#whatsapp-chatbot-india',
    '/services/carryline#hindi-voice-agents',
    '/services/pledgedesk#real-estate-crm-india',
    '/services/intentpath#website-development-india',
    '/services/previewops#custom-software-india'
  ]) {
    assert.ok(html.includes(`href="${href}"`), `links to ${href}`);
  }

  // Deep-links to all 5 target-term insight guides
  for (const href of [
    '/blog/ai-automation-agency-india',
    '/blog/whatsapp-chatbot-business-india',
    '/blog/ai-voice-receptionist-hindi-english',
    '/blog/real-estate-crm-india',
    '/blog/website-that-loads-fast-and-sells'
  ]) {
    assert.ok(html.includes(`href="${href}"`), `links to ${href}`);
  }

  // Deep-links to all 6 published case studies
  for (const href of [
    '/case-study/kinetic-logistics',
    '/case-study/luxe-estates',
    '/case-study/noir-clinic',
    '/case-study/velvet-co',
    '/case-study/hearth-home',
    '/case-study/pulse-fit-os'
  ]) {
    assert.ok(html.includes(`href="${href}"`), `links to ${href}`);
  }

  // llms.txt and llms-full.txt updated
  const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
  assert.ok(llms.includes('India services (AI automation, WhatsApp chatbots, Hindi voice agents, real estate CRM, websites and custom software)'), 'llms.txt describes /faq India coverage');
  const llmsFull = fs.readFileSync(path.join(dist, 'llms-full.txt'), 'utf8');
  assert.ok(llmsFull.includes('What does Zykken automate as an AI automation agency in India?'), 'llms-full.txt includes new India FAQ');
});
