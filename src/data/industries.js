// The Industries page (/industries), from the team's content of 2 Nov 2026 (docs/industries-content-preview) and the
// high-fidelity wireframe (docs/page-wireframes/industries.html). Two ranges: C&I = the BESS offerings, EV = the
// Power Converter offerings. Pictures live in public/industries.

export const INDUSTRY_RANGES = [
  {
    id: 'bess',
    name: 'C&I',
    sub: 'BESS offerings',
    // The Home hero's photo while C&I is highlighted. Stand-in until the team sends a site photo: Unsplash photo by
    // Eric Stoynov (Unsplash License), cropped to 16:9 in public/home
    hero: { src: '/home/ci-hero.webp', srcSet: '/home/ci-hero-960.webp 960w, /home/ci-hero.webp 1600w', w: 1600, h: 900, alt: 'Battery energy storage racks for commercial and industrial sites' },
    text: [
      'Every business knows the sting of a surprise power bill, or the silence when the power cuts out mid-operation. FaraDigm provides integrated energy storage solutions that help shave peak charges and keep your operations powered through any outage.',
      'We offer more than just a battery, our solutions offer Smart Operation, so you always know what your energy is doing, Enhanced Reliability you can count on, and the ability to scale with your growth, all of that with Low Maintenance.',
      'So you spend less, waste less, and never stop.',
    ],
    save: 'See how much your site can save',
    // "Built for C&I": a round picture and a name each (descriptions not required).
    // manufacturing.webp is a stand-in framed to match the set: Pixabay vector 7466770, Pixabay Content License.
    built: [
      ['manufacturing', 'Manufacturing Plants'],
      ['heavy-industries', 'Heavy Industries'],
      ['cold-chain', 'Warehousing & Cold Chains'],
      ['hotels', 'Hotels'],
      ['ev-charging', 'EV Charging Hubs'],
      ['shopping', 'Shopping Complexes'],
      ['hospitals', 'Hospitals'],
      ['universities', 'Universities'],
    ],
    // The BESS cabinets. Power-Bank 50K/120HB has no photo of its own yet, so it shows the 50 kW Power-Bank cabinet.
    products: [
      { model: 'Power-Bank 50K/100HB', line: '50 kW · Air Cooled · 1350 kg', img: '/industries/bess-50kw.webp' },
      { model: 'Power-Bank 50K/120HB', line: '50 kW · Air Cooled · 1500 kg', img: '/industries/bess-50kw.webp' },
      { model: 'Power-Source 125K/261L', line: '125 kW · Liquid Cooled · 2800 kg', img: '/industries/bess-125kw.webp' },
    ],
  },
  {
    id: 'pcs',
    name: 'EV',
    sub: 'Power Converter offerings',
    // The Home hero's photo while EV is highlighted: the same stand-in as the large photo below
    hero: { src: '/industries/ev-range.webp', srcSet: '/industries/ev-range-960.webp 960w, /industries/ev-range.webp 1920w', w: 1920, h: 1280, focus: '60% 50%', alt: 'An electric car charging at an EV charging station' },
    text: [
      'FaraDigm offers compact, efficient and easy to integrate Power Converters, with built-in protections and low standby consumption, which are made to meet safety and compliance standards, from simple designs to high-reliability systems. Backed by FaraDigm’s Specialists you can reach directly.',
    ],
    // Stand-in until the team sends its own: Unsplash photo by smart-me AG (Unsplash License)
    photo: { src: '/industries/ev-range-960.webp', srcSet: '/industries/ev-range-960.webp 960w, /industries/ev-range.webp 1920w', w: 1920, h: 1280, alt: 'A white electric car charging at a charging station' },
    // Only 4 Power Converters on this page; photos and links come from the catalogue (same model)
    products: [
      { model: 'MXR150060B-850', line: 'AC-DC · 1500 V · <29 kg' },
      { model: 'MXR100060B', line: 'AC-DC · 1000 V · <27 kg' },
      { model: 'MXR200050B', line: 'AC-DC · 2000 V · <24 kg' },
      { model: 'MXR150050B', line: 'AC-DC · 1500 V · ≤23 kg' },
    ],
  },
];
