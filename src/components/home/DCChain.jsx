import { cn } from '../../lib/env.js';
import Reveal from '../ui/Reveal.jsx';
import SectionHead from '../ui/SectionHead.jsx';
import { Section, Wrap } from '../ui/Layout.jsx';
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js';

// The chain, in the order the energy flows. `hi` marks the stage shown highlighted (the storage, FaraDigm's core).
const STAGES = [
  { id: 'source', step: 'Source', title: 'Grid, sun or engine', text: 'Power arrives as AC, or straight from an alternator.', icon: 'M2 12c1.5-5 3.5-5 5 0s3.5 5 5 0 3.5-5 5 0 3.5 5 5 0' },
  { id: 'convert', step: 'Convert', title: 'Power converters', text: 'AC becomes clean, controlled DC.', icon: 'M4 4h16v16H4zM4 20 20 4M6.5 9c.8-1.6 1.7-1.6 2.5 0s1.7 1.6 2.5 0M13 16h5' },
  { id: 'store', step: 'Store', title: 'Energy storage devices', text: 'Ultracapacitors hold the energy and release it in milliseconds.', icon: 'M10 5v14M14 5v14M3 12h7M14 12h7', hi: true },
  { id: 'deploy', step: 'Deploy', title: 'Storage applications', text: 'Built into complete, field-ready systems.', icon: 'M13 2 4 14h7l-1 8 9-12h-7z' },
  { id: 'load', step: 'Load', title: 'Your application', text: 'Tanks, grids, rail, data centres and EVs.', icon: 'M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5' },
];

// The bus behind the nodes, in a 1000-wide box (node centres at 100, 300 … 900): an AC wave into the
// converter, then one flat line of DC from there to the load.
const AC = `M100 20${' q12.5 -13 25 0 t25 0'.repeat(4)}`;
const DC = 'M300 20H900';

/**
 * The DC chain: source → converter → storage → system → load, with current running along one bus.
 * A spark travels the line and each stage lights up as it passes. The wave is AC until the converter
 * and flat DC after it. Loops pause off screen; with reduced motion it is a still diagram.
 */
export default function DCChain() {
  const live = usePauseOffscreen();
  return (
    <Section ref={live} id="dc-chain" data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_80%_10%,rgba(0,152,222,.22),transparent_70%),radial-gradient(40%_60%_at_5%_90%,rgba(59,56,201,.22),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,auto,32px_32px,32px_32px]" />
      <Wrap>
        <SectionHead eyebrow="The chain of command" title="One line of DC" bold="from source to load.">
          We build every link: the converter that makes clean DC, the storage that holds it and the system that puts it to work.
        </SectionHead>

        <Reveal as="ol" className="dc-chain relative m-0 grid list-none grid-cols-5 p-0 max-md:grid-cols-1 max-md:gap-7">
          {/* Wide screens: the bus runs across the icon row */}
          <li aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-7 -translate-y-1/2 max-md:hidden">
            <svg viewBox="0 0 1000 40" preserveAspectRatio="none" className="block h-10 w-full overflow-visible">
              <path d={AC} fill="none" stroke="rgba(92,196,244,.22)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <path d={DC} fill="none" stroke="rgba(92,196,244,.22)" strokeWidth="4" vectorEffect="non-scaling-stroke" />
              <path d={AC} fill="none" stroke="#5CC4F4" strokeWidth="2" vectorEffect="non-scaling-stroke" className="dc-flow" />
              <path d={DC} fill="none" stroke="#0098DE" strokeWidth="4" vectorEffect="non-scaling-stroke" className="dc-flow" />
            </svg>
            <span className="absolute -top-5 left-[20%] -translate-x-1/2 font-mono text-[10px] font-medium tracking-[.2em] text-[#8482BA]">~ AC</span>
            {[40, 60, 80].map((x) => (
              <span key={x} className="absolute -top-5 -translate-x-1/2 font-mono text-[10px] font-medium tracking-[.2em] text-brand-cyan" style={{ left: `${x}%` }}>= DC</span>
            ))}
            <i className="dc-spark" />
          </li>
          {/* Phones: the bus runs down the icon column */}
          <li aria-hidden="true" className="dc-vbus pointer-events-none absolute top-7 bottom-7 left-7 w-1 -translate-x-1/2 md:hidden">
            <i className="dc-spark dc-vspark" />
          </li>

          {STAGES.map((s, i) => (
            <li key={s.id} className="relative flex flex-col items-center px-3 text-center max-md:flex-row max-md:items-start max-md:gap-5 max-md:px-0 max-md:text-left">
              <span
                className={cn('dc-node relative z-[1] grid size-14 shrink-0 place-items-center border-2 border-brand-cyan', s.hi ? 'dc-node-hi bg-brand-cyan text-white' : 'bg-brand-navy text-[#5CC4F4]')}
                style={{ '--d': `${i}s` }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]">
                  <path d={s.icon} />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="mt-5 mb-1 font-mono text-[11px] font-medium tracking-[.2em] text-brand-cyan uppercase max-md:mt-0">
                  {String(i + 1).padStart(2, '0')} · {s.step}
                </p>
                <h3 className="m-0 text-[1.1rem] leading-[1.25] font-extrabold text-white italic">{s.title}</h3>
                <p className="mt-2 mb-0 text-sm leading-[21px] text-white/70">{s.text}</p>
              </div>
            </li>
          ))}
        </Reveal>

        <Reveal delay={1} className="mt-[clamp(40px,5vw,56px)] flex justify-center">
          <a href="#areas" className="group inline-flex items-center gap-3 font-mono text-xs font-medium tracking-[.16em] text-white uppercase transition-colors hover:text-[#5CC4F4]">
            Explore every link in the range <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-y-0.5">↓</span>
          </a>
        </Reveal>
      </Wrap>
    </Section>
  );
}
