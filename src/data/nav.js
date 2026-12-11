import { site } from './content.js';
import { MENU_PICKS } from './offeringFilters.js';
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
    // 5 Dec 2026, chosen by the user ("Quiet tiles"): each industry in a light grey tile, light cyan under the pointer,
    // with its link's one-line `detail` (the site's own wording). Header.jsx, TileMenu.
    tiles: true,
    columns: [
      {
        title: 'C&I',
        to: '/industries/c-and-i',
        links: [
          { label: 'BESS', detail: 'Battery energy storage', to: '/industries/c-and-i' }, // 27 Nov 2026: "offerings" taken off every Industries link
          // "Built for C&I" was taken off this menu on 5 Nov 2026 (the band stays on the Industries page)
        ],
      },
      {
        title: 'EV',
        to: '/industries/ev',
        links: [{ label: 'Power Converters', detail: 'AC-DC · DC-DC · Bidirectional', to: '/industries/ev' }],
      },
      // Data Centers (17 Nov 2026): the third range on the Industries page
      {
        title: 'Data Centers',
        to: '/industries/data-centers',
        links: [{ label: 'Data Center', detail: 'Ultracapacitor spike buffering', to: '/industries/data-centers' }],
      },
      // Mobility (20 Nov 2026): the fourth range, OXTO Flywheels
      {
        title: 'Mobility',
        to: '/industries/mobility',
        links: [{ label: 'Flywheel', detail: 'Energy stored as motion', to: '/industries/mobility' }],
      },
      // Defence (25 Nov 2026): the fifth range (content to come)
      {
        title: 'Defence',
        to: '/industries/defence',
        links: [{ label: 'Defence', detail: 'Cold start, DC power and backup', to: '/industries/defence' }],
      },
    ],
  },
  // Offering (the /products page): the three product types open the page on their tile. The "In the field" column
  // (ultracapacitor pages, KranKing) is off the menu since the team review of 4 Nov 2026; the pages themselves stay.
  {
    label: 'Offerings', // was "Offering" (16 Nov 2026)
    to: '/products',
    // One column per type, laid out like the Industries menu (21 Nov 2026; was one "By type" list). Each thing a type
    // covers has its own line (27 Nov 2026; was one comma-separated line). The "Product Catalogue (PDF)" link under the
    // columns opens the PDF in a new tab (`newTab`).
    footer: [{ label: 'Product Catalogue (PDF) ↗', href: site.catalogUrl, strong: true, newTab: true }],
    columns: [
      { title: 'BESS', to: '/products?type=bess', links: [{ label: 'Battery energy storage', to: '/products?type=bess' }] },
      // 11 Dec 2026: each line opens its tab filtered to just those products (offeringFilters.js MENU_PICKS); the
      // column heading still opens the whole tab
      { title: 'Power Converters', to: '/products?type=pcs', links: MENU_PICKS.pcs.map(({ id, label }) => ({ label, to: `/products?type=pcs&pick=${id}` })) },
      { title: 'Ultracapacitors', to: '/products?type=uc', links: MENU_PICKS.uc.map(({ id, label }) => ({ label, to: `/products?type=uc&pick=${id}` })) },
      { title: 'Flywheel', to: '/products?type=fw', links: [{ label: 'Flywheel energy storage', to: '/products?type=fw' }] }, // was "Coming soon" (27 Nov 2026)
      { title: 'EV Trolley', to: '/products?type=evt', links: [{ label: 'Electric utility trolleys', to: '/products?type=evt' }] },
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
      // 27 Nov 2026: "Our Name" renamed Brand Story, and "Partners" renamed Trusted Brands, listing the brands we carry
      { title: 'Brand Story', to: '/about#name', links: [{ label: 'How Faradigm® was coined', to: '/about#name' }] },
      {
        title: 'Trusted Brands',
        to: '/about#trusted',
        links: ['Titan Smart Energy', 'Skeleton Technologies', 'Maxwell Power'].map((label) => ({ label, to: '/about#trusted' })),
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
      // The Contact page lists the registered office only (the Mohasa works address was taken off it 5 Nov 2026, the
      // Mandideep one 2 Dec 2026)
      {
        title: 'Visit Us',
        to: '/contact#address',
        links: [
          { label: 'Arera Colony, Bhopal (M.P.)', to: '/contact#address' },
        ],
      },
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
