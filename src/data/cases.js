import kranking from '../assets/kranking.webp';
import uplift from '../assets/uplift.webp';

export const cases = [
  {
    slug: 'mil-grade-ultracapacitors',
    tag: 'Defence',
    image: kranking, alt: 'MIL grade KranKing ultracapacitor module', width: 1400, height: 979, contain: true,
    title: 'MIL Grade Ultracapacitors',
    seoTitle: 'MIL Grade Ultracapacitors: KranKing Jump-Start',
    // Headline figure for the case card (from the points below)
    stat: { value: 'JS55555', label: 'MIL grade qualified' },
    sub: 'Qualified by the Indian Army as a jump-start device for Class A vehicles.',
    // Search results description (17 Nov 2026), from the points below
    seoDescription: 'KranKing MIL grade ultracapacitors: JS55555 qualified, best-in-class ESR and pulse power, and qualified by the Indian Army to jump-start Class A vehicles.',
    points: [
      'JS55555 qualified',
      'Best-in-class ESR and pulse power capabilities',
      'Qualified by the Indian Army as a jump-start device for Class A vehicles',
    ],
    range: true,
  },
  {
    slug: 'project-uplift',
    tag: 'Infrastructure',
    image: uplift, alt: 'Project UPLIFT ultracapacitor cabinet for elevators', width: 1086, height: 1448, contain: true,
    title: 'Project UPLIFT',
    seoTitle: 'Project UPLIFT: Elevator Energy Savings',
    stat: { value: '>25%', label: 'Energy savings in high-rise elevators' },
    partners: ['IIT Bombay', 'Johnson Lifts, Chennai', 'DST, Govt. of India'],
    sub: 'Ultracapacitor Powered Lift, built with IIT Bombay and M/s Johnson Lifts, Chennai.',
    seoDescription: 'Project UPLIFT, an ultracapacitor powered lift built with IIT Bombay and Johnson Lifts: over 25% energy savings in high-rise elevators and rescue in power cuts.',
    points: [
      'More than 25% energy savings in high-rise elevators',
      'Seamless Automatic Rescue Device operation during power failure',
      'Funded under the Clean Energy Research Initiative, Department of Science & Technology, Govt. of India',
      'Successfully tested by M/s Johnson Lifts at their test facilities',
    ],
  },
];

export const caseBySlug = (slug) => cases.find((c) => c.slug === slug);
