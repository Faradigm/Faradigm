// The Offering page's filter groups per tab (C&I = bess, EV = pcs), and the order their options are listed in.
// The options themselves (and their counts) come from the products' Offering cards, so a value typed in the admin
// that is not listed here still appears, after these. The admin offers these groups on each product's card.
// Updated 4 Nov 2026 from the Offering brief (docs/products-content-preview, Section 01): Cooling Method and Weight are
// off both tabs. The products keep those values in the admin; they are just no longer filters.
export const FILTERS = {
  bess: [
    { title: 'Output Power', options: ['50 kW', '125 kW'] },
    { title: 'System Capacity', options: ['100.48 kWh', '261 kWh'] },
  ],
  pcs: [
    { title: 'Output Power', options: ['Up to 22 kW', '30 kW – 42.5 kW', '50 kW – 60 kW', '100 kW'] },
    { title: 'DC Voltage Class', options: ['Up to 400 V', '950 V – 1000 V', '1250 V – 1500 V', '2000 V'] },
    { title: 'Conversion Type', options: ['AC-DC (Unidirectional)', 'DC-DC (Unidirectional)', 'DC-DC (Bidirectional)', 'AC-DC (Bidirectional)'] },
    { title: 'Peak Efficiency', options: ['93.5% – 96.5%', '97% – 97.5%', '98% – 98.5%', '99%'] },
  ],
  // Ultracapacitors (21 Nov 2026, from the team's ultracapacitor product pages; the six products are in data/ultracaps.js)
  uc: [
    { title: 'Type', options: ['Box', 'Bank assembly', 'Module', 'Unit'] },
    { title: 'Application', options: ['Defence & ground vehicles', 'IC engine cranking & starting'] },
    { title: 'System Voltage', options: ['24 V DC', '28 V DC', '72 V DC', '100 V DC', '340 V DC'] },
    { title: 'Ingress Protection', options: ['IP67', 'IP21'] },
  ],
  // EV Trolley (21 Nov 2026, from its wireframe; the Load Capacity group is left out, on request). Its card is in
  // data/evTrolley.js; only options some card has are shown
  evt: [
    { title: 'Category', options: ['Electric Mobility', 'Material handling', 'BESS'] },
    { title: 'Battery', options: ['Lithium-ion', 'Lead-acid'] },
    { title: 'Voltage', options: ['48 V', 'Other'] },
    { title: 'Terrain', options: ['Light uneven', 'Muddy & sandy', 'Outdoor: rain, dust & sunlight'] },
  ],
};

// The Offerings menu's lines under Power Converters and Ultracapacitors (11 Dec 2026, on request: "Boxes" opened the
// whole Ultracapacitors list instead of its two boxes). Each line opens its tab with these filters ticked
// (/products?type=uc&pick=boxes); the keys are "filter group|option", as in FILTERS above. AC-DC and DC-DC take both
// directions; Bidirectional takes both conversion kinds.
export const MENU_PICKS = {
  pcs: [
    { id: 'ac-dc', label: 'AC-DC', picks: ['Conversion Type|AC-DC (Unidirectional)', 'Conversion Type|AC-DC (Bidirectional)'] },
    { id: 'dc-dc', label: 'DC-DC', picks: ['Conversion Type|DC-DC (Unidirectional)', 'Conversion Type|DC-DC (Bidirectional)'] },
    { id: 'bidirectional', label: 'Bidirectional', picks: ['Conversion Type|DC-DC (Bidirectional)', 'Conversion Type|AC-DC (Bidirectional)'] },
  ],
  uc: [
    { id: 'boxes', label: 'Boxes', picks: ['Type|Box'] },
    { id: 'bank-assemblies', label: 'Bank assemblies', picks: ['Type|Bank assembly'] },
    { id: 'modules', label: 'Modules', picks: ['Type|Module'] },
    { id: 'units', label: 'Units', picks: ['Type|Unit'] },
  ],
};

/** The filters a menu line ticks (`pick` = its id), as the Offering page's `picked` state: { "group|option": true } */
export const menuPicks = (tab, pick) =>
  Object.fromEntries((MENU_PICKS[tab]?.find((m) => m.id === pick)?.picks ?? []).map((k) => [k, true]));

// Named as the Offering page's tabs (4 Nov 2026)
export const RANGES = [['bess', 'BESS (C&I)'], ['pcs', 'Power Converters (EV)'], ['uc', 'Ultracapacitors']];
