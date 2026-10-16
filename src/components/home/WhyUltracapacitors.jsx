import { Link } from 'react-router-dom';
import { applicationTabs } from '../../data/content.js';
// import { slugify } from '../../lib/slug.js'; // used only by the hidden Solutions links
import Reveal from '../ui/Reveal.jsx';
import SectionHead from '../ui/SectionHead.jsx';
import { Section, Wrap } from '../ui/Layout.jsx';

// Line icons: pulse, plug, shield, leaf
const reasons = [
  { n: '01', tag: 'Low ESR', title: 'Built for pulse power', text: 'One of the lowest ESR in the industry, so energy moves in and out fast.', icon: <path d="M3 12h4l3-8 4 16 3-8h4" /> },
  { n: '02', tag: 'Two-terminal · 200V', title: 'Simple to use', text: 'A two-terminal interface up to 200V, with no external balancing or monitoring systems.', icon: <path d="M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0V8zM12 18v3" /> },
  { n: '03', tag: '−30 °C → +50 °C', title: 'Field proven', text: 'Tested by the Indian Army from −30 °C to +50 °C, and trusted by DRDO labs.', icon: <path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5" /> },
  { n: '04', tag: 'Non-hazardous', title: 'Rugged and clean', text: 'Nanotechnology cells in non-hazardous, eco-friendly materials.', icon: <path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7" /> },
];

// How an ultracapacitor compares with a battery. Relative bar lengths and plain-language labels (not
// datasheet figures): the general strengths of the technology, which is what this section argues.
const compare = [
  { label: 'Charge / discharge speed', uc: [96, 'Seconds'], bat: [14, 'Hours'] },
  { label: 'Cycle life', uc: [92, 'Hundreds of thousands'], bat: [18, 'Thousands'] },
  { label: 'Power delivery (bursts)', uc: [94, 'Very high'], bat: [30, 'Limited'] },
  { label: 'Cold-weather performance', uc: [85, 'Strong'], bat: [35, 'Drops sharply'] },
];

function Bar({ value, text, strong, delay }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 flex-1 bg-white/8">
        <div
          // Grows to its length once the panel is revealed
          className={`h-full w-0 transition-[width] duration-[1300ms] ease-[cubic-bezier(.16,1,.3,1)] group-data-[in]/reveal:w-[var(--bw)] ${strong ? 'bg-[linear-gradient(90deg,#0098DE,#5CC4F4)] shadow-[0_0_10px_rgba(0,152,222,.8)]' : 'bg-white/30'}`}
          style={{ '--bw': `${value}%`, transitionDelay: `${delay}s` }}
        />
      </div>
      <span className={`w-[150px] shrink-0 font-mono text-[11px] tracking-[.06em] max-sm:w-[110px] ${strong ? 'text-white' : 'text-white/55'}`}>{text}</span>
    </div>
  );
}

/** Dark comparison panel: ultracapacitor (cyan) against a battery (grey), metric by metric. */
function ComparePanel() {
  return (
    <Reveal delay={2} className="h-full">
      <div data-theme="dark" className="relative isolate flex h-full flex-col overflow-hidden bg-brand-navy-deep p-7 text-white shadow-[0_40px_80px_-40px_rgba(3,2,47,.6)] max-sm:p-5">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_90%_0%,rgba(0,152,222,.32),transparent_70%),linear-gradient(rgba(92,196,244,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.06)_1px,transparent_1px)] bg-[length:auto,24px_24px,24px_24px]" />
        <div className="flex items-center justify-between border-b border-white/10 pb-4 font-mono text-[10px] font-medium tracking-[.2em] text-white/60 uppercase">
          <span>Ultracapacitor vs battery</span>
          <span className="flex gap-4">
            <span className="flex items-center gap-1.5"><i className="size-2 bg-brand-cyan shadow-[0_0_6px_#0098DE]" />UC</span>
            <span className="flex items-center gap-1.5"><i className="size-2 bg-white/30" />Battery</span>
          </span>
        </div>
        <dl className="m-0 grid flex-1 content-around gap-6 pt-6">
          {compare.map((c, i) => (
            <div key={c.label}>
              <dt className="mb-2.5 text-[15px] font-semibold text-white">{c.label}</dt>
              <dd className="m-0 grid gap-2">
                <Bar value={c.uc[0]} text={c.uc[1]} strong delay={0.2 + i * 0.12} />
                <Bar value={c.bat[0]} text={c.bat[1]} delay={0.3 + i * 0.12} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 mb-0 border-t border-white/10 pt-4 text-sm text-white/65">
          Best of both: pair them, and the battery supplies the energy while the ultracapacitor handles the bursts.
        </p>
      </div>
    </Reveal>
  );
}

export default function WhyUltracapacitors() {
  const apps = applicationTabs[0].items.slice(0, 8);
  return (
    <Section id="why" className="isolate overflow-hidden bg-surface-alt">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(6,4,72,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,4,72,.05)_1px,transparent_1px)] bg-[length:32px_32px] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,#000_30%,transparent_90%)]" />
      <Wrap>
        <SectionHead index="02" eyebrow="Why Faradigm®" title="Power that keeps up" bold="with your application.">
          Where a job needs a burst of power, a long life or a hard environment, an ultracapacitor does what a battery alone cannot.
        </SectionHead>

        <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] gap-6 max-lg:grid-cols-1 *:min-w-0">
          <div className="grid grid-cols-2 gap-5 max-sm:grid-cols-1 *:min-w-0">
            {reasons.map((r, i) => (
              <Reveal key={r.n} delay={i} className="h-full">
                <div className="group relative flex h-full flex-col overflow-hidden border bg-white/85 p-6 backdrop-blur-sm transition-[translate,border-color] duration-500 ease-[cubic-bezier(.16,1,.3,1)] before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:origin-left before:scale-x-0 before:bg-[linear-gradient(90deg,#0098DE,#3B38C9)] before:transition-transform before:duration-500 hover:-translate-y-1 hover:border-brand-cyan/50 hover:before:scale-x-100">
                  <div className="flex items-start justify-between">
                    <span className="grid size-12 place-items-center bg-cyan-100 text-brand-cyan transition-colors duration-300 group-hover:bg-brand-cyan group-hover:text-white">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className="size-6">{r.icon}</svg>
                    </span>
                    <span className="font-mono text-xs font-medium tracking-[.16em] text-muted transition-colors group-hover:text-brand-cyan">[{r.n}]</span>
                  </div>
                  <h3 className="mt-6 mb-2 text-[1.2rem]">{r.title}</h3>
                  <p className="mt-0 mb-6 text-[15px] text-muted">{r.text}</p>
                  <span className="mt-auto flex items-center gap-2 border-t pt-4 font-mono text-[11px] font-medium tracking-[.14em] text-heading uppercase"><i className="size-1.5 bg-brand-cyan" />{r.tag}</span>
                </div>
              </Reveal>
            ))}
          </div>
          <ComparePanel />
        </div>

        <Reveal className="mt-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h3 className="m-0 text-[1.4rem]">Where they are used</h3>
            {/* was /solutions/proven (hidden): the Portfolio shows these applications at work */}
            <Link to="/work" className="group inline-block py-2 font-mono text-xs font-medium tracking-[.16em] text-link uppercase">
              See the portfolio <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span>
            </Link>
          </div>
          <ul className="grid grid-cols-4 gap-3 max-lg:grid-cols-2 max-xs:grid-cols-1">
            {apps.map((a, i) => (
              <li key={a}>
                <Link
                  /* was: to={`/solutions/proven#${slugify(a)}`} (Solutions page is hidden) */
                  to="/work"
                  className="group relative flex h-full items-center gap-3 overflow-hidden border bg-surface-raised px-4 py-3.5 text-[15px] font-medium text-ink transition-colors duration-300 before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-brand-cyan before:transition-[width] before:duration-500 before:ease-[cubic-bezier(.16,1,.3,1)] hover:text-white hover:before:w-full"
                >
                  <span className="relative font-mono text-[11px] text-brand-cyan transition-colors group-hover:text-white/80">{String(i + 1).padStart(2, '0')}</span>
                  <span className="relative min-w-0 flex-1">{a}</span>
                  <span aria-hidden="true" className="relative -translate-x-2 opacity-0 transition-[opacity,translate] duration-300 group-hover:translate-x-0 group-hover:opacity-100">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </Wrap>
    </Section>
  );
}
