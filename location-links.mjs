import {escapeHtml as e, icon, tag} from './layout.mjs';

// Contextual links describing availability only. Published case studies remain
// identified as projects in Indian cities outside Chandigarh.
const ai = '/ai-agency-chandigarh#ai-automation-chandigarh';
const web = '/ai-agency-chandigarh#website-agency-chandigarh';

export const locationContexts = {
  'services/flowback': {
    text: 'Zykken’s Business Automation service handles lead routing, onboarding, documents and reporting around your existing tools. We build it for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide.',
    local: ['AI automation agency in Chandigarh', ai]
  },
  'services/carryline': {
    text: 'Zykken’s WhatsApp & Voice AI Agents service answers and qualifies enquiries in Hindi and English, and hands conversations to your team with their context. We build it for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide.',
    local: ['AI automation, WhatsApp and voice agents in Chandigarh', ai]
  },
  'services/intentpath': {
    text: 'Zykken’s Website Design & Development service brings copy, design, build and measurement into one project, and websites can be built in Hindi and English. We build websites for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide.',
    local: ['Website agency in Chandigarh', web]
  },
  'services/previewops': {
    text: 'Zykken’s Custom Software & Portals service builds custom portals, dashboards, member apps and internal tools with a preview step before changes go live. We build it for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide.',
    local: ['AI agency in Chandigarh', ai]
  },
  'services/pledgedesk': {
    text: 'Zykken’s CRM & Lead Follow-up service builds a custom CRM around how your team sells, tracking leads and the commitments made in conversations. We build it for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide.',
    local: ['AI agency and CRM services in Chandigarh', ai]
  },
  about: {
    text: 'Zykken is based in Chandigarh, India, and builds custom systems for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide. Our published case studies are with businesses in Mumbai, Delhi, Pune, Goa, Kochi and Bengaluru.',
    local: ['AI agency in Chandigarh', '/ai-agency-chandigarh']
  },
  contact: {
    text: 'Wherever your business is — Chandigarh and the Tricity (Mohali and Panchkula), elsewhere in India or worldwide — every project starts with a free 30-minute audit. Tell us about your workflow and current tools through the form above or by email at info@zykken.com.',
    local: ['AI agency and website agency in Chandigarh', '/ai-agency-chandigarh']
  },
  process: {
    text: 'From our base in Chandigarh, India, we follow the same three stages — map and scope, prove and build, then validate and launch — for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide. During the build, you receive a Loom update every 48 hours.',
    local: ['How Chandigarh and Tricity businesses can start', '/ai-agency-chandigarh']
  },
  'blog/how-to-choose-an-ai-automation-agency': {
    text: 'Zykken is based in Chandigarh, India, and builds custom AI workflows, WhatsApp chatbots and Hindi and English AI voice agents for companies in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide. Our published case studies are projects for businesses in other Indian cities.',
    local: ['AI automation agency in Chandigarh', '/ai-agency-chandigarh']
  },
  'blog/ai-automation-agency-india': {
    text: 'The projects in this guide are in Goa, Kochi and Mumbai. Zykken itself is based in Chandigarh, and we build AI automation for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide.',
    local: ['AI automation agency in Chandigarh', ai]
  },
  'blog/whatsapp-chatbot-business-india': {
    text: 'The WhatsApp projects in this guide are in Mumbai, Pune and Goa. From our base in Chandigarh, we build Hindi and English WhatsApp chatbots for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide.',
    local: ['AI agency in Chandigarh', ai]
  },
  'blog/ai-voice-receptionist-hindi-english': {
    text: 'Noir Clinic is in Pune. Zykken is based in Chandigarh, and we build Hindi and English AI voice agents and WhatsApp chatbots for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide.',
    local: ['AI agency in Chandigarh', ai]
  },
  'blog/website-that-loads-fast-and-sells': {
    text: 'The website projects in this guide are in Delhi and Kochi. Zykken is based in Chandigarh, and we design and build websites, including Hindi and English websites, for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide.',
    local: ['Website agency in Chandigarh', web]
  },
  'blog/real-estate-crm-india': {
    text: 'The CRM projects in this guide are in Mumbai and Kochi. Zykken is based in Chandigarh, and we build custom CRM and lead follow-up for businesses in Chandigarh and the Tricity (Mohali and Panchkula), across India and worldwide.',
    local: ['AI agency and CRM services in Chandigarh', ai]
  }
};

export function locationSection(key) {
  const c = locationContexts[key];
  if (!c) return '';
  const links = [
    c.local,
    key === 'about' ? ['Our published work across India', '/work'] : ['See our published work', '/work'],
    ['FAQs for Chandigarh and worldwide projects', '/faq#chandigarh-worldwide']
  ];
  if (key.startsWith('blog/')) {
    return '<aside class="article-related article-location" id="where-we-work" aria-labelledby="where-we-work-title"><h3 id="where-we-work-title">Where we work: Chandigarh, India and worldwide</h3><p>' + e(c.text) + '</p><ul>' + links.map(([label, href]) => '<li><a class="detail-text-link" href="' + e(href) + '">' + e(label) + ' ' + icon('arrow') + '</a></li>').join('') + '</ul></aside>';
  }
  return '<div class="topic-page"><section class="section section-tight" id="where-we-work" aria-labelledby="where-we-work-title"><div class="container"><div class="topic-related surface"><div>' + tag('Where we work') + '<h2 id="where-we-work-title">Chandigarh, India<br><span>and worldwide.</span></h2><p>' + e(c.text) + '</p></div><div class="topic-related-links">' + links.map(([label, href]) => '<a class="topic-text-link" href="' + e(href) + '">' + e(label) + icon('arrow') + '</a>').join('') + '</div></div></div></section></div>';
}
