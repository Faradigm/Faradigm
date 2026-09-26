import { Link } from 'react-router-dom';
import kranking from '../../assets/kranking.webp';
import { specRows, techFeatures } from '../../data/content.js';
import Reveal from '../ui/Reveal.jsx';
import Eyebrow from '../ui/Eyebrow.jsx';
import Rail from '../ui/Rail.jsx';
import Button from '../ui/Button.jsx';
import SectionHead from '../ui/SectionHead.jsx';
import { Section, Wrap } from '../ui/Layout.jsx';
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js';

const check = 'flex gap-3 text-[15px] leading-normal text-ink before:mt-2 before:size-2 before:shrink-0 before:bg-brand-cyan';
const mono = 'IBM Plex Mono,monospace';

// Cyan corner brackets for the HUD-style panels
const brackets =
  'before:pointer-events-none before:absolute before:inset-0 before:z-[3] before:[background:linear-gradient(#0093DD,#0093DD)_left_top/22px_2px_no-repeat,linear-gradient(#0093DD,#0093DD)_left_top/2px_22px_no-repeat,linear-gradient(#0093DD,#0093DD)_right_top/22px_2px_no-repeat,linear-gradient(#0093DD,#0093DD)_right_top/2px_22px_no-repeat,linear-gradient(#0093DD,#0093DD)_left_bottom/22px_2px_no-repeat,linear-gradient(#0093DD,#0093DD)_left_bottom/2px_22px_no-repeat,linear-gradient(#0093DD,#0093DD)_right_bottom/22px_2px_no-repeat,linear-gradient(#0093DD,#0093DD)_right_bottom/2px_22px_no-repeat]';

const MODULES = [
  { id: 'ultracapacitors', n: '01', label: 'Ultracapacitors' },
  { id: 'kranking', n: '02', label: 'KranKing' },
  { id: 'bess', n: '03', label: 'BESS' },
];

/**
 * One product block: copy on one side, a visual on the other; `flip` swaps them on wide screens.
 * On wide screens a node on the section's circuit spine marks each module; it lights up once revealed.
 */
function Feature({ id, n, eyebrow, title, flip, visual, children }) {
  return (
    <div id={id} className="relative grid scroll-mt-28 grid-cols-2 items-center gap-[clamp(32px,5vw,72px)] max-md:grid-cols-1 *:min-w-0">
      {/* Node on the spine (row level, so it stays on the left even when the columns are flipped) */}
      <Reveal aria-hidden="true" className="absolute top-1/2 -left-[calc(3.5rem+5px)] -translate-y-1/2 max-lg:hidden">
        <span className="relative grid size-[11px] place-items-center border-2 border-brand-cyan bg-surface transition-colors delay-300 duration-700 group-data-[in]/reveal:bg-brand-cyan">
          <span className="absolute size-[11px] bg-brand-cyan opacity-0 group-data-[in]/reveal:animate-ping" />
        </span>
      </Reveal>
      <Reveal className={flip ? 'md:order-2' : undefined}>
        <span className="mb-4 flex items-center gap-3 font-mono text-[11px] font-medium tracking-[.2em] text-brand-cyan">
          MODULE {n} <i className="h-px w-10 bg-[linear-gradient(90deg,var(--color-brand-cyan),transparent)]" /> <span className="text-muted">/ 0{MODULES.length}</span>
        </span>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h3 className="text-[clamp(1.7rem,3.2vw,2.4rem)] leading-[1.1] font-extrabold italic">{title}</h3>
        <Rail short />
        {children}
      </Reveal>
      <Reveal delay={1} className={flip ? 'md:order-1' : undefined}>{visual}</Reveal>
    </div>
  );
}

/** Ultracapacitor visual: a dark datasheet terminal with a live pulse-power waveform and an ESR meter. */
function DatasheetPanel() {
  // Square-edged pulses: sharp bursts in and out, the job ultracapacitors are built for
  const wave = 'M0 60H40V18H62V60H104V26H120V60H168V14H184V60H236V30H250V60H300V18H322V60H360';
  return (
    <div data-theme="dark" className={`relative isolate overflow-hidden bg-brand-navy-deep text-ink shadow-[0_40px_80px_-40px_rgba(26,14,74,.6)] ${brackets}`}>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_85%_0%,rgba(0,147,221,.3),transparent_70%),linear-gradient(rgba(92,193,242,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(92,193,242,.06)_1px,transparent_1px)] bg-[length:auto,24px_24px,24px_24px]" />
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-3 font-mono text-[10px] font-medium tracking-[.2em] text-muted">
        <span className="flex items-center gap-2.5"><i className="size-2 rounded-full bg-[#1FB978] shadow-[0_0_8px_#1FB978]" />FDG-UC · DATASHEET</span>
        <span>JS55555</span>
      </div>
      <div className="px-6 pt-6 pb-2">
        <p className="m-0 font-mono text-[11px] tracking-[.18em] text-muted uppercase">Interface voltage</p>
        <p className="m-0 mt-2 font-mono text-[clamp(2.4rem,5vw,3.4rem)] leading-none font-medium text-white [text-shadow:0_0_24px_rgba(0,147,221,.55)]">
          200<span className="ml-1 text-[.45em] text-brand-cyan">V max</span>
        </p>
      </div>
      {/* Pulse-power waveform: a faint track with a bright trace drawing over it */}
      <svg viewBox="0 0 360 72" className="mx-6 mt-3 block h-auto w-[calc(100%-3rem)]" aria-hidden="true">
        <path d="M0 60H360" stroke="rgba(255,255,255,.12)" />
        <path d={wave} fill="none" stroke="rgba(92,193,242,.18)" strokeWidth="1.5" />
        <path d={wave} fill="none" stroke="#5CC1F2" strokeWidth="2" pathLength="1000" strokeDasharray="1000" className="animate-trace [filter:drop-shadow(0_0_4px_#0093DD)]" />
      </svg>
      <p className="mx-6 mt-1 mb-4 font-mono text-[10px] tracking-[.18em] text-muted uppercase">Pulse power · burst in, burst out</p>
      <dl className="m-0 grid border-t border-white/10 px-6">
        {specRows.map(([term, value]) => (
          <div key={term} className="flex items-baseline justify-between gap-4 border-b border-white/10 py-2.5 last:border-b-0">
            <dt className="text-sm text-muted">{term}</dt>
            <dd className="m-0 text-right font-mono text-sm text-white">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-white/10 px-6 pt-4 pb-6">
        <div className="flex justify-between font-mono text-[10px] tracking-[.18em] text-muted uppercase"><span>ESR</span><span className="text-brand-cyan">Ultra-low</span></div>
        {/* A short bar is good news here: lower ESR = faster energy in and out */}
        <div className="mt-2 grid grid-cols-12 gap-1" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={i < 2 ? 'h-2 bg-brand-cyan shadow-[0_0_8px_#0093DD]' : 'h-2 bg-white/10'} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** KranKing visual: the product photo in a HUD frame, with callouts and its field-tested temperature range. */
function KrankingPanel() {
  return (
    <div className={`group relative isolate overflow-hidden border bg-[linear-gradient(145deg,#EEF1F7,#DCE2EE)] ${brackets}`}>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(41,22,111,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(41,22,111,.06)_1px,transparent_1px)] bg-[length:24px_24px]" />
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden">
        <img src={kranking} alt="KranKing ultracapacitor jump-start module by Faradigm" width="1400" height="979" loading="lazy" decoding="async" className="h-auto w-[80%] object-contain mix-blend-multiply transition-transform duration-[600ms] group-hover:scale-[1.04]" />
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1/4 animate-scan bg-[linear-gradient(180deg,transparent,rgba(0,147,221,.1)_80%,rgba(0,147,221,.35))]" />
        <span className="absolute top-5 left-5 rounded-pill bg-brand-navy px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-[.14em] text-white uppercase">MIL grade</span>
        {/* Callouts with leader lines */}
        <span aria-hidden="true" className="absolute top-[6%] right-[5%] flex items-center gap-2 font-mono text-[10px] font-medium tracking-[.16em] text-heading uppercase max-sm:hidden">
          <i className="h-px w-12 bg-brand-cyan" /><i className="size-1.5 rounded-full bg-brand-cyan" />Dual terminals
        </span>
        <span aria-hidden="true" className="absolute right-[5%] bottom-[5%] flex items-center gap-2 font-mono text-[10px] font-medium tracking-[.16em] text-heading uppercase max-sm:hidden">
          <i className="h-px w-12 bg-brand-cyan" /><i className="size-1.5 rounded-full bg-brand-cyan" />Class A vehicles
        </span>
      </div>
      {/* Field-tested temperature range */}
      <div className="border-t bg-white/70 px-5 py-4 backdrop-blur-sm">
        <div className="flex justify-between font-mono text-[10px] font-medium tracking-[.16em] text-muted uppercase">
          <span>Field range</span><span>Himalayas → Rajasthan</span>
        </div>
        <div className="relative mt-3 h-1.5 bg-[linear-gradient(90deg,#5CC1F2,#0093DD_35%,#F5A635_70%,#C12D20)]" aria-hidden="true">
          <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 animate-sweep border-2 border-white bg-brand-navy shadow-[0_0_0_3px_rgba(41,22,111,.15)]" />
        </div>
        <div className="mt-2 flex justify-between font-mono text-sm font-medium text-heading"><span>−30 °C</span><span>+50 °C</span></div>
      </div>
    </div>
  );
}

/** BESS visual: energy flows from the source into a rack of cells that charge and discharge, then out to the load. */
function EnergyFlow() {
  const node = 'fill-white stroke-brand-navy';
  return (
    <div className={`relative isolate overflow-hidden border bg-surface-alt p-6 ${brackets}`} role="img" aria-label="Battery energy storage: energy flows from the grid or solar into a bank of cells, is stored, and is delivered to the load">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(41,22,111,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(41,22,111,.06)_1px,transparent_1px)] bg-[length:24px_24px]" />
      <svg viewBox="0 0 380 230" className="block h-auto w-full" aria-hidden="true">
        {/* Source */}
        <rect x="6" y="80" width="78" height="70" className={node} strokeWidth="2" />
        <circle cx="45" cy="106" r="9" fill="none" stroke="#F5A635" strokeWidth="2" />
        <path d="M45 90v-5M45 127v-5M29 106h-5M66 106h-5M34 95l-3-3M59 120l-3-3M56 95l3-3M31 120l3-3" stroke="#F5A635" strokeWidth="2" />
        <text x="45" y="141" textAnchor="middle" fontFamily={mono} fontSize="8" fontWeight="500" letterSpacing="1" fill="#29166F">GRID · SOLAR</text>
        {/* Load */}
        <rect x="296" y="80" width="78" height="70" className={node} strokeWidth="2" />
        <path d="M312 128v-22l12 8v-8l12 8v-8l12 8v14z" fill="none" stroke="#29166F" strokeWidth="2" strokeLinejoin="round" />
        <text x="335" y="141" textAnchor="middle" fontFamily={mono} fontSize="8" fontWeight="500" letterSpacing="1" fill="#29166F">LOAD</text>
        {/* Flow lines with moving current */}
        {['M84 115H116', 'M264 115H296'].map((d) => (
          <g key={d}>
            <path d={d} stroke="#DCDAE6" strokeWidth="4" />
            <path d={d} stroke="#0093DD" strokeWidth="2.5" strokeLinecap="round" className="animate-wire-flow [stroke-dasharray:6_12]" />
          </g>
        ))}
        {/* The rack: three cells, each charging and discharging out of step */}
        <rect x="116" y="30" width="148" height="170" fill="#1A0E4A" />
        <text x="190" y="50" textAnchor="middle" fontFamily={mono} fontSize="8" fontWeight="500" letterSpacing="2" fill="#8C83B8">FARADIGM® BESS</text>
        {[0, 1, 2].map((r) => (
          <g key={r} transform={`translate(0 ${r * 46})`}>
            <rect x="128" y="62" width="112" height="32" fill="#29166F" stroke="#5CC1F2" strokeOpacity=".35" />
            <rect x="240" y="71" width="8" height="14" fill="#5CC1F2" fillOpacity=".5" />
            <rect x="131" y="65" width="106" height="26" fill="url(#bessFill)" className="origin-left animate-cell [transform-box:fill-box]" style={{ animationDelay: `${r * -2}s` }} />
            <path d="M152 65v26M173 65v26M194 65v26M215 65v26" stroke="#1A0E4A" strokeWidth="2" />
          </g>
        ))}
        <defs>
          <linearGradient id="bessFill" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0093DD" /><stop offset="1" stopColor="#5CC1F2" /></linearGradient>
        </defs>
      </svg>
      <p className="mt-2 mb-0 flex justify-center gap-3 font-mono text-xs tracking-[.14em] text-muted uppercase">
        <span className="text-brand-cyan">Charge</span>·<span className="text-heading">Store</span>·<span className="text-brand-cyan">Deliver</span>
      </p>
    </div>
  );
}

export default function ProductShowcase() {
  const live = usePauseOffscreen(); // looping animations stop while off screen
  return (
    <Section ref={live} id="products-overview" className="isolate overflow-hidden bg-surface">
      {/* Faint blueprint grid, fading out toward the edges */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(41,22,111,.045)_1px,transparent_1px),linear-gradient(90deg,rgba(41,22,111,.045)_1px,transparent_1px)] bg-[length:32px_32px] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,#000_30%,transparent_90%)]" />
      <Wrap>
        <SectionHead index="01" eyebrow="What we make" title="Storage for power," bold="and for energy.">
          Ultracapacitors are our core product. Alongside them we build complete systems: the KranKing jump-start module and battery energy storage.
        </SectionHead>

        {/* Quick jump to each module */}
        <Reveal as="nav" aria-label="Products in this section" className="-mt-4 mb-[clamp(48px,7vw,80px)] flex flex-wrap gap-3">
          {MODULES.map((m) => (
            <a key={m.id} href={`#${m.id}`} className="group inline-flex items-center gap-3 border bg-surface-raised py-2 pr-4 pl-2 font-mono text-xs font-medium tracking-[.14em] text-heading uppercase transition-colors duration-300 hover:border-brand-cyan">
              <span className="bg-brand-navy px-2 py-1 text-[10px] text-white transition-colors group-hover:bg-brand-cyan">{m.n}</span>
              {m.label}
            </a>
          ))}
        </Reveal>

        {/* The circuit spine: a line down the left that links the three modules */}
        <div className="relative grid gap-[clamp(64px,9vw,112px)] lg:pl-14">
          <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-px bg-[linear-gradient(180deg,transparent,var(--color-brand-cyan)_8%,var(--color-brand-cyan)_92%,transparent)] opacity-50 max-lg:hidden" />
          <Feature
            id="ultracapacitors"
            n="01"
            eyebrow="Our main product"
            title="Faradigm® Ultracapacitors"
            visual={<DatasheetPanel />}
          >
            <p className="mt-6 text-muted">
              Low cost, prismatic, aqueous electrolyte ultracapacitors with one of the lowest ESR in the industry. That makes them one of the best products for pulse power applications.
            </p>
            <ul className="mb-8 grid gap-2.5">
              {techFeatures.slice(0, 4).map((f) => <li key={f} className={check}>{f}</li>)}
            </ul>
            <div className="flex flex-wrap gap-4">
              <Button to="/products/faradigm-ultracapacitors" arrow>View the ultracapacitors</Button>
              <Button to="/contact?product=Faradigm%20Ultracapacitors" variant="secondary">Request a quote</Button>
            </div>
          </Feature>

          <Feature id="kranking" n="02" eyebrow="Defence · Jump-start" title="KranKing jump-start module" flip visual={<KrankingPanel />}>
            <p className="mt-6 text-muted">
              Qualified by the Indian Army as a jump-start device for Class A vehicles. It meets the MIL grade JS55555 type tests and has been field tested from the Himalayan winters to the Rajasthan desert summer.
            </p>
            <dl className="mb-8 grid grid-cols-3 gap-3 max-sm:grid-cols-1">
              {[['JS55555', 'MIL grade'], ['−30 °C', 'Northern Command'], ['+50 °C', 'Southern Command']].map(([v, l]) => (
                <div key={v} className="border border-l-4 border-l-brand-cyan bg-surface-raised px-4 py-3">
                  <dt className="font-mono text-lg font-medium text-heading">{v}</dt>
                  <dd className="m-0 text-xs text-muted">{l}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-4">
              <Button to="/work/mil-grade-ultracapacitors" arrow>Read the case study</Button>
              <Button to="/contact?product=KranKing" variant="secondary">Request a quote</Button>
            </div>
          </Feature>

          <Feature id="bess" n="03" eyebrow="Energy storage systems" title="Battery Energy Storage Systems (BESS)" visual={<EnergyFlow />}>
            <p className="mt-6 text-muted">
              A battery energy storage system holds electrical energy and delivers it when it is needed. Faradigm® designs storage around your application, using whichever technology fits best, from batteries and ultracapacitors to hybrids of both.
            </p>
            <ul className="mb-8 grid gap-2.5">
              {[
                'Backup power and UPS for critical loads',
                'Peak shaving and power-quality support',
                'Hybrid systems: batteries for energy, ultracapacitors for power bursts',
                'Storage for solar and EV charging',
              ].map((f) => <li key={f} className={check}>{f}</li>)}
            </ul>
            <div className="flex flex-wrap gap-4">
              <Button to="/products/category/energy-storage-module" arrow>Energy storage modules</Button>
              <Button to="/contact?product=Battery%20Energy%20Storage%20System" variant="secondary">Discuss your BESS project</Button>
            </div>
            <p className="mt-5 mb-0 text-sm text-muted">Every system is engineered to order. <Link to="/support" className="text-link underline underline-offset-[3px]">See how we work</Link>.</p>
          </Feature>
        </div>
      </Wrap>
    </Section>
  );
}
