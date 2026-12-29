import { cn } from '../../lib/env.js';

// Small line drawings for the Industries pages (21 Nov 2026 wireframes): the value boxes of C&I, EV and Mobility, and
// the "Built for EV makers" circles. Stroke only, drawn on a 24-unit grid, coloured by the text colour around them.
const PATHS = {
  // C&I
  leaf: <><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14" /><path d="M5 19 13 11" /></>,
  peak: <><path d="M3 17h4l3-9 3 6 2-3h6" /><path d="M3 20h18" strokeDasharray="2 3" /></>,
  dg: <><rect x="3" y="8" width="13" height="10" rx="1" /><path d="M16 11h3l2 2v5h-5M7 8V5h5v3M8 13h5" /></>,
  shield: <><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" /><path d="m13 7-3 5h4l-3 5" /></>,
  // EV value boxes
  module: <><rect x="4" y="6" width="16" height="12" rx="1.5" /><path d="M8 10h3M8 14h8M15 9.5l-1.5 2h2L14 14" /></>,
  standby: <><path d="M12 3v8" /><path d="M7.5 6.5a7 7 0 1 0 9 0" /></>,
  layers: <><path d="m12 4 8 4-8 4-8-4z" /><path d="m4 12 8 4 8-4M4 16l8 4 8-4" /></>,
  sliders: <><path d="M5 6h9M18 6h1M5 12h3M12 12h7M5 18h11M20 18h-1" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></>,
  // Built for EV makers
  charger: <><rect x="4" y="3" width="10" height="18" rx="1.5" /><path d="M7 7h4M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-2-2" /><path d="m10 11-2 3h3l-2 3" /></>,
  network: <><circle cx="12" cy="5" r="2.2" /><circle cx="5" cy="18" r="2.2" /><circle cx="19" cy="18" r="2.2" /><path d="M11 7 6 16M13 7l5 9M7.2 18h9.6" /></>,
  bolt: <path d="M13 2 5 13h6l-1 9 8-11h-6z" />,
  depot: <><path d="M3 10 12 4l9 6v10H3z" /><path d="M7 20v-6h10v6M7 17h10" /></>,
  bus: <><rect x="4" y="4" width="16" height="13" rx="2" /><path d="M4 11h16M8 17v2M16 17v2" /><circle cx="8" cy="14" r=".6" /><circle cx="16" cy="14" r=".6" /></>,
  // EV Trolley · Built for the shop floor (21 Nov 2026)
  factory: <><path d="M3 21V10l5 3V10l5 3V10l5 3V4h3v17z" /><path d="M7 17h2M12 17h2M17 17h1" /></>,
  warehouse: <><path d="M2 9 12 4l10 5v12H2z" /><path d="M6 21v-8h12v8M6 16h12M6 19h12" /></>,
  wrench: <path d="M14.5 3.5a5 5 0 0 0-5.8 6.6L3 15.8 5.2 18l2.2 2.2 5.7-5.7a5 5 0 0 0 6.6-5.8l-3 3-2.9-.6-.6-2.9z" />,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8" /><circle cx="12" cy="12" r="6.6" /></>,
  // Data Centers: the path from the grid to the rack (29 Dec 2026)
  pylon: <><path d="M12 3 7 21M12 3l5 18M5 8h14M7 12.5h10M9.6 12.5l5.6 5M14.4 12.5l-5.6 5" /></>,
  ups: <><rect x="3" y="7" width="16" height="10" rx="1.5" /><path d="M19 10.5h2v3h-2M12 9l-2.5 3.5h3L10 16" /></>,
  pdu: <><rect x="8" y="3" width="8" height="18" rx="1.5" /><path d="M11 7h2M11 11h2M11 15h2M12 18.2v.1" /></>,
  rack: <><rect x="5" y="3" width="14" height="18" rx="1.5" /><path d="M5 9h14M5 15h14M8.5 6h.1M8.5 12h.1M8.5 18h.1M12 6h4M12 12h4M12 18h4" /></>,
  // Mobility value boxes
  wave: <><path d="M2 12c2.5-5 5-5 7.5 0s5 5 7.5 0 3.5-3 5-2" /><path d="M2 18h20" strokeDasharray="2 3" /></>,
  plug: <><path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0z" /><path d="M12 17v4" /></>,
  hybrid: <><circle cx="8" cy="12" r="5" /><circle cx="16" cy="12" r="5" /></>,
  coin: <><circle cx="12" cy="12" r="8" /><path d="M14.5 9.5c-.5-1-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.2 0-2.1-.5-2.6-1.5M12 6.5V8M12 16v1.5" /></>,
};

/** One drawing, `size` px square. */
export default function LineIcon({ name, size = 24, className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {PATHS[name]}
    </svg>
  );
}

/** The drawing in a light cyan circle, as at the top of each value box. */
export function IconDot({ name, className }) {
  return (
    <span aria-hidden="true" className={cn('grid size-12 shrink-0 place-items-center rounded-full bg-cyan-100 text-brand-cyan', className)}>
      <LineIcon name={name} />
    </span>
  );
}
