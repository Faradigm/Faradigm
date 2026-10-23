import { site } from './content.js';
// Used only by the hidden menus below:
// import { applicationTabs, processSteps } from './content.js';
import { cases } from './cases.js';
import { powerConversion } from './powerConversion.js';
// import { slugify } from '../lib/slug.js'; // used only by the hidden Solutions menu

const enquire = (name) => `/contact?product=${encodeURIComponent(name)}`;

// One entry per top-level menu item. Each has columns for its mega-menu dropdown:
// a column has a heading (which links to a page) and a list of links.
// A link is { label, to } for a page in this app, or { label, href } for mailto/tel/external.

// Hidden with the Solutions menu:
// const tab = (id) => applicationTabs.find((t) => t.id === id);
// const appLinks = (id) => tab(id).items.map((label) => ({ label, to: `/solutions/${id}#${slugify(label)}` }));

/**
 * The mega-menu. The Products dropdown has three columns: energy storage, power conversion (the three
 * module collections in data/powerConversion.js) and defence.
 * The site shows five pages: Home, Products, About Us, Solutions (the portfolio of work) and Contact Us.
 * The old Solutions menu, Service Support and News are commented out below (their pages are kept in the
 * codebase, see App.jsx).
 * An item with `plain: true` is a simple link with no dropdown.
 */
export const buildMenu = ({ categories }) => [
  { label: 'Home', to: '/', plain: true, columns: [] },
  {
    label: 'Products',
    to: '/products',
    columns: [
      {
        title: 'Energy Storage Solutions',
        to: '/products#range',
        links: [
          { label: '50 kW BESS', to: enquire('50 kW BESS') },
          { label: '125 kW BESS', to: enquire('125 kW BESS') },
        ],
      },
      {
        title: 'Power Conversion Solutions',
        to: '/products',
        // AC-DC, DC-DC and bidirectional modules, each with its power range under the name
        links: powerConversion.map((c) => ({ label: c.title, detail: c.detail, to: `/products/category/${c.slug}` })),
      },
      {
        title: 'Defence Solutions',
        to: '/products#range',
        links: [
          { label: 'KranKing', to: '/work/mil-grade-ultracapacitors' },
          { label: 'AAPM', to: enquire('AAPM power module') },
        ],
      },
    ],
    footer: [
      { label: 'Product Catalogue (PDF) ↗', href: site.catalogUrl, strong: true },
      { label: 'Faradigm® Ultracapacitors', to: '/products/faradigm-ultracapacitors' },
      { label: 'Other Ultracapacitor OEMs', to: '/products/oem-ultracapacitors' },
      { label: 'KranKing jump-start module', to: '/work/mil-grade-ultracapacitors' },
    ],
  },
  /* Hidden: Solutions
  {
    label: 'Solutions',
    to: '/solutions/proven',
    columns: [
      { title: 'Proven Capabilities', to: '/solutions/proven', links: appLinks('proven') },
      { title: 'Under the Radar', to: '/solutions/radar', links: appLinks('radar') },
      { title: 'Defence', to: '/solutions/defence', links: appLinks('defence') },
      {
        title: 'Application Engineering',
        to: '/work',
        links: [
          ...cases.map((c) => ({ label: c.title, to: `/work/${c.slug}` })),
          { label: 'OEM applications', to: '/solutions/oem' },
        ],
      },
    ],
  },
  */
  {
    label: 'About Us',
    to: '/about',
    columns: [
      {
        title: 'Company',
        to: '/about',
        links: [
          { label: 'About Faradigm®', to: '/about' },
          { label: 'Registered trademark', to: '/about#trademark' },
          { label: 'Questions', to: '/about#faq' },
          { label: 'Aartech Solonics Ltd. ↗', href: site.aartech },
        ],
      },
      // The Our Name and Testimonials pages are hidden; the same sections now sit on the About page
      // { title: 'Our Name', to: '/about/name', links: [{ label: 'How Faradigm® was coined', to: '/about/name' }] },
      { title: 'Our Name', to: '/about#name', links: [{ label: 'How Faradigm® was coined', to: '/about#name' }] },
      {
        title: 'Trust',
        to: '/about#trusted',
        links: [
          { label: 'Trusted by', to: '/about#trusted' },
          { label: 'Testimonials', to: '/about#testimonials' },
        ],
      },
    ],
  },
  {
    label: 'Solutions',
    to: '/work',
    columns: [
      {
        title: 'Case Studies',
        to: '/work',
        links: cases.map((c) => ({ label: c.title, meta: c.tag, to: `/work/${c.slug}` })),
      },
      {
        title: 'Products in the field',
        to: '/products/faradigm-ultracapacitors',
        links: [
          { label: 'Faradigm® Ultracapacitors', to: '/products/faradigm-ultracapacitors' },
          { label: 'Other Ultracapacitor OEMs', to: '/products/oem-ultracapacitors' },
        ],
      },
    ],
  },
  /* Hidden: Service Support and News
  {
    label: 'Service Support',
    to: '/support',
    columns: [
      {
        title: 'Application Support',
        to: '/support',
        links: processSteps.map((s) => ({ label: s.title, to: `/support#step-${s.n}` })),
      },
      {
        title: 'OEM Support',
        to: '/solutions/oem',
        links: [
          { label: 'OEM application requirements', to: '/solutions/oem' },
          { label: 'Other OEM integrations', to: '/products/oem-ultracapacitors' },
        ],
      },
      { title: 'Pain Point', to: '/contact', links: [{ label: 'Share your pain point', to: '/contact' }] },
    ],
  },
  {
    label: 'News',
    to: '/news',
    columns: [
      {
        title: 'Milestones',
        to: '/news',
        links: [
          { label: 'Incorporated in 2017', to: '/news#incorporated' },
          { label: 'MIL grade JS55555 qualified', to: '/news#mil-grade' },
          { label: 'Project UPLIFT', to: '/news#uplift' },
        ],
      },
      { title: 'Updates', to: '/news#updates', links: [{ label: 'Company announcements', to: '/news#updates' }] },
    ],
  },
  */
  {
    label: 'Contact Us',
    to: '/contact',
    columns: [
      {
        title: 'Get in Touch',
        to: '/contact',
        links: [
          { label: 'Send an enquiry', to: '/contact' },
          { label: site.email, href: `mailto:${site.email}` },
          { label: site.phoneDisplay, href: site.phoneHref },
        ],
      },
      { title: 'Visit Us', to: '/contact#address', links: [{ label: 'Mohasa-Babai, Narmadapuram (M.P.)', to: '/contact#address' }] },
      { title: 'Partnerships', to: '/contact#partner', links: [{ label: 'Start a conversation', to: '/contact#partner' }] },
    ],
  },
];

// Flat list for the search box: every page and every anchor the menu reaches.
export const buildSearchIndex = (menu, { categories, products }) => {
  const seen = new Set();
  const out = [];
  const add = (title, to, group, kw = '') => {
    if (seen.has(to + title)) return;
    seen.add(to + title);
    out.push({ title: title.replace(/ ↗$/, ''), to, group, kw });
  };
  products.forEach((p) => add(p.model, `/products/${p.slug}`, 'Products', p.sub));
  categories.forEach((c) => add(c.title, `/products/category/${c.slug}`, 'Products'));
  add('Product Catalogue', '/products', 'Products', 'catalog catalogue pdf download brochure');
  menu.forEach((m) => {
    add(m.label, m.to, 'Page');
    m.columns.forEach((c) => {
      add(c.title, c.to, m.label);
      c.links.filter((l) => l.to).forEach((l) => add(l.label, l.to, m.label));
    });
  });
  return out;
};
