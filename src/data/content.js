// All site copy lives here so it can be edited without touching components.

export const site = {
  email: 'info@faradigm.com',
  phoneDisplay: '+91-9893021884',
  phoneHref: 'tel:+919893021884',
  phonePlain: '+91 98930 21884',
  whatsappNumber: '919893021884',
  aartech: 'https://aartechsolonics.com',
  catalogUrl: 'https://drive.google.com/file/d/1CkhKqALkdmjtrk54uxH1q2ukWXxK3CEm/view?usp=sharing',
  addressLine: '35-A/36, Sector B, Industrial Area, Mandideep, District Raisen (Bhopal), Madhya Pradesh 462046, India',
  mapsHref:
    'https://www.google.com/maps/search/?api=1&query=35-A%2F36%2C+Sector+B%2C+Industrial+Area%2C+Mandideep%2C+Madhya+Pradesh+462046',
};

// The three areas FaraDigm works in: the hero badge and the home page area cards use these names
export const areaNames = ['Energy storage devices', 'Energy storage applications', 'Power converters'];

// The home page areas and the products page range: a short line per area, then its products with a photo,
// one line and two or three key figures (from the FaraDigm product booklet and company presentation).
// Photos sit in public/range. `also` names products in the area that have no photo yet.
// `to` is where the card links: an enquiry with the product filled in, or the catalogue for the power modules.
const enquire = (name) => `/contact?product=${encodeURIComponent(name)}`;
export const areas = [
  {
    id: 'devices',
    title: 'Energy Storage Devices',
    text: 'Power on demand: ultracapacitors that recharge in seconds, built for pulse power and the cold.',
    also: 'Battery energy storage (BESS)',
    items: [
      {
        id: 'kranking-module', name: 'KranKing ultracapacitor module', tag: 'Engine cranking',
        img: '/range/kranking-module.webp', w: 640, h: 448, fit: 'contain',
        text: 'Ultracapacitors that crank IC engines where batteries give up in the cold.',
        specs: ['12 / 24 V', '>300,000 cycles'],
      },
      {
        id: 'sbatr', name: 'SBATR supercapacitor bank', tag: 'Airborne',
        img: '/range/sbatr.webp', w: 627, h: 460,
        text: 'A rugged supercapacitor bank for airborne pulse loads.',
        specs: ['160 V · 60 F', '≥16 kW pulse', 'JS55555'],
      },
    ],
  },
  {
    id: 'applications',
    title: 'Energy Storage Applications',
    text: 'Stored energy put to work: starting tanks in the cold and steadying the grid.',
    also: 'Silent Overwatch APU',
    items: [
      {
        id: 'kranking-trolley', name: 'KranKing jump starter', tag: 'Defence',
        img: '/range/kranking-trolley.webp', w: 271, h: 365, fit: 'contain',
        text: 'Mobile starter for T-72, T-90, Arjun, BMP and TATRA engines.',
        specs: ['Up to 3000 A', 'Recharges in 60 s'],
      },
      {
        id: 'kranking-afv', name: 'KranKing AFV starter', tag: 'Defence',
        img: '/range/kranking-afv.webp', w: 565, h: 242, fit: 'contain',
        text: 'Starts armoured fighting vehicles from −40 °C to +55 °C.',
        specs: ['2000 A', '250 kJ'],
      },
      {
        id: 'ucess', name: 'UCESS', tag: 'Grid & industry',
        img: '/range/ucess.webp', w: 548, h: 462,
        text: 'Containerised ultracapacitor storage for the grid, rail and data centres.',
        specs: ['Up to 5 MW'],
      },
    ],
  },
  {
    id: 'converters',
    title: 'Power Converters',
    text: 'Clean, controlled DC from the mains to the load, for labs, factories and the field.',
    also: 'IGBT rectifiers',
    items: [
      {
        id: 'power-modules', name: 'Power modules', tag: 'Catalogue', to: '/products',
        img: '/products/card/mxr100050b.webp', w: 640, h: 343, fit: 'contain',
        text: 'AC-DC and DC-DC modules for EV charging and energy storage.',
        specs: ['Up to 1500 V', '100 kW'],
      },
      {
        id: 'dc-supply', name: 'DC power supply', tag: 'Industry',
        img: '/range/dc-supply-90kw.webp', w: 320, h: 585, pos: 'center 35%',
        text: 'Cabinet DC supplies for test benches, labs and production.',
        specs: ['1000 V', '50 / 90 kW'],
      },
      {
        id: 'aapm', name: 'AAPM power module', tag: 'Defence',
        img: '/range/aapm.webp', w: 545, h: 570, pos: 'center 60%',
        text: 'Patented mobile DC module for vehicles and the field.',
        specs: ['0–650 A', '>2000 A pulse'],
      },
    ],
  },
].map((a) => ({ ...a, items: a.items.map((p) => ({ to: enquire(p.name), ...p })) }));

// The home page "Why FaraDigm" section: three points about what the range does, without naming customers or projects
export const whyProof = [
  {
    id: 'extremes', title: 'Built for extremes',
    text: 'Our systems start heavy vehicles in freezing cold and keep working in desert heat.',
  },
  {
    id: 'steady', title: 'Power that never drops',
    text: 'When the main supply fails, our storage keeps critical equipment running, and our converters keep the DC clean and steady.',
  },
  {
    id: 'saved', title: 'Energy saved, not wasted',
    text: 'We capture energy that would otherwise be lost, like a lift on its way down, and put it back to work.',
  },
];

// "Where it goes to work": the two moving rows under the Why section. Only work FaraDigm has done: the case studies,
// DRDO labs and the applications listed as already engineered and delivered. Pictures in public/why (company photos,
// and two public-domain CC0 photos for braking and drives). `contain` for product shots on a plain background.
export const whyApps = [
  { id: 'engine-starting', name: 'Engine starting', contain: true, w: 271, h: 365, text: 'Qualified by the Indian Army as a jump-start device for Class A vehicles.' },
  { id: 'lifts', name: 'High-rise lifts', contain: true, w: 330, h: 440, text: 'Project UPLIFT: more than 25% energy saved, and rescue during a power failure.' },
  { id: 'battery-backup', name: 'Battery backup', contain: true, w: 421, h: 249, text: 'FaraDigm® ultracapacitor systems used by DRDO labs as long-life battery backup.' },
  { id: 'battery-assist', name: 'Battery assist', contain: true, w: 600, h: 420, text: 'Takes the peak load off the battery so it lasts longer.' },
  { id: 'regenerative-braking', name: 'Regenerative braking', w: 600, h: 338, text: 'Catches braking energy and gives it back on the next start.' },
  { id: 'drives', name: 'Uninterrupted drives', w: 587, h: 440, text: 'Rides through supply dips so motors keep turning.' },
  { id: 'fuel-cell', name: 'Fuel cell assist', contain: true, w: 414, h: 395, text: 'Covers the fast load changes a fuel cell cannot follow.' },
];

export const trusted = [
  'Indian Army · Northern Command',
  'Indian Army · Southern Command',
  'DRDO Labs',
  'IIT Bombay',
  'Johnson Lifts, Chennai',
  'Dept. of Science & Technology, Govt. of India',
];

// The home page film: one scene per picture, in playing order. `img` names a file pair in src/assets/film
// (a 1920px copy and a 960px "-sm" copy for phones); the first scene uses the site's own hero picture.
// Pictures from Wikimedia Commons carry the credit their licence asks for.
const commons = 'https://commons.wikimedia.org/wiki/File:';
export const filmScenes = [
  { id: 'storage', label: 'Storage at scale' },
  { id: 'himalayas', label: 'Himalayas · −30 °C', img: 'himalayas', credit: { by: 'Yann Forget', licence: 'CC BY-SA 3.0', href: `${commons}Military_truck_convoy_on_the_Manali-Leh_Highway,_1.jpg` } },
  { id: 'rajasthan', label: 'Rajasthan · +50 °C', img: 'rajasthan', credit: { by: 'Timothy A. Gonsalves', licence: 'CC BY-SA 4.0', href: `${commons}Sunset_Sand_Dunes_Jaisalmer_Dec14_DSC_6540.jpg` } },
  { id: 'elevators', label: 'Elevators', img: 'elevators', credit: { by: 'Harrihealey02', licence: 'CC BY-SA 3.0', href: `${commons}Lift_shaft_of_a_hydraulic_elevator.jpg` } },
  { id: 'ev', label: 'EV charging', img: 'ev-charging', credit: { by: 'iMahesh', licence: 'CC BY-SA 4.0', href: `${commons}Electric_car_charging_station_in_Begumpet,_Hyderabad.jpg` } },
  { id: 'ups', label: 'Short duration UPS', img: 'ups', credit: { by: 'BalticServers.com', licence: 'CC BY-SA 3.0', href: `${commons}BalticServers_data_center.jpg` } },
  { id: 'metro', label: 'Regenerative braking', img: 'metro', credit: { by: 'Historical Trains', licence: 'CC0', href: `${commons}Metro_Line_3_Rake_at_Aarey_Metro_Station.jpg` } },
  { id: 'drives', label: 'Uninterrupted drives', img: 'drives', credit: { by: 'falco', licence: 'CC0', href: `${commons}Conveyor_system_in_a_factory.jpg` } },
  { id: 'shutdown', label: 'Safe shutdown systems', img: 'shutdown', credit: { by: 'Magnetic Rahim', licence: 'CC BY-SA 4.0', href: `${commons}Power_plant_control_room.jpg` } },
  { id: 'fuelcell', label: 'Fuel cell assist', img: 'fuel-cell', credit: { by: 'Syced', licence: 'CC0', href: `${commons}Hydrogen_fuel_cell_bus_in_Daiba.jpg` } },
  { id: 'wind', label: 'Wind pitch control', img: 'wind', credit: { by: 'Jorge Láscar', licence: 'CC BY 2.0', href: `${commons}Wind_turbine_close-up_(4613873354).jpg` } },
];

export const heroCallouts = [
  { id: 'c1', title: '≤ 200V', text: 'Two-terminal interface', icon: 'bolt' },
  { id: 'c2', title: 'Low ESR', text: 'Built for pulse power', icon: 'pulse' },
  { id: 'c3', title: 'JS55555', text: 'MIL grade qualified', icon: 'medal' },
];

export const specRows = [
  ['Interface', 'Two-terminal'],
  ['Balancing', 'None required'],
  ['Operating temp.', '−30 to +50 °C'],
  ['Qualification', 'MIL grade'],
];

export const techFeatures = [
  'One of the lowest ESR in the industry',
  'Simple two-terminal interface up to 200V',
  'No external balancing or monitoring systems',
  'Rugged, non-hazardous, eco-friendly materials',
  'Nanotechnology product',
  'Meets MIL grade JS55555 type tests',
];

export const oemChips = ['Nesscap', 'Maxwell', 'SPSCap', 'Ioxus', 'Skeleton Technologies GmbH', 'Vinatech Co. Ltd.'];

export const processSteps = [
  { n: '01', title: 'Deep Dive', text: 'We study your application needs and the real problem behind them.' },
  { n: '02', title: 'Solution Architecture', text: 'We design the right architecture using whichever technology fits best.' },
  { n: '03', title: 'Research, Design & Development', text: 'Industrial research turns the architecture into real engineered hardware.' },
  { n: '04', title: 'Validation & Testing', text: 'We validate and test the solution thoroughly before it reaches the field.' },
];

export const applicationTabs = [
  {
    id: 'proven', label: 'Proven Capabilities', big: 9, count: 9, heading: 'Proven Capabilities',
    text: 'Applications where Faradigm® ultracapacitor systems have already been engineered and delivered.',
    items: [
      'Engine Starting', 'Battery Assist', 'Short Duration DC/AC UPS', 'Safe Shutdown Systems', 'Regenerative Braking',
      'Uninterrupted Drives', 'Fuel Cell Assist Systems', 'Elevators', 'Wind Turbine Pitch Control',
    ],
  },
  {
    id: 'radar', label: 'Under the Radar', big: 8, count: 8, heading: 'Under the Radar',
    text: 'Emerging applications our team is actively exploring.',
    items: [
      'Electric Vehicles', 'Acceleration Assist', 'Start-Stop Systems', 'Remote Data Acquisition', 'Audio Entertainment',
      'Power Quality Improvement', 'Forklifts and Cranes', 'Power Tools',
    ],
  },
  {
    id: 'defence', label: 'Defence', big: 4, count: 4, heading: 'Defence Applications',
    text: 'Mission-critical power for defence, validated by the Indian Army.',
    items: [
      'Portable Jump Start Equipment for Class A / Class B Vehicles', 'Battery Assist Systems',
      'Electromagnetic Coil Gun Power Source', 'Missile Triggering Power Pack',
    ],
  },
  {
    id: 'oem', label: 'OEM Applications', big: '∞', heading: 'OEM Applications', text: 'Custom-built for your product.', items: null,
  },
];

export const testimonials = [
  {
    initials: 'CO', delay: 0, name: 'A Commanding Officer', role: 'Southern Command, Indian Army',
    quote: 'Your Ultracapacitors are a mission critical, life saving technology for Army Officers under combat conditions.',
  },
  {
    initials: 'CE', delay: 1, name: 'Chief Engineer', role: 'DRDO Labs',
    quote: 'Faradigm® Ultracapacitor Systems as Battery Backup Systems give the long term reliability that I was always looking for as a substitute of Batteries.',
  },
];

export const footerColumns = [
  {
    title: 'Products',
    links: [
      { to: '/products/faradigm-ultracapacitors', label: 'Faradigm® Ultracapacitors' },
      { to: '/products/oem-ultracapacitors', label: 'Other Ultracapacitor OEMs' },
      { to: '/work/mil-grade-ultracapacitors', label: 'MIL Grade Ultracapacitors' },
      { to: '/work/project-uplift', label: 'Project UPLIFT' },
    ],
  },
  // Hidden with the Solutions pages:
  // {
  //   title: 'Solutions',
  //   links: [
  //     { to: '/solutions/proven', label: 'Proven Capabilities' },
  //     { to: '/solutions/radar', label: 'Under the Radar' },
  //     { to: '/solutions/defence', label: 'Defence' },
  //     { to: '/solutions/oem', label: 'OEM Applications' },
  //   ],
  // },
  {
    title: 'Portfolio',
    links: [
      { to: '/work', label: 'All case studies' },
      { to: '/work/mil-grade-ultracapacitors', label: 'Defence: KranKing' },
      { to: '/work/project-uplift', label: 'Infrastructure: UPLIFT' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/', label: 'Home' },
      { to: '/about', label: 'About Us' },
      // { to: '/support', label: 'Service Support' },
      // { to: '/news', label: 'News' },
      { to: '/contact', label: 'Contact Us' },
      { href: site.aartech, label: 'Aartech Solonics Ltd. ↗', external: true },
    ],
  },
];

// Parent company, from aartechsolonics.com/about (Oct 2026). Photos and logos are copied into public/aartech.
export const aartech = {
  intro:
    'Aartech Solonics was founded in 1982 with the aim of becoming an "Application Engineering Specialist" company, and it won major business with that approach. It became a public limited company in 1992. Indian government agencies and policymakers in other countries rely on it to bring the right techniques to the problems in front of them.',
  figures: [
    { id: 'founded', value: '1982', label: 'Founded' },
    { id: 'public', value: '1992', label: 'Public limited company' },
    { id: 'ipo', value: '2019', label: 'Listed through an IPO' },
    { id: 'main', value: '2023', label: 'Main Board listing' },
  ],
  vision: 'To become a globally recognized Indian multi-national multi-domain multi-technology oriented enterprise delighting every associated stakeholder.',
  mission: 'To solve real world problems primarily in the field of engineering applications by providing specialized products, services and solutions to the end user by taking entrepreneurial risk in new technologies.',
  values: [
    'Integrity',
    'Relentless Dedication and Risk Taking',
    'Process Centric Operations',
    'Quality Centric',
    'Collaboration',
    'Profit in Business Growth',
    'Benefits for Larger Community',
  ],
  history: [
    { year: '1982', text: 'Established as a corporation', img: '/aartech/history/1982.webp' },
    { year: '1988', text: 'Initiated Mandideep Unit operations', img: '/aartech/history/1988.webp' },
    { year: '1992', text: 'Attained Public Limited Company status', img: '/aartech/history/1992.webp' },
    { year: '2005', text: 'Expanded to Parwanoo Unit operations', img: '/aartech/history/2005.webp' },
    { year: '2009', text: 'Executed a 1:6 bonus issue', img: '/aartech/history/2009.webp' },
    { year: '2010', text: 'Established the AAR Centre for Techno-entrepreneurship, a DSIR approved R&D lab', img: '/aartech/history/2010.webp' },
    { year: '2017', text: 'Founded AIC - Aartech Solonics Pvt. Ltd. and Faradigm® Ultracapacitors Pvt. Ltd.', img: '/aartech/history/2017.webp', faradigm: true },
    { year: '2019', text: 'Went public through an IPO', img: '/aartech/history/2019.webp' },
    { year: '2022', text: 'Winner of iDEX', img: '/aartech/history/2022.webp' },
    { year: '2023', text: 'Main Board listing', img: '/aartech/history/2023.jpg' },
  ],
  team: [
    { name: 'Amit Anil Raje', role: 'Chairman & Managing Director', img: '/aartech/team/amit-raje.webp', bio: "B.Tech. in Electrical Engineering, IIT Bombay ('95), and MSEE in Power Systems & Power Electronics, University of Minnesota, USA ('97). Over 25 years of international professional experience; Senior Member of IEEE, USA." },
    { name: 'Arati Nath', role: 'Director & Chief Executive Officer', img: '/aartech/team/arati-nath.webp', bio: 'B.Com, Pune University, and PGDBA in Finance, Welingkar Institute of Management. 18+ years of experience, including roles at SICOM, ICICI and Bank of America.' },
    { name: 'Sanjeev Kumar', role: 'CRO', img: '/aartech/team/sanjeev-kumar.webp', bio: 'Sales specialist in military applications, with a background in marketing, shaping solutions around the requirements of the armed forces.' },
  ],
  partners: [
    { name: 'J. Schneider Elektrotechnik', logo: '/aartech/partners/j-schneider.svg' },
    { name: 'Relematika', logo: '/aartech/partners/relematika.svg' },
  ],
  film: { href: 'https://www.youtube.com/watch?v=WQwEJQkiu4U', poster: '/aartech/film.webp' },
  office: '"Ashirwad" E2/57, Arera Colony, Bhopal, Madhya Pradesh (M.P.) India 462016',
  tollFreeDisplay: '1800 419 9409',
  tollFreeHref: 'tel:18004199409',
  listings: 'Listed on BSE and NSE',
};
