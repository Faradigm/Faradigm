// The Offering page's filter groups per tab (C&I = bess, EV = pcs), and the order their options are listed in.
// The options themselves (and their counts) come from the products' Offering cards, so a value typed in the admin
// that is not listed here still appears, after these. The admin offers these groups on each product's card.
export const FILTERS = {
  bess: [
    { title: 'Output Power', options: ['50 kW', '125 kW'] },
    { title: 'Cooling Method', options: ['Intelligent Air Cooled', 'Liquid Cooled'] },
    { title: 'Weight', options: ['1350 kg', '1500 kg', '2800 kg'] },
    { title: 'System Capacity', options: ['100.48 kWh', '120.5 kWh', '261 kWh'] },
  ],
  pcs: [
    { title: 'Output Power', options: ['Up to 22 kW', '30 kW – 42.5 kW', '50 kW – 60 kW', '100 kW'] },
    { title: 'Cooling Method', options: ['Forced Air Cooled', 'Liquid Cooled'] },
    { title: 'Weight', options: ['Up to 12 kg', '13 kg – 20 kg', '21 kg – 30 kg', 'Above 30 kg'] },
    { title: 'DC Voltage Class', options: ['Up to 400 V', '950 V – 1000 V', '1250 V – 1500 V', '2000 V'] },
    { title: 'Conversion Type', options: ['AC-DC (Unidirectional)', 'DC-DC (Unidirectional)', 'DC-DC (Bidirectional)', 'AC-DC (Bidirectional)'] },
    { title: 'Peak Efficiency', options: ['93.5% – 96.5%', '97% – 97.5%', '98% – 98.5%', '99%'] },
  ],
};

export const RANGES = [['bess', 'C&I (BESS)'], ['pcs', 'EV (Power converters)']];
