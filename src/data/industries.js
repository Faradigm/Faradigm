// The Industries page (/industries), from the team's content of 2 Nov 2026 (docs/industries-content-preview) and the
// high-fidelity wireframe (docs/page-wireframes/industries.html). Two ranges: C&I = the BESS offerings, EV = the
// Power Converter offerings. Pictures live in public/industries.

export const INDUSTRY_RANGES = [
  {
    id: 'bess',
    name: 'C&I',
    sub: 'BESS offerings',
    // The Home hero's photos while C&I is highlighted (5 Nov 2026, from the team): a factory office and warehouse at
    // dusk, and an industrial park by day. Each time C&I comes round the hero shows the next one (as EV does). The
    // first is the opening photo of the page, so it loads first. (Replaced the Unsplash stand-in, public/home/ci-hero.webp.)
    hero: [
      { src: '/home/ci-hero-1.webp', srcSet: '/home/ci-hero-1-960.webp 960w, /home/ci-hero-1.webp 1536w', w: 1536, h: 1024, focus: '50% 62%', alt: 'A factory office and warehouse with delivery trucks at dusk' },
      { src: '/home/ci-hero-2.webp', srcSet: '/home/ci-hero-2-960.webp 960w, /home/ci-hero-2.webp 1536w', w: 1536, h: 1024, focus: '50% 58%', alt: 'An industrial park with a factory, warehouses with solar roofs and wind turbines beyond' },
    ],
    // CONTENT 04: a headline and the intro line, then (5 Nov 2026) three paragraphs in place of the five square
    // banners. The last paragraph is set a little stronger, as the closing thought.
    lead: 'Surprise power bills. Sudden outages. Both end here.',
    text: [
      'FaraDigm’s integrated energy storage turns your power problems into your advantage.',
      'Is your factory or facility paying more for power than it should? For most commercial and industrial businesses, the problem isn’t how much energy you use. It’s when you use it. Our energy storage system charges during low-tariff hours and powers your operations when rates peak, so Time-of-Use metering finally works in your favour. Demand spikes get flattened, fixed energy charges come down, and your monthly bill becomes something you can plan around instead of dread.',
      'It also frees you from the diesel dependency that eats into your margins. Run your DG sets less and you save on fuel, reduce noise on the shop floor and cut the maintenance that comes with them. And when the grid goes down, your operations don’t. Production stays on track, and your machinery and sensitive equipment are protected from the voltage dips and sudden shutdowns that cause costly damage and downtime.',
      'This is more than a battery. It brings smart operation that adapts to your load patterns, enhanced reliability for your most critical processes, and scalability that grows as your facility expands, all with low maintenance so your team can stay focused on production.',
    ],
    close: 'Spend less. Waste less. Never stop.',
    // The line in the band, then the OFFERINGS button after it (5 Nov 2026: only "Get Your Savings Estimate" stays)
    save: ['Get Your Savings Estimate'],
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
    // The BESS cabinets on the same stage as EV's (5 Nov 2026): the two cut-out photos, the front one first; click the
    // one at the back to bring it forward (components/industries/CabinetStage.jsx)
    stage: [
      { src: '/products/card/bess-50kw.webp?v=3', w: 344, h: 750, label: 'Power-Bank · 50 kW', alt: 'FaraDigm Power-Bank 50K/100HB battery energy storage cabinet, 50 kW, 100.48 kWh' },
      { src: '/products/card/bess-125kw.webp?v=3', w: 526, h: 713, label: 'Power-Source · 125 kW', alt: 'FaraDigm Power-Source 125K/261L battery energy storage cabinet, 125 kW, 261 kWh' },
    ],
    stageText: { caption: 'FaraDigm BESS cabinets', tag: 'C&I · BESS', big: 'BESS' },
    // The BESS cabinets (Power-Bank 50K/120HB removed from the range, 5 Nov 2026): the same cut-out photos as the
    // Offering cards (no sky behind them), `cutout` gives them the soft shadow
    products: [
      { model: 'Power-Bank 50K/100HB', line: '50 kW · Air Cooled · 1350 kg', img: '/products/card/bess-50kw.webp?v=3', cutout: true },
      { model: 'Power-Source 125K/261L', line: '125 kW · Liquid Cooled · 2800 kg', img: '/products/card/bess-125kw.webp?v=3', cutout: true },
    ],
  },
  {
    id: 'pcs',
    name: 'EV',
    sub: 'Power Converter offerings',
    // The Home hero's photos while EV is highlighted (5 Nov 2026, from the team): two EV charging hubs by a city road.
    // Each time EV comes round the hero shows the next one. Focus keeps the chargers in view on the right, clear of the
    // words on the left. (Was the stand-in /industries/ev-range.webp, still used further down the Industries page.)
    hero: [
      { src: '/home/ev-hero-1.webp', srcSet: '/home/ev-hero-1-960.webp 960w, /home/ev-hero-1.webp 1536w', w: 1536, h: 1024, focus: '50% 62%', alt: 'Electric cars passing a solar-roofed EV charging station' },
      { src: '/home/ev-hero-2.webp', srcSet: '/home/ev-hero-2-960.webp 960w, /home/ev-hero-2.webp 1536w', w: 1536, h: 1024, focus: '50% 55%', alt: 'An electric bus and cars by an EV charging hub with battery storage containers' },
    ],
    // CONTENT 38/15: the small line, then (5 Nov 2026) two paragraphs in place of the seven banners and the old
    // intro line (the first paragraph now carries it). The last paragraph is set a little stronger. The team review
    // of 4 Nov 2026 took off the headline and the second small line. The closing line will change; new wording to come.
    minis: ['Compact. Efficient. Ready to integrate.'],
    text: [
      'Building the next big EV solution? Start with a power platform that’s ready when you are. FaraDigm Power Converters are compact and highly efficient modules that drop straight into your EV solutions. They have built-in protection and offer low standby consumption. Design once and build your entire range on a single platform, so one module family powers your every solution. And if you need something specific, our modules can be customized to your configuration requirements, giving you the power stage your design was made for, not a compromise.',
      'This is more than a module. It’s easy integration, custom options, proven reliability and scalability that grows with you, with specialists just a call away.',
    ],
    close: 'Spend less. Charge more. Never slow down.',
    // The EV cabinet stage (three power supply cabinets) was taken off the EV tab (5 Nov 2026); C&I keeps its stage.
    // To bring it back, uncomment:
    // // The team's own cabinet photos (5 Nov 2026), cut out of their backgrounds and stood together on a stage
    // // (components/industries/CabinetStage.jsx). Sent at 300 px wide; swap in larger cut-outs with the same names
    // // when the team has the originals. Order: left, centre (front), right.
    // stage: [
    //   { src: '/industries/ev-cabinet-60kw.webp', w: 154, h: 307, label: '1000 VDC · 60 kW', alt: 'FaraDigm 1000 VDC 60 kW power supply cabinet with its control panel' },
    //   { src: '/industries/ev-cabinet-45a.webp', w: 262, h: 376, label: '1000 V · 45 A', alt: 'FaraDigm 1000 V 45 A power supply cabinet with its rack of power modules' },
    //   { src: '/industries/ev-cabinet-outputs.webp', w: 289, h: 380, label: 'Output termination', alt: 'FaraDigm power supply cabinet from the side, with its output termination sockets' },
    // ],
    // Only 4 Power Converters on this page; photos and links come from the catalogue (same model)
    products: [
      { model: 'MXR150060B-850', line: 'AC-DC · 1500 V · <29 kg' },
      { model: 'MXR100060B', line: 'AC-DC · 1000 V · <27 kg' },
      { model: 'MXR200050B', line: 'AC-DC · 2000 V · <24 kg' },
      { model: 'MXR150050B', line: 'AC-DC · 1500 V · ≤23 kg' },
    ],
  },
];
