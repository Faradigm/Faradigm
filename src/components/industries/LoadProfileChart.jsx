// Industries · Data Centers: the illustrative load-profile chart, drawn as SVG so it stays sharp at every size
// (it replaced a 516 px screenshot, /industries/dc-load-profile.webp, which looked blurred when scaled up).
// The load is a gentle ripple with eight spikes; the grid draw is the load capped at the "with ultracapacitors"
// peak, and the shaded area between them is the spike energy the ultracapacitors supply.

const X0 = 44, X1 = 404, TOP = 46, BASE = 222; // plot area in viewBox units
const PEAK_HI = 1, PEAK_LO = 0.44;               // the two peak lines, as fractions of the plot height
const SPIKES = [[0.04, 1], [0.165, 0.8], [0.29, 0.66], [0.415, 0.95], [0.54, 0.75], [0.665, 0.82], [0.79, 0.9], [0.915, 0.68]];

const raw = (t) => {
  let v = 0.24 + 0.045 * Math.sin(t * Math.PI * 2 * 16) + 0.022 * Math.sin(t * Math.PI * 2 * 37 + 1);
  for (const [c, a] of SPIKES) v += (a - 0.24) * Math.exp(-(((t - c) / 0.015) ** 2));
  return v;
};
const px = (t) => X0 + t * (X1 - X0);
const py = (v) => BASE - v * (BASE - TOP);
const N = 480;
const rawPts = Array.from({ length: N + 1 }, (_, i) => [i / N, raw(i / N)]);
const top = Math.max(...rawPts.map(([, v]) => v));
const pts = rawPts.map(([t, v]) => [t, (v / top) * PEAK_HI]); // the tallest spike just touches the upper line
const line = (f) => pts.map(([t, v], i) => `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${py(f(v)).toFixed(1)}`).join('');
const LOAD = line((v) => v);
const GRID = line((v) => Math.min(v, PEAK_LO));
const AREA = `${line((v) => Math.max(v, PEAK_LO))}L${X1} ${py(PEAK_LO)}L${X0} ${py(PEAK_LO)}Z`;

const ORANGE = '#F5A26B', CYAN = '#3CC4F5';

export default function LoadProfileChart({ label, fill = false }) {
  return (
    <div className={`${fill ? 'lg:flex lg:h-full lg:flex-col ' : ''}rounded-md bg-brand-navy-deep p-[clamp(14px,2vw,22px)] text-white shadow-[0_18px_36px_-22px_rgba(6,4,72,.45)]`}>
      <div className="flex items-baseline justify-between gap-3 font-mono text-[12px] tracking-[.06em] text-white/75 max-sm:text-[10.5px] max-sm:tracking-normal">
        <span>Illustrative load profile</span>
        <span>One billing peak</span>
      </div>
      <svg viewBox="0 0 520 248" role="img" aria-label={label} className={`mt-2 block h-auto w-full${fill ? ' lg:min-h-0 lg:flex-1' : ''}`} style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}>
        <text x={X0 - 2} y={TOP - 14} fontSize="10.5" fill="rgba(255,255,255,.6)">Power draw</text>
        <line x1={X0} y1={TOP - 6} x2={X0} y2={BASE} stroke="rgba(255,255,255,.18)" />
        <line x1={X0} y1={BASE} x2={X1} y2={BASE} stroke="rgba(255,255,255,.18)" />
        <text x={X1} y={BASE + 18} fontSize="10.5" textAnchor="end" fill="rgba(255,255,255,.6)">Time →</text>

        <path d={AREA} fill={ORANGE} fillOpacity=".32" />
        <path d={LOAD} fill="none" stroke={ORANGE} strokeWidth="1.8" strokeLinejoin="round" />
        <path d={GRID} fill="none" stroke={CYAN} strokeWidth="2.4" strokeLinejoin="round" />

        <line x1={X0} y1={py(PEAK_HI)} x2={X1} y2={py(PEAK_HI)} stroke={ORANGE} strokeWidth="1.2" strokeDasharray="5 4" />
        <line x1={X0} y1={py(PEAK_LO)} x2={X1} y2={py(PEAK_LO)} stroke={CYAN} strokeWidth="1.2" strokeDasharray="5 4" />
        <text x={X1 + 10} y={py(PEAK_HI) - 2} fontSize="10.5" fill={ORANGE}>
          <tspan x={X1 + 10}>Peak without</tspan><tspan x={X1 + 10} dy="13">ultracapacitors</tspan>
        </text>
        <text x={X1 + 10} y={py(PEAK_LO) - 2} fontSize="10.5" fill={CYAN}>
          <tspan x={X1 + 10}>Peak with</tspan><tspan x={X1 + 10} dy="13">ultracapacitors</tspan>
        </text>
      </svg>
      <ul className="mt-3 mb-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-[13.5px] text-white/85">
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-[3px] w-5 rounded-full" style={{ background: ORANGE }} />Load without ultracapacitors</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-[3px] w-5 rounded-full" style={{ background: CYAN }} />Grid draw with ultracapacitors</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-5 rounded-sm" style={{ background: ORANGE, opacity: 0.4 }} />Spike energy supplied by ultracapacitors</li>
      </ul>
    </div>
  );
}
