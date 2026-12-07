// Industries · Data Centers: the illustrative load-profile chart, drawn as SVG so it stays sharp at every size
// (it replaced a 516 px screenshot, /industries/dc-load-profile.webp, which looked blurred when scaled up).
// The load is a gentle ripple with eight spikes; the grid draw is the load capped at the "with ultracapacitors"
// peak, and the shaded area between them is the spike energy the ultracapacitors supply.
//
// 7 Dec 2026 ("make the chart bigger, the other content a little smaller"): the drawing now fills all the room the
// panel has. Beside the opening the panel takes the text's height and is much wider than the old fixed 520 × 248
// drawing, which shrank into the middle (about 300 × 146 px of a 670 × 281 panel). The curves are one SVG stretched to
// the plot's box (preserveAspectRatio none, strokes kept at their width by non-scaling-stroke); the labels are HTML
// set beside and above it, so they never stretch. The header and the legend are a step smaller.

const W = 1000, H = 400;                         // the plot's own units (stretched to its box)
const PEAK_HI = 1, PEAK_LO = 0.44;               // the two peak lines, as fractions of the tallest spike
const HEAD = 0.07;                               // room above the tallest spike, as a fraction of the plot height
const SPIKES = [[0.04, 1], [0.165, 0.8], [0.29, 0.66], [0.415, 0.95], [0.54, 0.75], [0.665, 0.82], [0.79, 0.9], [0.915, 0.68]];

const raw = (t) => {
  let v = 0.24 + 0.045 * Math.sin(t * Math.PI * 2 * 16) + 0.022 * Math.sin(t * Math.PI * 2 * 37 + 1);
  for (const [c, a] of SPIKES) v += (a - 0.24) * Math.exp(-(((t - c) / 0.015) ** 2));
  return v;
};
const px = (t) => t * W;
const py = (v) => H - v * H * (1 - HEAD);
const N = 480;
const rawPts = Array.from({ length: N + 1 }, (_, i) => [i / N, raw(i / N)]);
const top = Math.max(...rawPts.map(([, v]) => v));
const pts = rawPts.map(([t, v]) => [t, (v / top) * PEAK_HI]); // the tallest spike just touches the upper line
const line = (f) => pts.map(([t, v], i) => `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${py(f(v)).toFixed(1)}`).join('');
const LOAD = line((v) => v);
const GRID = line((v) => Math.min(v, PEAK_LO));
const AREA = `${line((v) => Math.max(v, PEAK_LO))}L${W} ${py(PEAK_LO)}L0 ${py(PEAK_LO)}Z`;
// Where the two peak lines sit, from the top of the plot
const at = (v) => `${((py(v) / H) * 100).toFixed(2)}%`;

const ORANGE = '#F5A26B', CYAN = '#3CC4F5';
const tick = 'font-mono text-[10.5px] leading-[1.25] max-sm:text-[9.5px]';

export default function LoadProfileChart({ label, fill = false }) {
  return (
    <div className={`${fill ? 'lg:flex lg:h-full lg:flex-col ' : ''}rounded-md bg-brand-navy-deep p-[clamp(14px,1.8vw,20px)] text-white shadow-[0_18px_36px_-22px_rgba(6,4,72,.45)]`}>
      <div className="flex items-baseline justify-between gap-3 font-mono text-[11px] tracking-[.06em] text-white/70 max-sm:text-[10px] max-sm:tracking-normal">
        <span>Illustrative load profile</span>
        <span>One billing peak</span>
      </div>

      {/* The chart: "Power draw" over the plot, the peak labels in a column on its right, "Time →" under it. Beside the
          opening it takes all the height left in the panel; elsewhere it keeps a wide shape of its own */}
      <div className={`mt-3 grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_minmax(0,1fr)_auto] gap-x-2.5 ${fill ? 'aspect-[2.3/1] lg:aspect-auto lg:min-h-0 lg:flex-1' : 'aspect-[2.3/1]'}`}>
        <span aria-hidden="true" className={`${tick} col-start-1 row-start-1 mb-1.5 text-white/60`}>Power draw</span>
        <div data-plot className="relative col-start-1 row-start-2 border-b border-l border-white/18">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={label} className="absolute inset-0 block size-full overflow-visible">
            <path d={AREA} fill={ORANGE} fillOpacity=".32" />
            <path d={LOAD} fill="none" stroke={ORANGE} strokeWidth="1.8" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d={GRID} fill="none" stroke={CYAN} strokeWidth="2.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {/* The two peak lines (dashed), drawn in HTML so the dashes keep their length at any width */}
          <i aria-hidden="true" className="absolute inset-x-0 border-t-[1.2px] border-dashed" style={{ top: at(PEAK_HI), borderColor: ORANGE }} />
          <i aria-hidden="true" className="absolute inset-x-0 border-t-[1.2px] border-dashed" style={{ top: at(PEAK_LO), borderColor: CYAN }} />
        </div>
        <div aria-hidden="true" className="relative col-start-2 row-start-2 w-[clamp(84px,7.4vw,104px)] max-sm:w-[76px]">
          <span className={`${tick} absolute left-0 -translate-y-1/2`} style={{ top: at(PEAK_HI), color: ORANGE }}>Peak without<br />ultracapacitors</span>
          <span className={`${tick} absolute left-0 -translate-y-1/2`} style={{ top: at(PEAK_LO), color: CYAN }}>Peak with<br />ultracapacitors</span>
        </div>
        <span aria-hidden="true" className={`${tick} col-start-1 row-start-3 mt-1.5 text-right text-white/60`}>Time →</span>
      </div>

      <ul className="mt-3 mb-0 flex list-none flex-wrap gap-x-5 gap-y-1.5 p-0 text-[12.5px] leading-snug text-white/80 max-sm:text-[12px]">
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-[3px] w-4 rounded-full" style={{ background: ORANGE }} />Load without ultracapacitors</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-[3px] w-4 rounded-full" style={{ background: CYAN }} />Grid draw with ultracapacitors</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-4 rounded-sm" style={{ background: ORANGE, opacity: 0.4 }} />Spike energy supplied by ultracapacitors</li>
      </ul>
    </div>
  );
}
