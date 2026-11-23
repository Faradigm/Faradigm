// Offerings · Ultracapacitors (21 Nov 2026), from the team's "FaraDigm – Ultracapacitor product pages" PDF: six
// products, each with its Offerings card and its own page (pages/ProductUltracap.jsx at /products/ultracapacitors/<slug>).
// They live here, not in the admin's database. Photos were cut from the PDF (public/products/uc); the 100PP-75 has none yet.

export const UC_BASE = '/products/ultracapacitors';
const enquire = (name) => `/contact?product=${encodeURIComponent(name)}`;
export const UC_CUSTOM = enquire('Ultracapacitor · custom configuration');

// Repeated environmental lines
const BUMP_250 = 'Acceleration: 250 m/sec², pulse shape & duration: half sine, 6 ms';
const VIB_JSS = 'Random vibration severity: 20–50 Hz, PSD of 0.02 g²/Hz, falling to 0.001 g²/Hz at 500 Hz for hard-mount items / PSD of 0.01 g²/Hz for shock-mounted items';

export const UC_PRODUCTS = [
  {
    slug: 'faradigm-24pp-20',
    model: 'Faradigm 24PP-20 Ultra-Capacitor Box',
    type: 'Box', application: 'Defence & ground vehicles', badge: 'Defence', ip: 'IP67',
    voltage: '24 V DC', volts: 24, energyKJ: 20,
    line: '70 F · 20 kJ · IP67 · ≤ 7 kg',
    sub: '24 V DC · 70 F · IP67 aluminium die-cast enclosure',
    img: 'faradigm-24pp-20', photo: '24pp-20',
    figures: [['Rated voltage', '24 V DC'], ['Capacitance', '70 F ±10%'], ['Energy', '20 kJ at 24 V DC'], ['Max power', '432 W for 15 sec'], ['Ingress protection', 'IP67'], ['Weight', 'Not more than 7 kg']],
    description: 'An ultra-capacitor energy storage box for 24 VDC systems, giving short-duration power support within the 22 VDC to 26 VDC operating window. It provides peak-power support and short-duration backup for 24 VDC loads, delivering up to 432 W for 15 sec.',
    featuresTitle: 'Built for ground vehicles and defence.',
    features: [
      { icon: 'bolt', title: 'Peak-power support', text: 'Short-duration backup for 24 VDC loads, delivering up to 432 W for 15 sec across the 22 to 26 VDC window.' },
      { icon: 'shield', title: 'Qualified for defence use', text: 'MIL-grade 38999 connector, IP67 aluminium die-cast enclosure and qualification as per JSS 55555.' },
      { icon: 'plug', title: 'Protected by design', text: 'Magnetic circuit breaker for instant breaking beyond 50 A, plus diodes for reverse-polarity and backfeed protection.' },
      { icon: 'sliders', title: 'Simple to operate', text: 'Panel-mount IP67 on/off switch and a green LED that shows when the box is on.' },
    ],
    stats: [['-40°C to +70°C', 'operating temperature'], ['IP67', 'ingress protection'], ['5500 m', 'altitude'], ['≥ 95%', 'relative humidity at 40°C']],
    specs: [
      ['Electrical', [['Model Number', '24PP-20'], ['Operating Voltage (Nominal)', '24V DC'], ['Operating Voltage (Minimum / Maximum)', '22V DC / 26V DC'], ['Allowable Voltage Drop', '4V DC'], ['Maximum Bank Voltage', '30V DC'], ['Input Voltage (Nominal / Maximum)', '18V DC / 30V DC']]],
      ['Capacitor bank', [['Capacitance', '70F ±10%'], ['Energy', '20kJ at 24V DC'], ['Useful Energy During Operation', '6.72kJ'], ['Charging Current Limit', '14 ± 1A']]],
      ['Discharge', [['Maximum Power', '432W for 15 sec with 26V to 22V DC full range'], ['Discharge Current (Nominal / Maximum)', '6 ± 1A for 30 ± 1 sec']]],
      ['Protections', [['Short Circuit / Over Current', 'Magnetic circuit breaker for instant breaking beyond 50A'], ['Reverse Polarity & Backfeed', '2 diodes (D1 and D2) provided']]],
      ['Switch & indication', [['Power On / Off Switch', 'APEM toggle switch, SPDT, ON-ON, 15A @ 28V DC, screw terminal, panel mount with threads, IP67'], ['Indication', 'Ultracapacitor Box ON: LED panel mount, green, 24V, mounting dia 8.1mm']]],
      ['Terminations', [['Input and Output Connector', '38999 Series III circular connector, jam nut, 10 pin, 13 shell size, male receptacle'], ['Pin Details', 'B, C, D = Output (+VE) / H, G, F = Output (-VE) / A, E = Input (+VE) / J, K = Input (-VE)']]],
      ['Mechanical', [['Enclosure Dimension (L x W x H)', '230 x 280 x 118 mm (excluding connector & earthing stud)'], ['Enclosure Weight', 'Not more than 7 kg'], ['Enclosure Material', 'Aluminium die-cast enclosure'], ['Ingress Protection (IP)', 'IP67'], ['Colour', 'Matt Olive Green powder coat, DFT 50 to 60 micron']]],
      ['Designed to meet environmental test specifications', [['Operating Temperature', '-40°C to +70°C'], ['Storage Temperature', '-40°C to +70°C'], ['Relative Humidity', 'Not less than 95% at 40°C'], ['Altitude', '5500 Meters'], ['Bump', BUMP_250], ['Vibration / Shock Level', VIB_JSS]]],
    ],
    related: ['faradigm-28pp-9-8-p', 'faradigm-340pp-40', 'kranking-24dg72'],
  },
  {
    slug: 'faradigm-28pp-9-8-p',
    model: 'Faradigm 28PP-9.8-P Ultra-Capacitor Box',
    type: 'Box', application: 'Defence & ground vehicles', badge: 'Defence',
    voltage: '28 V DC', volts: 28, energyKJ: 9.8,
    line: '22.5 F · 9.8 kJ · 5 A for 25 sec',
    sub: '28 V DC · 22.5 F · 38999 charging connector',
    photo: '28pp-9-8-p',
    figures: [['Rated voltage', '28 V DC (36 V DC max)'], ['Capacitance', '22.5 F +10%'], ['Energy', '9.8 kJ at 28 V DC'], ['Discharge current', '5 A for 25 sec'], ['Dimensions', '230 × 200 × 110 mm'], ['Operating temperature', '-40°C to +60°C']],
    description: 'An ultra-capacitor energy storage box for 28 VDC systems (36 VDC maximum), delivering 5 A for 25 sec. It gives short-duration power support and backup for 28 VDC loads, charged through a MIL-grade 38999 input connector.',
    featuresTitle: 'Short-duration power for 28 V systems.',
    features: [
      { icon: 'bolt', title: 'Short-duration power support', text: 'Delivers 5 A for 25 sec to back up 28 VDC loads.' },
      { icon: 'plug', title: 'Charged through a MIL-grade connector', text: '38999 Series III circular connector, 10 pin, 13 shell size, male receptacle.' },
      { icon: 'shield', title: 'Qualified for ground vehicle and defence', text: 'Built for applications that need qualification as per the JSS 55555 specification.' },
      { icon: 'module', title: 'Compact enclosure', text: '230 × 200 × 110 mm, excluding connector and earthing stud.' },
    ],
    stats: [['22.5 F', 'capacitance'], ['9.8 kJ', 'energy at 28 V DC'], ['-40°C to +60°C', 'operating temperature'], ['4500 m', 'altitude']],
    specs: [
      ['Electrical', [['Model Number', '28PP-9.8-P'], ['Voltage (Nominal / Maximum)', '28V DC / 36V DC']]],
      ['Capacitor bank', [['Capacitance', '22.5F +10%'], ['Energy', '9.8kJ at 28V DC; 16.2kJ at 36V DC']]],
      ['Discharge', [['Discharge Current (Nominal)', '5A for 25 sec']]],
      ['Terminations', [['Input Connector for Charging', '38999 Series III circular connector (D38999/20WC98PN), 10 pin, 13 shell size, male receptacle connector'], ['Pin Details', 'B, C, D = Capacitor (+VE) / F, G, H = Capacitor (-VE)']]],
      ['Mechanical', [['Dimension (L x W x H)', '230 x 200 x 110 mm (excluding connector & earthing stud)'], ['Colour', 'Matt Olive Green powder coat, DFT 50 to 60 micron']]],
      ['Designed to meet environmental test specifications', [['Operating Temperature', '-40°C to +60°C'], ['Storage Temperature', '-40°C to +70°C'], ['Relative Humidity', 'Not less than 95% at 40°C'], ['Altitude', '4500 m'], ['Bump', BUMP_250], ['Vibration / Shock Level', VIB_JSS]]],
    ],
    related: ['faradigm-24pp-20', 'faradigm-340pp-40', 'kranking-24dg72'],
  },
  {
    slug: 'faradigm-100pp-75',
    model: 'Faradigm 100PP-75 Ultra-Capacitor Bank Assembly',
    type: 'Bank assembly', application: 'Defence & ground vehicles', badge: 'Defence', ip: 'IP21',
    voltage: '100 V DC', volts: 100, energyKJ: 75,
    line: '15 F · 75 kJ · CAN health monitoring',
    sub: '100 V DC · 15 F · CAN health monitoring',
    photo: null, // no photo yet
    figures: [['Operating voltage', '100 V DC (120 V DC max)'], ['Capacitance', '15 F ±10%'], ['Energy', '75 kJ at 100 V DC'], ['Peak discharge', '150 A for 500 msec'], ['Weight', 'Not more than 17.5 kg'], ['Ingress protection', 'IP21, natural cooling']],
    description: 'An ultra-capacitor energy storage assembly for 100 VDC systems (120 VDC maximum), connected at the output of a DC power supply to keep power available to DC motor control through the motor drive. It delivers short, high-power bursts to the motor drive and supplements the DC power supply during peak load demand.',
    featuresTitle: 'Burst power for motor drives.',
    features: [
      { icon: 'bolt', title: 'High-power bursts', text: '25 A for 2 sec and a peak discharge of 150 A for 500 msec, repeatable at a duty cycle of 30 sec between two cycles.' },
      { icon: 'shield', title: 'Regenerative protection', text: 'Withstands up to 300 VDC produced during motor deceleration, with diode protection at the output built into the unit.' },
      { icon: 'wave', title: 'Health monitoring over CAN', text: 'Bus voltage, available charge, temperature and faults are available on CAN protocol through a 38999 connector.' },
      { icon: 'gear', title: 'Qualified for ground vehicle and defence', text: 'Built for applications that need JSS-55555:2020 and MIL-STD-461E EMI/EMC qualification.' },
    ],
    stats: [['75 kJ', 'energy at 100 V DC'], ['150 A', 'peak discharge, 500 msec'], ['≤ 65 mΩ', 'typical DC ESR'], ['-30°C to +65°C', 'operating temperature']],
    specs: [
      ['Electrical', [['Model Number', '100PP-75'], ['Operating Voltage', '100V DC'], ['Maximum Voltage', '120V DC'], ['Regenerative Voltage', '300V DC (during motor deceleration, for a few milliseconds, ~500 ms); diode protection at output incorporated within the unit']]],
      ['Capacitor bank', [['Capacitance', '15F'], ['Capacitance Tolerance', '±10%'], ['Energy', '75kJ at 100V DC'], ['Typical DC ESR', '≤ 65 mΩ']]],
      ['Discharge', [['Discharge Current (Nominal)', '25A for 2000 msec'], ['Peak Discharge Current', '150A for 500 msec'], ['Duty Cycle', '30 sec between two cycles']]],
      ['Charging', [['Charging Current', '5A, constant current charging']]],
      ['Protection', [['Short Circuit / Over Current', 'Protected using suitably rated fuse'], ['Over Temperature', 'Provided']]],
      ['Control & monitoring', [['Control Voltage (Internal Circuitry)', 'External 28V DC, 1A ± 15%, isolated power supply via 38999 connector'], ['Health Status', 'Bus voltage, available charge, temperature, fault, etc. on CAN protocol via 38999 connector']]],
      ['Terminations', [['Input', 'MIL-duty type / 38999 or equivalent'], ['Output', 'MIL-duty type / 38999 or equivalent'], ['Electrical Wiring', 'PTFE grade Teflon wires']]],
      ['Mechanical', [['Dimension (L x W x H)', '400 ±5 x 259 ±5 x 300 ±3 mm'], ['Weight', 'Not more than 17.5 kg'], ['Material', 'Enclosure, clamp and fasteners in SS / Aluminium grade to avoid rust and corrosion; rubber material / gasket selected to avoid mould growth'], ['Colour', 'Powder coating, Dove Gray, Shade No. 694 of IS 5, matt finish'], ['Ingress Protection', 'IP21'], ['Cooling', 'Natural']]],
      ['Designed to meet environmental test specifications', [['Operating Temperature', '-30°C to +65°C'], ['Storage Temperature', '-40°C to +85°C'], ['ESS Test compliance design', '1. Random vibration: 20-80 Hz (+3 dB/octave), 80-350 Hz at 0.03 g²/Hz constant, 350-2000 Hz (-3 dB/octave); gRMS = 4; 5 min/axis in all three axes / 2. Thermal cycling: -20°C to +55°C, dwell time 60 min, 10 cycles, rate of change 5°C/min / 3. Random vibration: as in 1, with 0.02 g²/Hz constant level; gRMS = 4; 5 min/axis in all three axes'], ['EMI-EMC Compliance', 'MIL-STD-461E, Army ground application / CE 102, RE 102, CS 101, CS 114, CS 115, CS 116, RS 103, HESD'], ['Qualification Test', 'As per JSS-55555:2020 / Vibration, high temperature, damp heat, low temperature, altitude, rapid temperature cycling, tropical exposure, corrosion (salt), mould growth, bump']]],
    ],
    related: ['faradigm-340pp-40', 'faradigm-24pp-20', 'kranking-24dg72'],
  },
  {
    slug: 'faradigm-340pp-40',
    model: 'Faradigm 340PP-40 Ultra-Capacitor Bank Assembly',
    type: 'Bank assembly', application: 'Defence & ground vehicles', badge: 'Defence', ip: 'IP21',
    voltage: '340 V DC', volts: 340, energyKJ: 41, // ½CV² at 340 V, for sorting only
    line: '0.71 F · 380 V max · ≤ 8 kg',
    sub: '340 V DC · 0.71 F · CAN health status via DB9',
    photo: '340pp-40',
    figures: [['Nominal voltage', '340 V DC (380 V DC max)'], ['Capacitance', '0.71 F'], ['Peak discharge', '80 A for approx. 250 msec'], ['Charging', '2.5 A, full charge in 100 sec'], ['Weight', '8 kg or less'], ['Dimensions', '410 × 164 × 220 mm (max)']],
    description: 'An ultra-capacitor bank assembly for 340 VDC systems (380 VDC maximum), connected at the output of a DC-DC converter. It keeps power available to servo motor control through the motor drive, delivering 3.5 A for 0.3 sec and 7 A for 0.45 sec, with a peak discharge of 80 A for approx. 250 msec.',
    featuresTitle: 'Power availability for servo motor control.',
    features: [
      { icon: 'bolt', title: 'Servo drive support', text: '3.5 A for 0.3 sec and 7 A for 0.45 sec, with a peak discharge of 80 A for approx. 250 msec.' },
      { icon: 'shield', title: 'Regenerative protection', text: 'Protection against up to 680 VDC during motor deceleration is built in.' },
      { icon: 'wave', title: 'Health status on CAN', text: 'Available charge, bus voltage, charging current and temperature fault, reported on CAN protocol via a DB9 connector.' },
      { icon: 'gear', title: 'Qualified for ground vehicles', text: 'Built for applications that need JSS 55555 and MIL-STD-461G qualification.' },
    ],
    stats: [['100 sec', 'fully discharged to fully charged'], ['80 A', 'peak discharge'], ['≤ 8 kg', 'weight'], ['-30°C to +60°C', 'operating temperature']],
    specs: [
      ['Electrical', [['Model Number', '340PP-40'], ['Nominal Voltage', '340V DC'], ['Max Operating Voltage', '380V DC'], ['Regenerative Voltage', '680V DC (during motor deceleration, for a few milliseconds, ~150 ms); protection against regenerative voltage incorporated']]],
      ['Capacitor bank', [['Capacitance', '0.71F'], ['Equivalent Series Resistance', '1200 mΩ'], ['Allowable Voltage Drop', '10V DC (from 340V DC during discharge at specified nominal discharge current)']]],
      ['Discharge', [['Discharge Current (Nominal)', '3.5A for 0.3 sec and 7A for 0.45 sec'], ['Peak Discharge Current', '80A for approx. 250 msec']]],
      ['Charging', [['Charging Current', '2.5A; fully discharged to fully charged state in 100 sec'], ['Reverse Current Protection', 'Stud diode in charging circuit against reverse flow of current from input terminal']]],
      ['Protection', [['Short Circuit / Over Current', 'Beyond 120A; 25A, 500V DC cartridge fuse'], ['Over Temperature', 'Provided']]],
      ['Control & monitoring', [['Control Voltage (Internal Circuitry)', 'External 28V DC, 1A ± 15%, isolated power supply via DB9 connector'], ['Health Status', 'Available charge, bus voltage, charging current, temperature fault, etc. on CAN protocol via DB9 connector']]],
      ['Terminations', [['Terminals', 'I/P +VE stud, O/P +VE stud, -VE / Earth stud'], ['Communication Connector', 'COM1: DB9 connector (28V DC control supply and CAN)'], ['Electrical Termination', 'Bus Bar with M8 termination']]],
      ['Mechanical', [['Dimension (L x W x H)', '410 x 164 x 220 mm (max)'], ['Weight', '≤ 8 kg'], ['Material', 'Rust-proof SS/Aluminium enclosure, clamps, and fasteners with mould-resistant rubber gaskets.'], ['Colour', 'Olive Green'], ['Ingress Protection', 'IP21 or better'], ['Cooling', 'Natural']]],
      ['Designed to meet environmental test specifications', [['EMI-EMC Compliance', 'MIL-STD-461G'], ['Environmental Compliance', 'As per JSS-55555 2012 Rev03, L2J'], ['Operating Temperature', '-30°C to +60°C'], ['Storage Temperature', '-40°C to +85°C'], ['Damp Heat', '93 ± 5% at 40°C'], ['Altitude', '4000 m at -40°C'], ['Vibration', 'Frequency range: 20-500 Hz with 0.1 g²/Hz acceleration; 500-2000 Hz falling from 0.1 g²/Hz at 500 Hz to 0.01 g²/Hz at 2000 Hz'], ['Bump', '25 g, 4000 ± 10 bumps, 6 ms pulse duration'], ['Shock', '40 g, half sine wave, 18 ms pulse duration']]],
    ],
    related: ['faradigm-100pp-75', 'faradigm-24pp-20', 'faradigm-28pp-9-8-p'],
  },
  {
    slug: 'kranking-24dg72',
    model: 'KranKing 24DG72 Ultra-Capacitor Module',
    type: 'Module', application: 'IC engine cranking & starting', badge: 'Cranking', ip: 'IP67',
    voltage: '24 V DC', volts: 24, energyKJ: 72,
    line: '250 F · 72 kJ · Starts engines up to 500 HP',
    sub: '24 V DC · 250 F · for IC engine cranking',
    photo: 'kranking-24dg72',
    figures: [['Operating voltage', '24 V DC'], ['Capacitance', '250 F'], ['Energy', '72 kJ at 24 V DC'], ['Dimensions', '514 × 182 × 217 mm'], ['Ingress protection', 'IP67'], ['Vibration specification', 'SAE J2380, QC/T 741-2006']],
    description: 'A self-contained energy storage module for IC engine cranking, built from multiple EDLC (Electric Double Layer Capacitor) cells connected in series and parallel for higher voltages and higher energy. It can start engines rated up to 500 HP without batteries connected in parallel.',
    featuresTitle: 'Cranking power without the battery strain.',
    features: [
      { icon: 'module', title: 'Self-contained module', text: 'Multiple EDLC cells connected in series and parallel arrangements for higher voltages and higher energy.' },
      { icon: 'bolt', title: 'Starts engines up to 500 HP', text: 'Cranks engines rated up to 500 HP without requiring batteries to be connected in parallel.' },
      { icon: 'shield', title: 'Sealed and vibration tested', text: 'IP67 enclosure, with a vibration specification of SAE J2380 and QC/T 741-2006.' },
    ],
    stats: [['250 F', 'capacitance'], ['72 kJ', 'energy at 24 V DC'], ['IP67', 'ingress protection'], ['500 HP', 'engines it can start']],
    specs: [
      ['Electrical', [['Model Number', 'KranKing 24DG72'], ['Operating Voltage', '24V DC']]],
      ['Capacitor bank', [['Capacitance', '250F'], ['Energy', '72kJ at 24V DC']]],
      ['Mechanical', [['Dimension (L x W x H)', '514 x 182 x 217 mm']]],
      ['Designed to meet environmental test specifications', [['Ingress Protection', 'IP67'], ['Vibration Specification', 'SAE J2380, QC/T 741-2006']]],
    ],
    related: ['kranking-le-64', 'faradigm-24pp-20', 'faradigm-28pp-9-8-p'],
  },
  {
    slug: 'kranking-le-64',
    model: 'KranKing LE-64 Ultra-Capacitor Unit',
    type: 'Unit', application: 'IC engine cranking & starting', badge: 'Cranking',
    voltage: '72 V DC', volts: 72, energyKJ: 552,
    line: '213 F · ≈ 552 kJ (≈ 153 Wh) · Locomotive starting',
    sub: '72 V DC · 213 F · for locomotive IC engine starting',
    photo: 'kranking-le-64',
    figures: [['Rated voltage (bank)', '72 V DC'], ['Effective capacitance', '213 F'], ['Stored energy at 72 V', '≈ 552 kJ (≈ 153 Wh)'], ['Charger', 'SMPS 80 VDC, 20 A'], ['AC input', '180–270 V AC, 1-phase, 50 Hz'], ['Dimensions', '447 × 438 × 647 mm (±2 mm)']],
    description: 'A capacitor-based energy storage unit that delivers high power for a short duration, supporting the starting of a locomotive IC engine with a fast and strong DC energy burst.',
    featuresTitle: 'A strong, fast burst for locomotive starting.',
    features: [
      { icon: 'bolt', title: 'Repeated starts, short recharge', text: 'Suited to repeated high-power pulses and repeated start attempts, with a short recharge time.' },
      { icon: 'standby', title: 'Less stress on batteries', text: 'Reduces battery stress when used in combination, connected in parallel through the output switch.' },
      { icon: 'shield', title: 'Safe, controlled charging', text: 'Charged using a controlled DC charger and operated with proper switching and protection devices.' },
      { icon: 'sliders', title: 'Clear metering and indication', text: 'Digital voltmeter (0–100 V), a red alarm lamp with reverse-polarity indication, and an output-voltage lamp.' },
    ],
    stats: [['213 F', 'effective capacitance'], ['≈ 552 kJ', 'stored energy at 72 V'], ['72 V DC', 'rated bank voltage'], ['0–80 V DC', 'charger output, 0–20 A']],
    specs: [
      ['Electrical', [['Model Number', 'KranKing LE-64 (LE64)'], ['Rated Voltage (Bank)', '72V DC'], ['Effective Capacitance (Bank)', '213F'], ['Stored Energy at 72V', '≈ 552kJ (≈ 153Wh)']]],
      ['Charger', [['Make / Model', 'SMPS 80VDC, 20A'], ['AC Input', '180-270V AC, 1-Phase, 50 Hz'], ['DC Output Range', '0-80V DC, 0-20A (CV/CC)']]],
      ['Terminations', [['Charging Connector (I/P CONN)', 'NATO connector'], ['Output Connector (O/P CONN)', 'NATO connector']]],
      ['Controls', [['Charging Switch (CHG SW)', 'ON / OFF toggle switch'], ['Output Switch (O/P SW)', 'Output disconnector (knife) switch']]],
      ['Mechanical', [['Dimension (L x W x H)', '447 x 438 x 647 mm (±2 mm)'], ['Mounting', 'Mounting feet provided on enclosure']]],
      ['Metering & indication', [['Voltmeter', 'Digital voltmeter 0-100V (2-wire LED)'], ['Status / Alarm', 'Red lamp (22 mm) + red reverse polarity indication & alarm'], ['Output Voltage Indication', 'O/P Volt >8Vdc indication lamp']]],
    ],
    related: ['kranking-24dg72', 'faradigm-340pp-40', 'faradigm-24pp-20'],
  },
  // 23 Nov 2026: back on the tab, from the SkelMod_UC_102V_88F datasheet (SMA102V88FAF)
  {
    slug: 'skelmod-102v-88f',
    model: 'SkelMod 102V 88F Ultracapacitor Module',
    type: 'Module', application: 'Rack-mount energy storage', badge: 'Rack Module', ip: 'IP20',
    voltage: '102 V DC', volts: 102, energyKJ: 458,
    line: '88 F · 127.1 Wh · 419.5 kW · 19 inch rack',
    sub: '102 V DC · 88 F · integrated Ultracapacitor Management System',
    photo: 'skelmod-102v-88f',
    figures: [['Nominal voltage', '102 V DC'], ['Capacitance', '88 F'], ['Stored energy', '127.1 Wh'], ['Nominal power', '419.5 kW'], ['ESR (DC 10 ms)', '6.2 mΩ'], ['Cycle life', '1,000,000 cycles']],
    description: 'A 102 V DC, 88 F ultracapacitor module with ultra-low ESR and a lifetime of 1 million duty cycles. Its integrated Ultracapacitor Management System balances all 36 cells, it communicates over CAN bus, and it fits a 19 inch rack system.',
    featuresTitle: 'High power, in a 19 inch rack.',
    features: [
      { icon: 'bolt', title: 'Ultra-low ESR', text: '6.2 mΩ at DC 10 ms, for 419.5 kW nominal power and a peak current of 2689 A for 1 s.' },
      { icon: 'module', title: 'Integrated management', text: 'Controlled resistive balancing, individual cell voltage monitoring and 6 NTC temperature sensors.' },
      { icon: 'plug', title: 'CAN bus communication', text: 'CAN bus 2.0B interface on D-sub DE-9 signal connectors, with front-mounted connectors.' },
      { icon: 'shield', title: 'Long lifetime', text: '1 million cycles between 102 V and 56 V, and a 10-year shelf life uncharged.' },
    ],
    stats: [['88 F', 'rated capacitance'], ['127.1 Wh', 'maximum stored energy'], ['419.5 kW', 'nominal power'], ['1,000,000', 'duty cycles']],
    specs: [
      ['Electrical', [['Model Number', 'SMA102V88FAF'], ['Nominal Voltage', '102 V'], ['Absolute Maximum Voltage', '108 V'], ['Rated Capacitance', '88 F'], ['Rated DC 10 ms ESR', '6.2 mΩ'], ['Rated DC 1 s ESR', '7.6 mΩ'], ['Specific Energy', '4.8 Wh/kg'], ['Energy Density', '4.3 Wh/L'], ['Maximum Series Voltage', '1500 V DC'], ['Rated Maximum Peak Current (1 s)', '2689 A'], ['Typical Short Circuit Current', '21.25 kA'], ['Maximum Stored Energy', '127.1 Wh'], ['Cells in Total', '36'], ['Cell Type', 'SCA3200']]],
      ['Rated nominal power (DC 10 ms ESR)', [['Power', '419.5 kW'], ['Specific Power', '15.8 kW/kg'], ['Power Density', '14.2 kW/L']]],
      ['Rated practical power (DC 1 s ESR)', [['Power', '342.2 kW'], ['Specific Power', '12.9 kW/kg'], ['Power Density', '11.6 kW/L']]],
      ['Life', [['Life at 102 V and Maximum Operating Temperature', '1500 hours'], ['Shelf Life at RT, Uncharged', '10 years'], ['Projected Cycle Life at RT (102 V to 56 V)', '1,000,000 cycles']]],
      ['Ultracapacitor management system', [['Nominal Auxiliary Supply Voltage', '24 V'], ['Auxiliary Supply Voltage Range', '16–33 V'], ['Constant Current Consumption at 24 V DC', '0.07 A'], ['Cell Balancing Method', 'Controlled resistive balancing'], ['Temperature Monitor', '6 NTC sensors'], ['Voltage Monitor', 'Individual cell'], ['Communication Interface', 'CAN bus 2.0B']]],
      ['Connectors', [['Power Connector', 'Ø 13.5 mm through hole'], ['Signal Connectors', 'D-sub DE-9 male / D-sub DE-9 female'], ['Connector Location', 'Front']]],
      ['Thermal & physical', [['Thermal Resistance (Rth)', '0.065 °C/W'], ['Thermal Capacitance (Cth)', '25 kJ/°C'], ['Maximum Continuous Current (ΔT 15 °C)', '172 A'], ['Maximum Continuous Current (ΔT 30 °C)', '245 A'], ['Maximum Continuous Current (ΔT 40 °C)', '281 A'], ['Typical Mass', '26.5 kg'], ['Typical Volume', '29.6 L']]],
      ['Standards & environment', [['Ingress Protection', 'IEC 60529, IP20'], ['Isolation Protection', 'IEC 62477-1, OVC2, PD2'], ['EMC Immunity', 'IEC 61000-6-2'], ['EMC Emissions', 'IEC 61000-6-3'], ['Operating Temperature', '-20°C to +60°C'], ['Storage Temperature', '-40°C to +50°C']]],
    ],
    related: ['faradigm-340pp-40', 'faradigm-100pp-75', 'kranking-24dg72'],
  },
];

export const ucBySlug = (slug) => UC_PRODUCTS.find((p) => p.slug === slug);
// size: '' the full 900 px photo, 440 (cards) or 160 (the small "other products" thumbnails)
export const ucPhoto = (p, size = '') => (p.photo ? `/products/uc/${p.photo}${size ? `-${size === true ? 440 : size}` : ''}.webp` : '');

/** The Offerings cards (same shape as the catalogue's cards in ProductsShowcase.jsx). */
export const UC_CARDS = UC_PRODUCTS.map((p) => ({
  key: p.slug,
  tab: 'uc',
  model: p.model,
  img: ucPhoto(p, true),
  badge: p.badge,
  power: p.volts, // the Voltage sort
  energyKJ: p.energyKJ,
  rating: p.voltage,
  line: p.line,
  bar: null,
  to: `${UC_BASE}/${p.slug}`,
  tags: { Type: p.type, Application: p.application, 'System Voltage': p.voltage, ...(p.ip ? { 'Ingress Protection': p.ip } : {}) },
}));
