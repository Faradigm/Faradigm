// Industries · Defence: the words of the Defence pages (28 Nov 2026), from the team's files:
// - Home: the "Defense-Home" brief (CONTENT 01–02) and its three photos.
// - Solutions and Our Engineer Sahab: ~/Downloads "FaraDigm – Defense solutions (2).html". That file still has numbered
//   CONTENT slots under the Engineer Sahab story (15–49) and in its footer (50–63); those are left off until they arrive.
// - The photo slots on the solution pages ("Photo: Jump Start Device in the field" and so on) use the site's own
//   pictures of those products until the team sends theirs.
// Used by pages/DefencePage.jsx.

export const BASE = '/industries/defence';

export const defenceTabs = [
  { id: 'home', label: 'Home', to: BASE },
  // 30 Nov 2026: the Solutions Overview was taken off, so the tab opens the first solution
  { id: 'solutions', label: 'Solutions', to: `${BASE}/solutions/cold-starting` },
  // 2 Dec 2026: Offerings added (the page lists the equipment behind the four solutions)
  { id: 'offerings', label: 'Offerings', to: `${BASE}/offerings` },
  { id: 'engineer', label: 'Our Engineer Sahab', to: `${BASE}/our-engineer-sahab` },
  { id: 'contact', label: 'Contact Us', to: `${BASE}/contact` },
];

export const contactTo = `${BASE}/contact`;
export const offeringsTo = `${BASE}/offerings`;

// Home · CONTENT 01–02. CONTENT 03 (the large picture) is still to come: these photos take turns for now.
// 30 Nov 2026: the upright photo of the unit beside a tank (public/defence/home-3-unit.webp) was taken off on request.
export const defenceHome = {
  title: 'Keeping those who defend the nation, always one step ahead of ready.',
  // 12 Dec 2026, on request (every line ending on the same edge): the headline in three set lines, each sized to run
  // the full width (DefencePage.jsx, fitLines). No single size gets all of its lines full; this split keeps the sizes
  // closest (the last two nearly equal) and its phrases whole
  lines: ['Keeping those who', 'defend the nation, always', 'one step ahead of ready.'],
  // Shown as one paragraph since 12 Dec 2026 (DefencePage.jsx, HomeView)
  paras: [
    'We specialize in defense tech, solving complex challenges, and delivering innovative solutions that help our soldiers keep India safe.',
    'In Fauj, equipment has to start in freezing cold, generators have to fire on the first attempt, and critical systems cannot lose supply, even for a moment. Our rugged equipments are engineered for exactly these moments.',
  ],
  last: ['Our every solution is built around one question: Will it work when the mission can’t wait?', 'So those who protect us can focus on the mission, not on their power.'],
  photos: [
    { src: '/defence/home-1-tank-crew.webp', small: '/defence/home-1-tank-crew-640.webp', w: 992, h: 511, alt: 'Soldiers starting a tank with a FaraDigm unit in the mountains' },
    { src: '/defence/home-2-tank.webp', small: '/defence/home-2-tank-640.webp', w: 986, h: 512, alt: 'A tank connected to a FaraDigm starting unit in a desert valley' },
  ],
};
// 2 Dec 2026: three more photos join the Home slideshow, in the order they play (pos = which part of a photo stays in
// view when the frame crops it; fit 'contain' shows the whole photo over a soft copy of itself)
defenceHome.photos = [
  defenceHome.photos[0],
  { src: '/defence/home-3-howitzer.webp', small: '/defence/home-3-howitzer-640.webp', w: 975, h: 732, pos: '50% 72%', alt: 'A FaraDigm power unit with test instruments connected to a self-propelled howitzer' },
  { src: '/defence/home-5-team-unit.webp', small: '/defence/home-5-team-unit-640.webp', w: 960, h: 540, pos: '50% 60%', alt: 'The FaraDigm team with an Army officer beside a FaraDigm power unit' },
  { ...defenceHome.photos[1], pos: '50% 60%' },
  { src: '/defence/home-4-snow-dozer.webp', w: 600, h: 450, pos: '50% 55%', alt: 'A KranKing ultracapacitor starter on a snow-covered engine in sub-zero cold' },
];

// The same four cards close every solution page
export const standards = {
  eyebrow: 'Proven and trusted',
  title: 'Built to the standards defense equipment lives by',
  items: [
    ['Defense standard', 'Type tested to JSS 55555', 'The KranKing range is type tested for the conditions defense equipment faces: cold, heat, damp, dust, shock and bump.'],
    ['Quality', 'ISO 9001:2015 certified', 'A certified quality management system behind every unit we build.'],
    ['Indigenous', 'Made in India', 'Our ultracapacitors are made in India, at the country’s first ultracapacitor manufacturing plant.'],
    ['Backing', 'Part of Aartech Solonics', 'A listed engineering company with four decades of experience in power and energy systems.'],
  ],
};

export const confidential = {
  eyebrow: 'Confidential by design',
  title: 'The full picture is shared with those who need it',
  text: 'Ratings, test reports and platform-level details are not published. We share them with verified defense users, and with the people who work on your problem. Choose how you want to go further.',
  connect: ['Option 1', 'Connect with our Engineer Sahab', 'Describe your problem to the engineer behind our defense solutions. He will tell you what fits, and what it takes.'],
  signin: ['Option 2', 'Sign in to know more', 'Verified users get the technical detail: ratings, test reports and platform-level information.'],
};

export const solutions = [
  {
    slug: 'cold-starting',
    name: 'Cold Starting Solution',
    tag: 'Solution 01 · Cold Starting',
    title: 'When the cold wins, the mission waits',
    // 9 Dec 2026, on request: the opening headline in three lines with both edges equal (DefencePage.jsx, fitLines)
    lines: ['When the', 'cold wins, the', 'mission waits'],
    intro: 'In freezing cold and at altitude, a battery gives up just when the engine needs it most. Our UltraCap-based Jump Start Device gets stubborn engines turning, again and again.',
    // "Photo: Jump Start Device in the field"
    photo: { src: '/defence/home-2-tank.webp', small: '/defence/home-2-tank-640.webp', w: 986, h: 512, alt: 'A FaraDigm Jump Start Device connected to a tank in the field' },
    facts: [['Cold-ready', 'Designed for extreme cold and altitude'], ['Repeatable', 'Ready for the next start in about a minute'], ['Battery-independent', 'Works even when the onboard battery is weak'], ['Type tested', 'To defence standard JSS 55555']],
    problem: {
      title: 'Here is what happens in the field',
      paras: [
        'Picture a cold dawn at altitude. The oil is thick, the engine is stiff, and the starting battery, weakened by the cold, can barely turn it over. The crew tries again, and again, and the battery weakens a little more each time.',
        'A vehicle that won’t start isn’t part of the mission. In the cold, that can be every vehicle at once.',
      ],
    },
    stakes: {
      items: ['Lost time while crews coax engines or wait for help', 'Jump-starting from another vehicle spreads the problem to a second battery', 'Repeated attempts wear the battery, starter motor and alternator', 'Equipment unavailable at the exact moment it is needed'],
    },
    serves: {
      items: ['Light and medium vehicles and equipment', 'Heavy and armoured vehicles', 'Recovery, repair and support vehicles', 'Cold-region and high-altitude deployments'],
      text: 'A family of devices, sized from light vehicles to heavy armoured platforms. Which one fits depends on your engines and conditions, and that is exactly what our Engineer Sahab helps you work out.',
      aside: ['Why not just another battery?', 'A battery-based starter has the same weakness it is meant to fix: it loses strength in the cold. An UltraCap starter doesn’t, recharges far faster and needs virtually no maintenance.'],
    },
  },
  {
    slug: 'dc-power-supply',
    name: 'DC Power Supply',
    tag: 'Solution 02 · DC Power Supply',
    title: 'Heavy engines need a burst, not a bigger battery',
    // 12 Dec 2026, on request ("do for this also", as Cold Starting): the opening headline in set lines, both edges equal;
    // the split keeps each phrase whole (DefencePage.jsx, fitLines)
    lines: ['Heavy engines', 'need a burst,', 'not a bigger battery'],
    intro: 'Cranking a large engine asks for a huge current for a few seconds. UltraCap modules supply that burst, so the battery doesn’t have to.',
    // "Photo: UltraCap module"
    photo: { src: '/range/kranking-module.webp', w: 640, h: 448, alt: 'KranKing UltraCap module', contain: true },
    // 2 Dec 2026: the slideshow in the head (the first three are the team's photos, the last is the product)
    // 12 Dec 2026 ("fix this image bg": the upright photo and the product small between blurred copies of themselves, in
    // a frame about 2.5 : 1): two slides, the upright photo whole beside the stand photo (`with`), then the product
    // whole on white, its own background (DefencePage.jsx, Slides fill)
    photos: [
      { src: '/defence/dc-kranking-stand.webp', small: '/defence/dc-kranking-stand-640.webp', w: 960, h: 640, pos: '65% 30%', alt: 'A FaraDigm engineer beside a KranKing UltraCap module at an exhibition stand', with: { src: '/defence/dc-unit-test.webp', w: 600, h: 800, alt: 'A KranKing UltraCap unit being tested on an armoured vehicle' } },
      { src: '/range/kranking-module.webp', w: 640, h: 448, fit: 'contain', bg: '#fff', alt: 'KranKing UltraCap module' },
    ],
    facts: [['Built for bursts', 'A huge current, instantly'], ['Fit and forget', 'Virtually no maintenance'], ['Cold-proof', 'Performs where batteries weaken'], ['Long-lived', 'Outlasts batteries many times over']],
    problem: {
      title: 'Here is what happens in the field',
      paras: [
        'Starting a heavy engine, or switching on a large load, is a brief but brutal demand: a very large current for a very short time. Batteries meet it by being oversized, heavy and constantly stressed.',
        'Every hard start shortens a battery’s life. Every cold morning shortens it further.',
      ],
    },
    stakes: {
      items: ['Oversized batteries that add weight and cost', 'Frequent replacement and regular maintenance', 'Unreliable cranking when it is cold or the battery is ageing', 'One weak battery can sideline a whole engine'],
      note: 'The battery isn’t the wrong tool because it’s weak. It’s the wrong tool because the job is a burst.',
    },
    choose: {
      eyebrow: 'Choosing',
      title: 'Which one for which job?',
      head: ['If you need…', 'Start with'],
      rows: [
        ['Fixed cranking for DG sets, heavy vehicles, locomotives and marine engines', 'KranKing UltraCap'],
        ['The heaviest, highest-power starting and supply duties', 'Heavy-duty UltraCap module'],
        ['A portable starting aid for the field', 'Jump Start Device (Solution 01)', `${BASE}/solutions/cold-starting`],
        ['Airborne or mission-critical pulse power', 'Rugged pulse-power bank (details after sign-in)'],
        ['Not sure', 'Connect with our Engineer Sahab', contactTo],
      ],
    },
    count: {
      eyebrow: 'Built for the field',
      title: 'What you can count on',
      items: [['Life', 'Fit once, forget it', 'A service life far beyond a battery, backed by a five-year warranty.'], ['Maintenance', 'Virtually none', 'No regular checks, topping up or replacement cycles.'], ['Safety', 'No hazard', 'No fire or explosion hazard, and no hazardous materials.']],
    },
  },
  {
    slug: 'onboarding',
    name: 'Onboarding Solution',
    tag: 'Solution 03 · Onboarding Solution',
    title: 'On board, power is the one thing that must never fail',
    // 12 Dec 2026, on request ("do for this also", as Cold Starting): the opening headline in set lines, both edges equal;
    // the split keeps each phrase whole (DefencePage.jsx, fitLines)
    lines: ['On board, power', 'is the one thing', 'that must never fail'],
    intro: 'Modern platforms carry sensitive electronics, pulsed loads and demanding DC supplies. We engineer the power that goes on board, so every system gets exactly what it needs.',
    // "Photo: onboard DC power systems"
    // 2 Dec 2026: the team's photo of a unit working beside a tank replaces the product picture
    // fpos (12 Dec 2026, "fix this image bg"): where the opening's wide frame crops it, so the unit by the tank stays in view
    photo: { src: '/defence/onboarding-tank.webp', small: '/defence/onboarding-tank-640.webp', w: 937, h: 637, fpos: '50% 85%', alt: 'A FaraDigm onboard DC power unit connected to a tank in a high-altitude valley' },
    facts: [['Clean power', 'Stable, precisely controlled DC'], ['Pulse-ready', 'Smooths sudden heavy loads'], ['Rugged', 'Built for field conditions'], ['Proven', 'Fielded on K9 Vajra']],
    problem: {
      title: 'Here is what happens on board',
      paras: [
        'On board, power is shared, limited and unforgiving. Some loads arrive in sharp pulses. Others need a precise, stable DC supply that never drifts. A supply that is fine on a test bench can struggle on a moving, vibrating platform.',
        'Size the supply for the peak and it is too big to carry. Size it for the average and it can’t cope.',
      ],
    },
    stakes: {
      items: ['Pulsed loads that sag or trip the supply', 'Space and weight spent on oversized power equipment', 'Sensitive electronics exposed to unstable power', 'Extra heat, noise and maintenance'],
      note: 'On a platform, every kilogram and every watt counts. Power that is the wrong size is a cost you carry everywhere.',
    },
    proven: {
      eyebrow: 'Proven in service',
      title: 'Proven on K9 Vajra, built for heavy platforms',
      text: 'Our AC to DC rectifier is proven on K9 Vajra, and the same engineering carries over to other heavy platforms with similar power demands. Programme details are shared with verified users.',
      steps: [
        ['The requirement', 'Heavy platforms, field conditions', 'Dependable AC to DC power on a demanding heavy defense platform, with no room for a weak link.'],
        ['Our solution', 'Proven on K9 Vajra', 'Engineered for the platform, not adapted from a catalogue part, and extendable to other heavy platforms.'],
        ['The result', 'In service, ready to extend', 'Fielded on K9 Vajra. Fit for your platform, and full details, after sign-in or with our Engineer Sahab.'],
      ],
    },
    serves: {
      items: ['Defense platforms and field systems', 'Test, validation and research set-ups', 'Process and plating lines', 'Railways and critical infrastructure'],
      text: 'From a single rectifier to a full energy storage system, the right answer depends on your loads. Our Engineer Sahab will help you size it.',
    },
  },
  {
    slug: 'dc-short-battery-backup',
    name: 'DC Short Battery Backup Unit',
    tag: 'Solution 04 · DC Short Battery Backup',
    title: 'A gap of seconds can cost a system',
    // 12 Dec 2026, on request ("do for this also", as Cold Starting): the opening headline in set lines, both edges equal;
    // the split keeps each phrase whole (DefencePage.jsx, fitLines)
    lines: ['A gap of seconds', 'can cost a system'],
    intro: 'When the supply drops, the generator needs time to start. Our UltraCap backup bridges that gap instantly, with no battery to maintain.',
    // "Photo: UltraCap Backup Unit"
    photo: { src: '/range/ucess.webp', w: 548, h: 462, alt: 'FaraDigm UltraCap backup unit' },
    // 12 Dec 2026 ("the image looks inappropriate": cropped to a strip and blown up past its 548 px): the opening shows the
    // photo whole, at its own shape, with the four facts beside it (DefencePage.jsx, SolutionView `beside`)
    beside: true,
    facts: [['Instant', 'Takes over the moment supply drops'], ['No gap', 'Loads never see the break'], ['Maintenance-free', 'No battery to nurse'], ['Quick recharge', 'Ready again in moments']],
    problem: {
      title: 'Here is what happens in the field',
      paras: [
        'Power fails. The generator starts, but not instantly: for a short while, nothing is supplying the load. Control, communication and computing systems restart, settings are lost and operations pause.',
        'Batteries can bridge that gap, but they need care, ageing batteries fail when they are needed, and cold makes them worse.',
      ],
    },
    stakes: {
      items: ['Control and communication systems restarting mid-operation', 'Data and settings lost in the gap', 'Backup batteries that quietly age out between tests', 'Staff time spent testing and replacing batteries'],
      note: 'The outage may last seconds. The damage can last much longer.',
    },
    count: {
      eyebrow: 'Built for the field',
      title: 'What you can count on',
      items: [['Response', 'Instant', 'Takes over the moment the supply drops.'], ['Life', 'Outlasts batteries', 'A service life far beyond a battery, with virtually no maintenance.'], ['Cold', 'Cold-proof', 'Keeps performing in cold that weakens batteries.']],
    },
    serves: {
      items: ['Bridging until a DG set starts and takes load', 'Protecting control, communication and computing systems', 'AC/DC UPS and ride-through for sensitive DC loads', 'Larger installations through our UltraCap energy storage platform'],
      cards: [['Module', 'UltraCap Power Supply Module', 'The UltraCap building block for short-duration DC power and backup.'], ['Unit', 'UltraCap Backup Unit', 'A complete unit that bridges interruptions until the generator or main supply takes over.']],
    },
  },
];

// Our Engineer Sahab (the slots under the story, CONTENT 15–49, are still to come)
export const engineer = {
  title: 'Our “Engineer Sahab”',
  subtitle: 'The man behind the machines you trust',
  lead: 'Fauj has its EME. DRDO has its R&D labs. And we have our Engineer Sahab.',
  intro: [
    'Every unit has one: the man who walks into the workshop, listens to an engine or glances at a circuit board, and says, “Yeh ho jayega.” And it does.',
    'Ask around, and you will hear the same name every time.',
    'His real name is Sanjeev Kumar. But to the people who have trusted him for over twenty years, he is simply Engineer Sahab.',
  ],
  photo: { src: '/defence/engineer-sahab.webp', w: 600, h: 700, alt: 'Sanjeev Kumar, Engineer Sahab, beside a Gypsy in the snow' },
  // 2 Dec 2026: four photos under the story, each with its line (the team's captions)
  gallery: [
    { src: '/defence/engineer-field-sub-zero.webp', w: 600, h: 450, alt: 'KranKing unit being deployed in the snow by Sanjeev Kumar and service personnel', caption: 'Field deployment of KranKing in sub-zero by Sanjeev Kumar' },
    { src: '/defence/engineer-army-demo.webp', w: 600, h: 450, alt: 'Indian Army personnel gathered around a FaraDigm unit during an on-site demonstration at high altitude', caption: 'On-site demonstration at undisclosed location with Indian Army personnel at a high-altitude' },
    { src: '/defence/engineer-training.webp', w: 600, h: 450, alt: 'Service personnel at a technical training session with a FaraDigm unit, organised by Sanjeev Kumar', caption: 'Annual tech. training being organized by Sanjeev Kumar for service personnel' },
    { src: '/defence/engineer-leading.webp', small: '/defence/engineer-leading-640.webp', w: 960, h: 540, alt: 'Engineer Sahab working inside a battle tank with his toolkit', caption: 'Our Engineer Sahab leading from the front, hands-on and delivering results' },
  ],
  sections: [
    {
      title: 'It began without a manual',
      paras: [
        'Sanjeev did not start out as an engineer. He came from a commerce background, where the subject is ledgers and balance sheets, not circuit diagrams. What he had was curiosity and a willingness to stand where the work was, with boots on the ground.',
        'So he learned the hard way, one machine at a time. Over the years, the equipment taught him what no classroom could. Today, whether it is the circuitry inside a system or the way a whole machine works, he knows it from the inside.',
      ],
    },
    {
      title: 'Twenty years, and a long list',
      paras: ['For more than two decades, Sanjeev Kumar has stood beside the Armed Forces’ equipment. His work runs from missile systems to the vehicles that move men and material:'],
      list: [['Missile systems:', 'Aakash and Agni I/II/III'], ['Air:', 'Sukhoi MkI'], ['Armour and artillery:', 'T-90/72, K-9 Vajra, BMP, ARV'], ['Vehicles:', 'Tatra, 2.5 Ton, and other light and heavy vehicles of the Armed Forces']],
      after: ['The list matters less than what sits behind it. In all those years, he has been in the places where the machines work and where the people who depend on them work.'],
    },
    {
      title: 'The knowledge stays, even when the soldier moves',
      paras: [
        'A posting order arrives, and a trained soldier moves to his next unit. What he knows about the equipment goes with him, and the unit he leaves can be left with less than before.',
        'Sanjeev Kumar saw this gap and decided to close it. Every year, he trains our soldiers so that knowledge is not lost during knowledge transfer (KT) when they are posted out. He charges nothing for it. It is not a contractual obligation. It is his way of making sure the next soldier in the seat is as ready as the last one.',
      ],
    },
    {
      title: 'A name that cannot be bought',
      paras: [
        'Respect in the Armed Forces is earned slowly, through work that holds up when it matters. Sanjeev Kumar did not ask for his nickname. Our Brothers in Arms gave it to him, because they trusted him.',
        'Engineer Sahab. It is a title no university gave him, and it has a way of staying with a person.',
      ],
    },
    {
      title: 'Our promise',
      paras: ['When you work with us, you are not dealing with a faceless vendor. You are dealing with the same dedication that Engineer Sahab has shown for over twenty years: the standard we keep, and the commitment we make to those who serve the nation.'],
    },
  ],
};

// The green Defence footer: the line from the solutions file, the site's Explore links (asked for on the Home brief),
// the four solutions and the Company links from the solutions file, then its © line
export const defenceFooter = {
  text: 'Direct Current specialists in defense technology. Keeping those who defend the nation, always one step ahead of ready. FaraDigm is a 100% subsidiary of Aartech Solonics Ltd.',
  company: [['Home', BASE], ['Offerings', offeringsTo], ['Our Engineer Sahab', `${BASE}/our-engineer-sahab`], ['Contact us', contactTo]],
  copyright: '© FaraDigm. All rights reserved.',
};

// Offerings (2 Dec 2026, new page): the equipment behind each of the four solutions. Ratings and platform details are
// not published (see `confidential` above), so the cards say what each one is for, and open its solution.
export const offerings = {
  title: 'Our offerings',
  lead: 'The equipment behind our four defence solutions: built for cold, altitude, shock and dust, and type tested to JSS 55555. Pick the one that fits your platform, or ask our Engineer Sahab to help you choose.',
  items: [
    { slug: 'cold-starting', name: 'Jump Start Device', tag: 'Cold starting', text: 'An UltraCap-based portable starter that gets stubborn engines turning again and again, even when the onboard battery is weak.', photo: solutions[0].photo },
    { slug: 'dc-power-supply', name: 'KranKing UltraCap Module', tag: 'DC power supply', text: 'The heavy-duty burst source for cranking large engines and switching big loads, so the battery doesn’t have to.', photo: solutions[1].photo },
    { slug: 'onboarding', name: 'Onboard DC Power', tag: 'Onboarding solution', text: 'AC to DC rectifiers and DC modules engineered for the platform: stable, precisely controlled power for pulsed loads. Proven on K9 Vajra.', photo: { src: '/range/aapm.webp', w: 545, h: 570, alt: 'FaraDigm onboard DC power module', contain: true } },
    { slug: 'dc-short-battery-backup', name: 'UltraCap Backup Unit', tag: 'DC short battery backup', text: 'Bridges the gap until the generator or main supply takes over, instantly and with no battery to maintain.', photo: { ...solutions[3].photo, contain: true } },
  ],
};
