// The Industries page (/industries), from the team's content of 2 Nov 2026 (docs/industries-content-preview) and the
// high-fidelity wireframe (docs/page-wireframes/industries.html). Three ranges: C&I = the BESS offerings, EV = the
// Power Converter offerings, Data Centers (17 Nov 2026, Phase 2). Pictures live in public/industries.

export const INDUSTRY_RANGES = [
  {
    id: 'bess',
    // Its own page (17 Nov 2026, for search): /industries/c-and-i, with its own title and description
    slug: 'c-and-i',
    seo: {
      title: 'C&I Battery Energy Storage (BESS)',
      description: 'Battery energy storage for C&I sites: store low-cost or green energy, shave demand peaks, reduce DG dependence and improve resilience and power quality.',
    },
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
    ],
    // CONTENT 4 (16 Nov 2026, after the MOM of 13 Nov): the four BESS value points, each a title and its line, in
    // place of the three paragraphs. Was:
    // 'Is your factory or facility paying more for power than it should? … instead of dread.',
    // 'It also frees you from the diesel dependency … costly damage and downtime.',
    // 'This is more than a battery. … stay focused on production.',
    points: [
      { title: 'Store low-cost / green energy', text: 'Charge your battery when solar is abundant or grid power is cheapest, then use it during peak-tariff hours. Time-of-Use metering finally works in your favour.' },
      { title: 'Shave demand peaks', text: 'Flatten demand spikes and cut maximum demand charges. Your fixed energy costs come down, and your monthly bill becomes something you can plan around instead of dread.' },
      { title: 'Reduce DG dependence', text: 'Let the battery handle routine short-duration demand and backup, so your DG sets run only when truly needed. Save on fuel, cut shop-floor noise and lower maintenance costs.' },
      { title: 'Improve resilience + power quality', text: 'Smart EMS/STS orchestration picks the right energy source at the right time, balancing grid, solar, DG and battery. When the grid goes down, your operations don’t, and your machinery stays protected from voltage dips and sudden shutdowns.' },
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
    // one at the back to bring it forward (components/industries/CabinetStage.jsx). Since 20 Nov 2026 the stage is on
    // the Offerings page's BESS tab (components/offering/RangeShowcase.jsx), not on C&I: hence offerStage, not stage.
    offerStage: [
      { src: '/products/card/bess-50kw.webp?v=3', w: 344, h: 750, label: 'Power-Bank · 50 kW', alt: 'FaraDigm Power-Bank 50K/100HB battery energy storage cabinet, 50 kW, 100.48 kWh' },
      { src: '/products/card/bess-125kw.webp?v=3', w: 526, h: 713, label: 'Power-Source · 125 kW', alt: 'FaraDigm Power-Source 125K/261L battery energy storage cabinet, 125 kW, 261 kWh' },
    ],
    stageText: { caption: 'FaraDigm BESS cabinets', tag: 'C&I · BESS', big: 'BESS' },
    // Their key figures under the stage on the Offerings page (from the product cards)
    offerSpecs: [
      { label: 'Air cooled', model: 'Power-Bank 50K/100HB', figures: [['Power', '50 kW'], ['Energy', '100.48 kWh'], ['Weight', '1350 kg']] },
      { label: 'Liquid cooled', model: 'Power-Source 125K/261L', figures: [['Power', '125 kW'], ['Energy', '261 kWh'], ['Weight', '2800 kg']] },
    ],
    // The two BESS product cards at the end of C&I were taken off (CONTENT 4, 16 Nov 2026); the cabinets stay on the
    // stage above and in the Offering page. To bring the cards back, put these in `products`:
    // { model: 'Power-Bank 50K/100HB', line: '50 kW · Air Cooled · 1350 kg', img: '/products/card/bess-50kw.webp?v=3', cutout: true },
    // { model: 'Power-Source 125K/261L', line: '125 kW · Liquid Cooled · 2800 kg', img: '/products/card/bess-125kw.webp?v=3', cutout: true },
    products: [],
  },
  {
    id: 'pcs',
    slug: 'ev', // /industries/ev
    seo: {
      title: 'EV Charger Power Converter Modules',
      description: 'Compact, efficient Power Converters that drop straight into your EV chargers: built-in protection, low standby use, one platform for every model, customizable.',
    },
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
      // name/figures: shown in the EV module cabinet (16 Nov 2026), from the catalogue specs; fupl: add when supplied.
      // front: the module's own front panel, cut from its product photo; u: 2 = the slim 60 kW units, 3 = the taller 50 kW ones
      { model: 'MXR150060B-850', front: '/industries/modules/mxr150060b-850-front.webp', u: 2, name: '60 kW · 1500 V', line: 'AC-DC · 1500 V · <29 kg', figures: [['Rated power', '60 kW'], ['Output', 'Up to 1500 V DC'], ['Peak efficiency', '> 97%'], ['Weight', '< 29 kg']] },
      { model: 'MXR100060B', front: '/industries/modules/mxr100060b-front.webp', u: 2, name: '60 kW · 1000 V', line: 'AC-DC · 1000 V · <27 kg', figures: [['Rated power', '60 kW'], ['Output', 'Up to 1000 V DC'], ['Peak efficiency', '> 97%'], ['Weight', '< 27 kg']] },
      { model: 'MXR200050B', front: '/industries/modules/mxr200050b-front.webp', u: 3, name: '50 kW · 2000 V', line: 'AC-DC · 2000 V · <24 kg', figures: [['Rated power', '50 kW'], ['Output', 'Up to 2000 V DC'], ['Peak efficiency', '> 97%'], ['Weight', '< 24 kg']] },
      { model: 'MXR150050B', front: '/industries/modules/mxr150050b-front.webp', u: 3, name: '50 kW · 1500 V', line: 'AC-DC · 1500 V · ≤23 kg', figures: [['Rated power', '50 kW'], ['Output', 'Up to 1500 V DC'], ['Peak efficiency', '> 97%'], ['Weight', '≤ 23 kg']] },
    ],
  },
  // Data Centers (17 Nov 2026): the team's content, as in the wireframe docs/page-wireframes/industries-data-centers.html
  // (CONTENT numbers in the comments). Section 01 is the team's CONTENT 00–10 (no buttons); sections 02 (challenge) and
  // 07 (calculator) are removed; section 03 is "Modular and scalable" only; 04, 05, 06 and 08 are DATA_CENTERS.pdf.
  // No Home hero photos, so the Home hero keeps C&I and EV only (HERO_RANGES below); no products yet.
  {
    id: 'dc',
    slug: 'data-centers', // /industries/data-centers
    seo: {
      title: 'Data Centers: Ultracapacitor Peak Shaving',
      description: 'Shave off the spikes, keep the savings: modular ultracapacitors at rack, PDU or UPS level absorb data center power spikes and cut peak demand charges.',
    },
    name: 'Data Centers',
    sub: 'Data Center offerings',
    // The Home hero's photo while Data Centers is highlighted (20 Nov 2026, from the team; 600 px, a stand-in until the
    // team sends the full-size background)
    hero: [
      { src: '/home/dc-hero.webp', w: 600, h: 600, focus: '50% 50%', alt: 'A data center aisle between rows of server racks' },
    ],
    products: [],
    dc: {
      // SECTION 01 · Opening
      headline: 'Shave off the Spikes. Keep the Savings', // 00
      lead: 'Absorb the spikes so your facility doesn’t have to be built, billed or maintained around them.', // 01
      stats: [['15+', 'years building ultracapacitor applications'], ['1M', 'charge-discharge cycles'], ['10+', 'years of service life']], // 04–09
      // 10: the load profile, beside the headline (the team's image, 516 × 368)
      chart: { src: '/industries/dc-load-profile.webp', w: 516, h: 368, alt: 'Illustrative load profile over one billing peak: the load without ultracapacitors spikes well above the grid draw with ultracapacitors, whose peak stays lower; the spike energy is supplied by the ultracapacitors' },
      // SECTION 03 · Modular and scalable (45–54)
      levelsLabel: 'Modular and scalable',
      levels: [
        { tag: 'Rack level', title: 'Closest to the GPUs', text: 'Buffers spikes where they start and protects each rack’s power path.' },
        { tag: 'PDU level', title: 'Smooths a group of racks', text: 'Evens out the combined swings of a row or hall.' },
        { tag: 'UPS level', title: 'Shaves the facility peak', text: 'Lowers the demand seen by the utility and takes cycling off the battery string.' },
      ],
      // SECTION 04 · The technology (55–68)
      tech: {
        eyebrow: 'Ultracapacitor technology',
        title: 'Built for power that arrives in bursts',
        points: [
          { title: 'Lowest ₹/W', text: 'The lowest cost per watt of power delivered, which is the number that matters for spike buffering.' },
          { title: 'Highest power density in class', text: 'More power in less rack and floor space.' },
          { title: '1M charge-discharge cycles', text: 'Designed for the constant cycling of GPU workloads.' },
          { title: 'Response time in seconds', text: 'Covers spikes as they happen, with no ramp-up delay on the grid side.' },
          { title: 'Less strain on batteries', text: 'Batteries stop absorbing every spike, so they wear more slowly.' },
          { title: 'Lasts 10+ years', text: 'Fewer replacement cycles, less planned downtime and less waste.' },
        ],
      },
      // SECTION 05 · Why us (69–78)
      why: {
        eyebrow: 'Why us',
        big: '15+',
        words: 'years building ultracapacitor applications',
        text: 'Our engineers and specialists in energy solutions design the full path from the grid connection to the rack.',
        caps: [
          { title: 'Power Systems', text: 'Grid interface, protection and facility-level integration.' },
          { title: 'Power Electronics', text: 'Converters and controls that move spike energy in and out of the storage.' },
          { title: 'Energy Storage', text: 'Ultracapacitor modules and hybrid designs with batteries.' },
        ],
      },
      // SECTION 06 · An example (79–94)
      roi: {
        eyebrow: 'ROI example',
        title: 'What a 1 MW data center can save',
        text: 'Utilities bill demand charges on the highest peak of the month. Cutting spikes by 500 kW with ultracapacitors lowers that billed peak, and the saving repeats every month.',
        rows: [
          { label: 'Peak demand charge savings', value: '500 kW', text: 'Spike reduction for a 1 MW data center with ultracapacitors.' },
          { label: 'Monthly savings', value: '$15,000', text: '$30 demand charge per kW × 500 kW.' },
          { label: 'Ultracapacitor system cost', value: '$1M to $2M', text: 'Depending on capacity.' },
          { label: 'ROI period', value: '~5 years', text: 'Factoring in savings and extended battery life.' },
        ],
        fine: 'The ROI period of about 5 years reflects the lower end of the system cost range and includes savings from longer battery life. Your result depends on your tariff, capacity and load profile.',
      },
      // SECTION 08 · Close (99–104; the industry references were removed by the team, 20 Nov 2026)
      cta: {
        title: 'Find out what your spikes cost',
        text: 'Our energy engineers will review your load profile and tariff and size a modular ultracapacitor system for your racks, PDUs or UPS.',
        button: 'Request a site assessment',
      },
    },
  },
  // Mobility (20 Nov 2026): the team's OXTO Flywheel content, laid out from the wireframe
  // docs/page-wireframes/industries-mobility.html (components/industries/Mobility.jsx). Its name links to the Flywheel
  // tile of the Offerings page. No Home hero photos and no products yet.
  {
    id: 'mob',
    slug: 'mobility', // /industries/mobility
    seo: {
      title: 'Mobility: OXTO Flywheel Energy Storage',
      description: 'OXTO Flywheels store energy as rotational momentum: 4 ms response, >90% round-trip efficiency, unlimited cycles and -45°C to +65°C operation for renewable-heavy grids.',
    },
    name: 'Mobility',
    sub: 'Flywheel offerings',
    offer: 'fw',
    // The Home hero's photo while Mobility is highlighted (20 Nov 2026; the 400 px workshop photo, a stand-in until the
    // team sends the full-size background)
    hero: [
      { src: '/industries/mobility-flywheel-workshop.webp', w: 400, h: 400, fit: 'framed', alt: 'An OXTO Energy flywheel unit in the workshop' },
    ],
    products: [],
    mob: {
      // SECTION 01 · Opening
      headline: 'Stability stored in motion',
      lead: 'OXTO Flywheels store energy as rotational momentum, giving renewable-heavy grids the rapid response, stability and endurance that batteries struggle to match.',
      stats: [
        ['4 ms', 'Response time'],
        ['>90%', 'Round-trip efficiency'],
        ['100%', 'Depth of Discharge'],
        ['Unlimited', 'Cycles'],
        ['5 kWh', 'Energy capacity per unit'],
        ['65 kW → multi-MW', 'Scalable clusters'],
        ['-45°C to +65°C', 'Operating temperature'],
      ],
      // SECTION 02 · Value points
      needs: {
        title: 'Built for what the grid needs most',
        points: [
          { title: 'Grid Stability', text: 'Instant power response smooths out the ups and downs of renewable generation.' },
          { title: 'Uninterrupted Power Supply', text: 'Seamless, lag-free power when it matters.' },
          { title: 'Hybrid Systems', text: 'Works alongside other energy sources and storage.' },
          { title: 'Lower Cost, No Rare Earths', text: 'Built without rare earth metals, so it costs less.' },
        ],
      },
      // SECTION 03 · Closing
      why: {
        title: 'Why OXTO Flywheel',
        points: [
          { title: 'Deploy fast', text: 'Quick installation in varied environments.' },
          { title: 'Scale your way', text: 'Group units into clusters, from 65 kW up to multi-MW.' },
          { title: 'Work anywhere', text: 'Operates from -45°C to +65°C.' },
        ],
      },
      // SECTION 06 · Close: the email goes to the team as an enquiry
      cta: {
        title: 'Ready to see what a Flywheel can do for your grid?',
        label: 'Drop your email to know more',
      },
      photos: [
        { src: '/industries/mobility-flywheel-outdoor.webp', alt: 'An OXTO flywheel unit, a large blue drum on a steel stand, outdoors' },
        { src: '/industries/mobility-flywheel-workshop.webp', alt: 'An OXTO Energy flywheel unit in the workshop beside its control cabinet' },
        { src: '/industries/mobility-flywheel-team.webp', alt: 'Engineers in hard hats assembling and testing an OXTO Energy flywheel in the workshop' },
      ],
    },
  },
];

// The Home hero rotates the ranges that have photos (C&I, EV, Data Centers and Mobility since 20 Nov 2026).
export const HERO_RANGES = INDUSTRY_RANGES.filter((r) => r.hero);

// The Home hero's strip: the ranges, then R&D (20 Nov 2026). R&D has no page of its own yet, so it opens About on
// Our DC Specialists; its photo is the FaraDigm range showcase until the team sends the R&D background.
export const HERO_ITEMS = [
  ...HERO_RANGES,
  {
    id: 'rnd',
    name: 'R&D',
    to: '/about#leadership',
    hero: [{ src: '/range/scene-showcase.webp', srcSet: '/range/scene-showcase-1024.webp 1024w, /range/scene-showcase.webp 1536w', w: 1536, h: 1024, focus: '50% 60%', alt: 'FaraDigm energy storage and DC power equipment at a site' }],
  },
];

/** A range's own page, e.g. /industries/ev (the old ?type=bess|pcs|dc links still open it). */
export const rangePath = (r) => `/industries/${r.slug}`;
