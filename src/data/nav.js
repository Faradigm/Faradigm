import { site } from './content.js';
// Used only by the hidden menus below:
// import { applicationTabs, processSteps } from './content.js';
// import { cases } from './cases.js'; // used only by the hidden Solutions menu
// import { powerConversion } from './powerConversion.js'; // the Power Conversion menu column, replaced by Offering's By type
// import { slugify } from '../lib/slug.js'; // used only by the hidden Solutions menu

// const enquire = (name) => `/contact?product=${encodeURIComponent(name)}`; // used only by the old Products menu

// One entry per top-level menu item. Each has columns for its mega-menu dropdown:
// a column has a heading (which links to a page) and a list of links.
// A link is { label, to } for a page in this app, or { label, href } for mailto/tel/external.

// Hidden with the Solutions menu:
// const tab = (id) => applicationTabs.find((t) => t.id === id);
// const appLinks = (id) => tab(id).items.map((label) => ({ label, to: `/solutions/${id}#${slugify(label)}` }));

/**
 * The mega-menu, in the order Home, Industries, Offering (team review, 4 Nov 2026). Industries has C&I, EV and Data Centers; the
 * Offering dropdown lists the two types (BESS, Power Converters).
 * The site shows five pages: Home, Offering (/products), Industries, About Us and Contact Us.
 * The old Solutions menu, Service Support and News are commented out below (their pages are kept in the
 * codebase, see App.jsx).
 * An item with `plain: true` is a simple link with no dropdown.
 */
export const buildMenu = ({ categories }) => [
  { label: 'Home', to: '/', plain: true, columns: [] },
  {
    label: 'Industries',
    to: '/industries',
    columns: [
      {
        title: 'C&I',
        to: '/industries/c-and-i',
        links: [
          { label: 'BESS offerings', to: '/industries/c-and-i' },
          // "Built for C&I" was taken off this menu on 5 Nov 2026 (the band stays on the Industries page)
        ],
      },
      {
        title: 'EV',
        to: '/industries/ev',
        links: [{ label: 'Power Converter offerings', to: '/industries/ev' }],
      },
      // Data Centers (17 Nov 2026): the third range on the Industries page
      {
        title: 'Data Centers',
        to: '/industries/data-centers',
        links: [{ label: 'Data Center offerings', to: '/industries/data-centers' }],
      },
      // Mobility (20 Nov 2026): the fourth range, OXTO Flywheels
      {
        title: 'Mobility',
        to: '/industries/mobility',
        links: [{ label: 'Flywheel offerings', to: '/industries/mobility' }],
      },
      // Defence (25 Nov 2026): the fifth range (content to come)
      {
        title: 'Defence',
        to: '/industries/defence',
        links: [{ label: 'Defence offerings', to: '/industries/defence' }],
      },
    ],
  },
  // Offering (the /products page): the three product types open the page on their tile. The "In the field" column
  // (ultracapacitor pages, KranKing) is off the menu since the team review of 4 Nov 2026; the pages themselves stay.
  {
    label: 'Offerings', // was "Offering" (16 Nov 2026)
    to: '/products',
    // One column per type, the type's name over one line, laid out like the Industries menu (21 Nov 2026; was one
    // "By type" list)
    columns: [
      { title: 'BESS', to: '/products?type=bess', links: [{ label: 'Battery energy storage', to: '/products?type=bess' }] },
      { title: 'Power Converters', to: '/products?type=pcs', links: [{ label: 'AC-DC, DC-DC and bidirectional', to: '/products?type=pcs' }] },
      { title: 'Ultracapacitors', to: '/products?type=uc', links: [{ label: 'Boxes, bank assemblies, modules and units', to: '/products?type=uc' }] },
      { title: 'Flywheel', to: '/products?type=fw', links: [{ label: 'Coming soon', to: '/products?type=fw' }] },
      { title: 'EV Trolley', to: '/products?type=evt', links: [{ label: 'Electric utility trolleys', to: '/products?type=evt' }] },
    ],
    footer: [
      { label: 'Product Catalogue (PDF) ↗', href: site.catalogUrl, strong: true },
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
          { label: 'Our Specialists', to: '/about#leadership' },
          { label: 'Aartech Solonics Ltd. ↗', href: site.aartech },
        ],
      },
      // The Our Name and Testimonials pages are hidden; the same sections now sit on the About page
      // { title: 'Our Name', to: '/about/name', links: [{ label: 'How Faradigm® was coined', to: '/about/name' }] },
      { title: 'Our Name', to: '/about#name', links: [{ label: 'How Faradigm® was coined', to: '/about#name' }] },
      {
        title: 'Partners',
        to: '/about#trusted',
        links: [{ label: 'Trusted Brands We Carry', to: '/about#trusted' }],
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
      // The Contact page lists the registered office (the works address was taken off it, 5 Nov 2026)
      { title: 'Visit Us', to: '/contact#address', links: [{ label: 'Arera Colony, Bhopal (M.P.)', to: '/contact#address' }] },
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
