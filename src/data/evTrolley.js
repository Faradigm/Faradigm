// Offerings · EV Trolley (21 Nov 2026): the Electric Utility Trolley V3.0, from the team's catalogue
// (public/catalogues/electric-utility-trolley-v3.pdf) and the wireframes for its Offerings tab and its own page.
// It lives here, not in the admin's database: its page has its own layout (pages/ProductEvTrolley.jsx).
// On the Offerings card the 250 kg figure and the Load Capacity filter are left out, on request.

export const EVT_SLUG = 'electric-utility-trolley-v3';
export const EVT_PATH = `/products/${EVT_SLUG}`;
const enquire = (name) => `/contact?product=${encodeURIComponent(name)}`;

export const EVT = {
  model: 'Electric Utility Trolley V3.0',
  sub: 'Foldable flat-bed utility trolley · Model EVT_14*07',
  tags: ['Electric Mobility', 'Material Handling'],
  description: 'A battery-operated material-handling vehicle for moving materials, components, tools and other industrial goods around factories, warehouses, workshops and manufacturing facilities. It cuts manual handling effort and gives you a reliable, efficient way to carry loads over short distances.',
  quote: enquire('Electric Utility Trolley V3.0'),
  custom: enquire('EV Trolley · custom configuration'),
  catalogue: '/catalogues/electric-utility-trolley-v3.pdf',
  photos: [
    { src: '/products/ev-trolley/trolley-render.webp', thumb: '/products/ev-trolley/trolley-render-600.webp', w: 888, h: 667, label: 'Render', alt: 'Electric Utility Trolley V3.0: a flat-bed trolley with a handlebar, a stand-on rear platform and four 16-inch off-road wheels' },
    { src: '/products/ev-trolley/trolley-diagram.webp', w: 472, h: 311, label: 'Labelled diagram', alt: 'Labelled diagram of the trolley: handle, control box, dala, battery box, differential and solid rubber wheels' },
  ],
  // The key figures beside the photo
  figures: [
    ['Load capacity', '250 kg'],
    ['Battery', '48 V / 30 Ah'],
    ['Range per charge', '10–15 km'],
    ['Speed', 'More than 8–10 km/h'],
    ['Motor', '1 kW, 48 V BLDC'],
    ['Battery warranty', '3 years'],
  ],
  points: [
    '16-inch off-road solid rubber wheels',
    'Foot-operated brake',
    'Forward / reverse controls',
    'Digital power & battery-status meter',
    'Outdoor use: rain, dust & sunlight',
  ],
  hood: {
    eyebrow: 'Under the hood',
    title: 'Simple to operate. Built to be serviced.',
    parts: [
      { title: 'Motor & drive', lines: ['A 1 kW, 48 V BLDC motor provides the power for material transportation.'] },
      { title: 'Battery & electrical', lines: ['A 48 V, 30 Ah rechargeable battery supplies the motor and associated electrical components.'] },
      {
        title: 'Steering & control',
        lines: [
          'Handlebar-type steering for convenient operator control.',
          'A simple lower steering mechanism for easy assembly, maintenance and servicing.',
          'Left-side handle grip, right-side throttle, forward / reverse selection, speed selection and horn button.',
        ],
      },
      { title: 'Mechanical & structural', lines: ['Designed for industrial material transport, with a focus on strength, stability and ease of manufacturing.'] },
    ],
  },
  // Technical specifications, as numbered in the catalogue (shown as two tables of 13)
  specs: [
    ['Load capacity', '250 kg'],
    ['Wheel-to-wheel end width', '700 mm'],
    ['End-to-End length', '1400 mm'],
    ['Height: ground to handle', '1300 mm'],
    ['Stand-on rear platform', 'Yes; folding type'],
    ['Left/right handling', 'Yes; foldable arrangement'],
    ['Wheel type', '16-inch off-road solid rubber wheel'],
    ['Speed', 'More than 8–10 km/hr'],
    ['Battery', '30 Ah / 48 V; 3-year warranty'],
    ['Trolley type', 'Flat-bed type trolley with Dala'],
    ['Bed dimensions', '1000 (L) × 700 (W) mm ±5 mm'],
    ['Operating surface', 'Normal, light uneven, muddy & sandy terrain'],
    ['Approx. running per charge', '10–15 km per charge'],
    ['Preferred battery', 'Lithium-ion'],
    ['Braking type', 'Foot-operated brake'],
    ['Outdoor usage', 'Yes; rain, dust & sunlight'],
    ['Handle', 'Breakable / foldable for packing'],
    ['Battery discharged condition', 'Can run freely if battery is gone'],
    ['Stand platform', 'Folding type'],
    ['Packing size', 'Keep as minimum as possible'],
    ['Packing height constraint', '1 m × 1 m × 1.5 m (W × H × L)'],
    ['Colour', 'Black'],
    ['Handle insulation', 'Rubber insulated by H-class insulation'],
    ['Control system', 'Forward/reverse controls; ergonomic handle'],
    ['Metering', 'Power-on status & battery-status digital meter'],
    ['Charger', 'Yes'],
  ],
  // "Built for the shop floor": a drawing in a coloured ring and a name each (components/industries/LineIcon.jsx)
  built: [
    { icon: 'factory', name: 'Factories', ring: '#F0A868' },
    { icon: 'warehouse', name: 'Warehouses', ring: '#5CC4F4' },
    { icon: 'wrench', name: 'Workshops', ring: '#6CC9A0' },
    { icon: 'gear', name: 'Manufacturing facilities', ring: '#9A8BE0' },
  ],
};

/** The trolley's card on the Offerings page (same shape as the catalogue's cards in ProductsShowcase.jsx). */
export const EVT_CARD = {
  key: EVT_SLUG,
  tab: 'evt',
  model: EVT.model,
  img: '/products/ev-trolley/trolley-render-600.webp',
  badge: 'Mobility',
  power: 0,
  rangeKm: 15,
  rating: '', // the 250 kg headline is off the card, on request
  line: '48 V / 30 Ah · 10–15 km per charge · Foldable flat-bed',
  bar: null,
  to: EVT_PATH,
  // A card may sit under more than one option of a group (Category, Terrain)
  tags: {
    Category: ['Electric Mobility', 'Material handling'],
    Battery: 'Lithium-ion',
    Voltage: '48 V',
    Terrain: ['Light uneven', 'Muddy & sandy', 'Outdoor: rain, dust & sunlight'],
  },
};
