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
    // CONTENT 04 as sent on 4 Nov 2026 (docs/industries-content-preview): a headline, one intro line, five square
    // banners as points, and a closing line. Wording may change once the team sees it on the site.
    lead: 'Surprise power bills. Sudden outages. Both end here.',
    text: ['FaraDigm’s integrated energy storage turns your power problems into your advantage.'],
    points: [
      { title: 'Store smart.', text: 'Charge on cheap. Use it when tariffs peak. Let ToU metering work for you.' },
      { title: 'Shave the peaks.', text: 'Flatten demand spikes. Cut fixed energy charges.' },
      { title: 'Ditch the diesel.', text: 'Run DG sets less. Save on fuel, noise and maintenance.' },
      { title: 'Stay powered.', text: 'Beat outages. Protect your equipment with steadier power.' },
      { title: 'More than a battery:', text: 'Smart Operation. Enhanced Reliability. Scalable as you grow. Low Maintenance.' },
    ],
    close: 'Spend less. Waste less. Never stop.',
    // The line in the band, then the OFFERINGS button after it (amended 4 Nov 2026; was "See how much your site can save")
    save: ['Get Your Savings Estimate', 'Talk to Our Energy Experts', 'See How It Works'],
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
    // CONTENT 38 as sent on 4 Nov 2026 (docs/industries-content-preview): one small line of points, one intro line,
    // seven points as banners and a closing line, in the same layout as C&I. The team review of 4 Nov 2026 took off
    // the headline ("Power that keeps up with every EV.") and the second small line (Design faster · Charge smarter ·
    // Scale freely). The closing line will change; new wording to come from the team.
    minis: ['Compact. Efficient. Ready to integrate.'],
    text: ['FaraDigm Power Converters are compact, highly-efficient modules that drop straight into your EV designs, with built-in protection and low standby consumption.'],
    points: [
      { title: 'Design once.', text: 'One module family powers every EV your customers plug in. Build your entire range on a single platform.' },
      { title: 'Made to fit.', text: 'Need something specific? Our modules can be customized to your voltage, current and configuration needs, so your product gets the power stage it was designed for, not a compromise.' },
      { title: 'Stay at full speed.', text: 'Chargers keep their promised speed, even in harsh climates and high-heat sites.' },
      { title: 'Waste less.', text: 'Efficient power means less heat, lower running costs for your buyers and a quieter fit for urban spaces.' },
      { title: 'Scale freely.', text: 'Grow from compact units to high-power systems, and step into storage-integrated and V2G-ready products when you’re ready.' },
      { title: 'Ship with confidence.', text: 'Built-in protection, easy diagnostics, low standby consumption and certified quality mean fewer service calls and a faster path from prototype to market.' },
      { title: 'More than a module:', text: 'Easy Integration. Custom Options. Proven Reliability. Scalable as you grow. Specialists a call away.' },
    ],
    close: 'Spend less. Charge more. Never slow down.',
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
