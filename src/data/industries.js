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
    // The new wireframes (21 Nov 2026) give every range the same frame (pages/IndustriesPage.jsx):
    //   open  · the opening: small line, headline (the page's H1), text, two buttons and a picture beside them
    //     (29 Dec 2026, on request: the second button opens the range's Offerings tab; both used to open Contact)
    //   band  · the navy closing band: its line, a short note and one button
    // and in between each range's own sections. C&I: the four value points as four boxes in a row, then "Built for C&I".
    // `date`, `dur` (22 Dec 2026, for the page's VideoObject, lib/openingVideo.js videoLd): the upload time Cloudinary
    // gives (Last-Modified) and the length in seconds (ffprobe). Change both when a new take is uploaded.
    open: {
      eyebrow: 'FaraDigm for Commercial & Industrial',
      headline: 'Take control of what you pay for power, and what happens when it fails.',
      text: 'One integrated storage system for factories, warehouses, hospitals, campuses and commercial buildings. Surprise power bills. Sudden outages. Both end here.',
      primary: { label: 'Get a savings estimate', to: `/contact?product=${encodeURIComponent('C&I savings estimate')}` },
      secondary: { label: 'View our offerings', to: '/products?type=bess' },
      // 9 Dec 2026, on request: the team's BESS video in place of the photo (the factory at dusk, which stays in the
      // Home hero). On Cloudinary; components/industries/OpeningVideo.jsx loads it only on play.
      // 14 Dec 2026, on request: the new take (white sweater), 39.8 s, uploaded over the same name, so the version in
      // the address is new (v1797244183, the upload time): Cloudinary's CDN builds fresh copies instead of serving the
      // old video's. Its silent opening is cut out in the edit itself, so no `start` (the old one began 1 s in).
      // `at`: the poster frame, the close shot with the "BESS" name strap ("or BESS, comes in.").
      video: { src: 'https://res.cloudinary.com/ds1a0ivx/video/upload/v1797244183/FaraDigm-CI-BESS-video.mp4', at: 14.4, w: 1920, h: 1080, title: 'FaraDigm BESS for C&I sites', date: '2026-12-14T10:29:43+00:00', dur: 39.8 },
    },
    // CONTENT 4 (16 Nov 2026, after the MOM of 13 Nov): the four BESS value points; icon: components/industries/LineIcon.jsx
    features: {
      title: 'Surprise power bills. Sudden outages. Both end here.',
      // Under the headline, above the boxes (23 Nov 2026; was under the opening photo)
      text: 'FaraDigm’s integrated energy storage turns your power problems into your advantage.',
      items: [
        { icon: 'leaf', title: 'Store low-cost / green energy', text: 'Charge your battery when solar is abundant or grid power is cheapest, then use it during peak-tariff hours. Time-of-Use metering finally works in your favour.' },
        { icon: 'peak', title: 'Shave demand peaks', text: 'Flatten demand spikes and cut maximum demand charges. Your fixed energy costs come down, and your monthly bill becomes something you can plan around instead of dread.' },
        { icon: 'dg', title: 'Reduce DG dependence', text: 'Let the battery handle routine short-duration demand and backup, so your DG sets run only when truly needed. Save on fuel, cut shop-floor noise and lower maintenance costs.' },
        { icon: 'shield', title: 'Improve resilience + power quality', text: 'Smart EMS/STS orchestration picks the right energy source at the right time, balancing grid, solar, DG and battery. When the grid goes down, your operations don’t, and your machinery stays protected from voltage dips and sudden shutdowns.' },
      ],
    },
    band: { title: 'Spend less. Waste less. Never stop.', text: 'See what storage could save your site.', button: { label: 'Get a savings estimate', to: `/contact?product=${encodeURIComponent('C&I savings estimate')}` } },
    // "Built for C&I": a round picture and a name each (descriptions not required).
    // manufacturing.webp is a stand-in framed to match the set: Pixabay vector 7466770, Pixabay Content License.
    built: [
      // In the new wireframe's order (21 Nov 2026)
      ['heavy-industries', 'Heavy Industries'],
      ['cold-chain', 'Warehousing & Cold Chains'],
      ['hotels', 'Hotels'],
      ['ev-charging', 'EV Charging Hubs'],
      ['shopping', 'Shopping Complexes'],
      ['hospitals', 'Hospitals'],
      ['universities', 'Universities'],
      ['manufacturing', 'Manufacturing Plants'],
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
    // The new EV wireframe (21 Nov 2026): the opening with a module photo, four value boxes, "This is more than a
    // module" with its four points, "Built for EV makers" and the closing band. (Before: the small line, two paragraphs
    // and the closing line.)
    open: {
      eyebrow: 'Compact. Efficient. Ready to integrate.',
      headline: 'Building the next big EV solution? Start with a power platform that’s ready when you are.',
      text: 'FaraDigm Power Converters are compact, highly efficient modules that drop straight into your EV solutions, with the protection, flexibility and support to take you from first design to full range.',
      primary: { label: 'Request a datasheet', to: `/contact?product=${encodeURIComponent('Power Converter datasheet')}` },
      secondary: { label: 'View our offerings', to: '/products?type=pcs' },
      // 15 Dec 2026, on request: the team's EV video in place of the module photo, the same way as Data Centers and
      // Mobility (components/industries/OpeningVideo.jsx: one poster frame until play, then a web copy streamed from
      // Cloudinary; `fit`: on wide screens it takes the text's height). 39.6 s, gaps cut; the module itself is on its
      // product slide. `at`: the poster frame, her with the "Power Converters" name strap. The photo was:
      //   // The wireframe asks for a Power Converter module (ideally inside a charger): the module's product photo until
      //   // the team has one in a charger. `product`: shown whole on a light panel, not cropped
      //   photo: { src: '/products/card/mxr150060b-850.webp', w: 640, h: 343, product: true, alt: 'FaraDigm MXR150060B-850 Power Converter module, 60 kW, 1500 V' },
      video: { src: 'https://res.cloudinary.com/ds1a0ivx/video/upload/v1797316620/FaraDigm-EV-video.mp4', at: 15.6, w: 1920, h: 1080, title: 'FaraDigm Power Converters for EV makers', fit: true, date: '2026-12-15T06:37:04+00:00', dur: 39.6 },
    },
    features: {
      title: 'The power stage your design was made for, not a compromise.',
      text: 'Four reasons engineers build on FaraDigm Power Converters.',
      items: [
        { icon: 'module', title: 'Compact and highly efficient', text: 'Modules that drop straight into your EV solutions, so more of your enclosure and your energy goes to the product, not the power stage.' },
        { icon: 'standby', title: 'Protected, with low standby draw', text: 'Built-in protection and low standby consumption, so your charger stays safe in the field and sips power when idle.' },
        { icon: 'layers', title: 'Design once, build your whole range', text: 'One module family powers every solution in your line-up. Develop and certify on a single platform, then scale it across products.' },
        { icon: 'sliders', title: 'Customized to your configuration', text: 'Need something specific? Our modules can be tailored to your configuration requirements, giving you exactly the power stage you need.' },
      ],
    },
    // "Proven reliability" has a note in the wireframe to add field hours / installs: add them to its text when known
    more: {
      title: 'This is more than a module.',
      text: 'Specialists are just a call away, from first prototype to volume production.',
      items: [
        { title: 'Easy integration', text: 'Drop-in modules that shorten your design cycle.' },
        { title: 'Custom options', text: 'Configured around your requirements.' },
        { title: 'Proven reliability', text: 'A platform you can put your name on.' },
        { title: 'Scalability', text: 'Grows with you, from one product to a full range.' },
      ],
    },
    // "Built for EV makers": a drawing in a coloured ring and a name each (ring colours as in the wireframe)
    makers: {
      title: 'Built for EV makers',
      items: [
        { icon: 'charger', name: 'Charger manufacturers', ring: '#5CC4F4' },
        { icon: 'network', name: 'System integrators', ring: '#6CC9A0' },
        { icon: 'bolt', name: 'Fast-charging hubs', ring: '#F0A868' },
        { icon: 'depot', name: 'Fleet & depot charging', ring: '#9A8BE0' },
        { icon: 'bus', name: 'Bus & truck electrification', ring: '#7C74D8' },
      ],
    },
    band: { title: 'Spend less. Charge more. Never slow down.', text: 'Tell us your configuration and we’ll point you to the right module.', button: { label: 'Request a datasheet', to: `/contact?product=${encodeURIComponent('Power Converter datasheet')}` } },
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
    // The new Data Centers wireframe (21 Nov 2026): the opening with the load-profile chart, "A spike lasts seconds",
    // the levels, the technology, the team, then the closing band (components/industries/DataCenters.jsx). The three
    // figures under the opening and the 1 MW ROI example are not in it, so they are off. Were:
    //   stats: 15+ years building ultracapacitor applications · 1M charge-discharge cycles · 10+ years of service life
    //   roi: 'What a 1 MW data center can save': 500 kW peak cut · $15,000 a month · $1M to $2M system · ~5 year ROI
    open: {
      eyebrow: 'Ultracapacitor spike buffering for AI & GPU data centers',
      headline: 'Shave off the spikes. Keep the savings.',
      text: 'GPU workloads draw power in sharp bursts. Absorb the spikes so your facility doesn’t have to be built, billed or maintained around them.',
      primary: { label: 'Get a spike assessment', to: `/contact?product=${encodeURIComponent('Data center spike assessment')}` },
      secondary: { label: 'View our offerings', to: '/products?type=uc' },
      // 15 Dec 2026, on request: the team's Data Centers video in place of the load-profile chart, the same way as C&I's
      // (components/industries/OpeningVideo.jsx: one poster frame until play, then a web copy streamed from Cloudinary).
      // v2 of the edit (46.8 s; fillers and gaps cut), uploaded as its own name. `at`: the poster frame, the "Data
      // Center" name strap with "It is a data center.". The chart was (components/industries/LoadProfileChart.jsx):
      //   chart: 'Illustrative load profile over one billing peak: the load without ultracapacitors spikes well above
      //   the grid draw with ultracapacitors, whose peak stays lower; the spike energy is supplied by the ultracapacitors',
      // fit: on wide screens the video takes the text's height (its short text left blank bands beside and under it)
      // rate: 15 Dec 2026, on request ("increase the speed ... a little bit"): 10 % faster, 46.8 s -> 42.5 s
      video: { src: 'https://res.cloudinary.com/ds1a0ivx/video/upload/v1797311399/FaraDigm-DC-video-v2.mp4', at: 10.6, w: 1920, h: 1080, title: 'FaraDigm for data centers', fit: true, rate: 1.1, date: '2026-12-15T05:10:03+00:00', dur: 46.8 },
    },
    dc: {
      cost: {
        title: 'A spike lasts seconds. Its cost lasts years.',
        items: [
          { title: 'Built around them', text: 'Grid connections, transformers and UPS capacity get sized for the peak, not for the average load you actually run.' },
          { title: 'Billed on them', text: 'One brief spike can set your demand charge for the whole billing period.' },
          { title: 'Maintained around them', text: 'Every spike cycles your batteries, so they wear faster and get replaced sooner.' },
        ],
      },
      levels: {
        eyebrow: 'Modular and scalable',
        title: 'Add it where it counts, at any level.',
        path: ['Grid', 'UPS level', 'PDU level', 'Rack level'],
        items: [
          { tag: 'UPS level', title: 'Shaves the facility peak', text: 'Lowers the demand seen by the utility and takes cycling off the battery string.' },
          { tag: 'PDU level', title: 'Smooths a group of racks', text: 'Evens out the combined swings of a row or hall.' },
          { tag: 'Rack level', title: 'Closest to the GPUs', text: 'Buffers spikes where they start and protects each rack’s power path.' },
        ],
      },
      tech: {
        eyebrow: 'Ultracapacitor technology',
        title: 'Built for power that arrives in bursts.',
        points: [
          { title: 'Lowest ₹/W', text: 'The lowest cost per watt of power delivered, which is the number that matters for spike buffering.' },
          { title: 'Highest power density in class', text: 'More power in less rack and floor space.' },
          { title: '1M charge-discharge cycles', text: 'Designed for the constant cycling of GPU workloads.' },
          { title: 'Response time in seconds', text: 'Covers spikes as they happen, with no ramp-up delay on the grid side.' },
          { title: 'Less strain on batteries', text: 'Batteries stop absorbing every spike, so they wear more slowly.' },
          { title: 'Lasts 10+ years', text: 'Fewer replacement cycles, less planned downtime and less waste.' },
        ],
      },
      team: {
        title: 'One team, from the grid connection to the rack.',
        text: 'Our engineers and specialists in energy solutions design the full path, so the pieces work as one system.',
        caps: [
          { title: 'Power Systems', text: 'Grid interface, protection and facility-level integration.' },
          { title: 'Power Electronics', text: 'Converters and controls that move spike energy in and out of the storage.' },
          { title: 'Energy Storage', text: 'Ultracapacitor modules and hybrid designs with batteries.' },
        ],
      },
    },
    band: { title: 'Flatten the peaks. Keep the racks running.', text: 'Share your load profile and we’ll show you what spike buffering could save.', button: { label: 'Get a spike assessment', to: `/contact?product=${encodeURIComponent('Data center spike assessment')}` } },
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
  { src: '/home/mobility-hero.webp', srcSet: '/home/mobility-hero-960.webp 960w, /home/mobility-hero.webp 1200w', w: 1200, h: 675, focus: '71% 50%', alt: 'A large blue OXTO Energy flywheel on a steel stand in a workshop' },
],
    products: [],
    // The new Mobility wireframe (21 Nov 2026): the opening with the outdoor photo, four figures, the value boxes beside
    // the team photo, the specification table beside the workshop photo, "Why OXTO Flywheel" and the closing band
    // (components/industries/Mobility.jsx). The email box at the end is replaced by the band's button. The photos are
    // 400 px square, so they are shown at most 400 px wide (any larger and they blur).
    open: {
      eyebrow: 'OXTO Flywheel · Energy stored as motion',
      headline: 'Stability stored in motion.',
      text: 'OXTO Flywheels store energy as rotational momentum, giving renewable-heavy grids the rapid response, stability and endurance that batteries struggle to match.',
      primary: { label: 'Request the spec sheet', to: `/contact?product=${encodeURIComponent('OXTO Flywheel spec sheet')}` },
      secondary: { label: 'View our offerings', to: '/products?type=fw' },
      // 15 Dec 2026, on request: the team's OXTO video in place of the flywheel photo, as C&I and Data Centers
      // (components/industries/OpeningVideo.jsx; `fit`: on wide screens it takes the text's height). `at`: the poster
      // frame, the close shot with the "OXTO Flywheel" name strap. The photo was:
      //   photo: { src: '/industries/mobility-flywheel-outdoor.webp', w: 400, h: 400, small: true, alt: 'An OXTO flywheel unit, a large blue drum on a steel stand, outdoors' },
      video: { src: 'https://res.cloudinary.com/ds1a0ivx/video/upload/FaraDigm-Mobility-video.mp4', at: 8.0, w: 1920, h: 1080, title: 'OXTO Flywheel energy storage', fit: true, date: '2026-12-15T05:55:05+00:00', dur: 23.4 },
    },
    mob: {
      figures: [['4 ms', 'Response time'], ['>90%', 'Round-trip efficiency'], ['100%', 'Depth of discharge'], ['Unlimited', 'Cycles']],
      needs: {
        title: 'Built for what the grid needs most.',
        photo: { src: '/industries/mobility-flywheel-team.webp', alt: 'Engineers in hard hats assembling and testing an OXTO Energy flywheel in the workshop' },
        points: [
          { icon: 'wave', title: 'Grid Stability', text: 'Instant power response smooths out the ups and downs of renewable generation.' },
          { icon: 'plug', title: 'Uninterrupted Power Supply', text: 'Seamless, lag-free power when it matters.' },
          { icon: 'hybrid', title: 'Hybrid Systems', text: 'Works alongside other energy sources and storage.' },
          { icon: 'coin', title: 'Lower Cost, No Rare Earths', text: 'Built without rare earth metals, so it costs less.' },
        ],
      },
      specs: {
        eyebrow: 'Specifications',
        title: 'The numbers, at a glance.',
        photo: { src: '/industries/mobility-flywheel-workshop.webp', alt: 'An OXTO Energy flywheel unit in the workshop beside its control cabinet' },
        rows: [
          ['Response time', '4 ms'],
          ['Round-trip efficiency', '>90%'],
          ['Depth of Discharge', '100%'],
          ['Cycles', 'Unlimited'],
          ['Energy capacity per unit', '5 kWh'],
          ['Scalable clusters', '65 kW → multi-MW'],
          ['Operating temperature', '-45°C to +65°C'],
        ],
      },
      why: {
        title: 'Why OXTO Flywheel?',
        text: 'Quick to install, easy to grow, and ready for tough conditions.',
        points: [
          { title: 'Deploy fast', text: 'Quick installation in varied environments.' },
          { title: 'Scale your way', text: 'Group units into clusters, from 65 kW up to multi-MW.' },
          { title: 'Work anywhere', text: 'Operates from -45°C to +65°C.' },
        ],
      },
    },
    band: { title: 'Respond in milliseconds. Cycle without limits. Run anywhere.', text: 'Tell us about your grid and we’ll size a flywheel cluster for it.', button: { label: 'Request the spec sheet', to: `/contact?product=${encodeURIComponent('OXTO Flywheel spec sheet')}` } },
  },
];

// The Home hero rotates the ranges that have photos (C&I, EV, Data Centers and Mobility since 20 Nov 2026).
export const HERO_RANGES = INDUSTRY_RANGES.filter((r) => r.hero);

// The Home hero's strip: the ranges. R&D (20 Nov 2026) is off for now (29 Dec 2026, on request); it had no page of its
// own, so it opened About on Our DC Specialists. To bring it back, add after the ranges:
//   { id: 'rnd', name: 'R&D', to: '/about#leadership', hero: [{ src: '/range/scene-showcase.webp', srcSet: '/range/scene-showcase-1024.webp 1024w, /range/scene-showcase.webp 1536w', w: 1536, h: 1024, focus: '50% 60%', alt: 'FaraDigm energy storage and DC power equipment at a site' }] },
export const HERO_ITEMS = HERO_RANGES;

/** A range's own page, e.g. /industries/ev (the old ?type=bess|pcs|dc links still open it). */
export const rangePath = (r) => `/industries/${r.slug}`;
