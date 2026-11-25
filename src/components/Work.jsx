import { Link } from 'react-router-dom';
import { cases } from '../data/cases.js';
import { cn } from '../lib/env.js';
import Reveal from './ui/Reveal.jsx';
import SectionHead from './ui/SectionHead.jsx';
import { Section, Wrap } from './ui/Layout.jsx';
import usePauseOffscreen from '../hooks/usePauseOffscreen.js';

// Cyan corner brackets for the image frame
const brackets =
  'after:pointer-events-none after:absolute after:inset-3 after:z-[2] after:[background:linear-gradient(#0098DE,#0098DE)_left_top/20px_2px_no-repeat,linear-gradient(#0098DE,#0098DE)_left_top/2px_20px_no-repeat,linear-gradient(#0098DE,#0098DE)_right_top/20px_2px_no-repeat,linear-gradient(#0098DE,#0098DE)_right_top/2px_20px_no-repeat,linear-gradient(#0098DE,#0098DE)_left_bottom/20px_2px_no-repeat,linear-gradient(#0098DE,#0098DE)_left_bottom/2px_20px_no-repeat,linear-gradient(#0098DE,#0098DE)_right_bottom/20px_2px_no-repeat,linear-gradient(#0098DE,#0098DE)_right_bottom/2px_20px_no-repeat]';

/** Field-tested range: −30 °C to +50 °C on a cold-to-hot bar, 0 °C marked, with a marker sweeping across it. */
function TempRange() {
  return (
    <div className="mt-6 border bg-surface-raised px-5 py-4">
      <div className="flex justify-between font-mono text-[10px] font-medium tracking-[.16em] text-muted uppercase">
        <span>Field tested</span><span>Himalayas → Rajasthan</span>
      </div>
      <div aria-hidden="true" className="relative mt-4 h-1.5 bg-[linear-gradient(90deg,#5CC4F4,#0098DE_30%,#DADAE8_45%,#F5A635_70%,#D41A1F)]">
        <span className="absolute top-1/2 left-[37.5%] h-4 w-0.5 -translate-y-1/2 bg-brand-navy" />
        <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 animate-sweep border-2 border-white bg-brand-navy" />
      </div>
      <div className="relative mt-3 flex justify-between font-mono text-sm font-medium text-heading">
        <span>−30 °C<small className="block font-sans text-xs font-normal text-muted">Northern Command</small></span>
        <span aria-hidden="true" className="absolute left-[37.5%] -translate-x-1/2 text-xs text-muted">0 °C</span>
        <span className="text-right">+50 °C<small className="block font-sans text-xs font-normal text-muted">Southern Command</small></span>
      </div>
    </div>
  );
}

/**
 * One case study: image beside the story. `flip` puts the image on the right on wide screens. `priority`: the card is
 * the top of its page (the case study's own page), so its photo loads straight away instead of lazily.
 */
export function CaseCard({ c, n, flip = false, link = false, priority = false }) {
  return (
    <Reveal
      as="article"
      className={cn(
        'group mb-8 grid grid-cols-2 overflow-hidden border bg-surface transition-colors duration-300 hover:border-brand-cyan max-md:grid-cols-1',
        flip && 'md:*:first:order-2',
      )}
    >
      <div data-theme={c.contain ? undefined : 'dark'} className={cn('relative min-h-[420px] overflow-hidden bg-surface-panel max-md:min-h-[300px] max-sm:min-h-[240px]', brackets, c.contain && 'bg-[linear-gradient(145deg,#EEF1F7,#DCE2EE)]')}>
        {c.contain && <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(6,4,72,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(6,4,72,.06)_1px,transparent_1px)] bg-[length:24px_24px]" />}
        <img
          src={c.image}
          alt={c.alt}
          width={c.width}
          height={c.height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          className={cn(
            'absolute inset-0 size-full transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105',
            c.contain ? 'object-contain p-12 mix-blend-multiply' : 'object-cover',
          )}
        />
        {!c.contain && <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,2,47,.15),transparent_40%,rgba(3,2,47,.55))]" />}
        {/* A scan line passes over the photo on hover */}
        <span aria-hidden="true" className="absolute inset-x-0 top-0 z-[1] h-1/3 -translate-y-full bg-[linear-gradient(180deg,transparent,rgba(0,152,222,.12)_80%,rgba(0,152,222,.4))] opacity-0 group-hover:animate-scan group-hover:opacity-100" />
        <div className="absolute top-6 right-6 left-6 z-[3] flex items-center justify-between">
          <span className="rounded-pill bg-brand-navy px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-[.14em] text-white uppercase">{c.tag}</span>
          {n && <span className={cn('font-mono text-[11px] font-medium tracking-[.2em]', c.contain ? 'text-heading' : 'text-white')}>CASE {n}</span>}
        </div>
      </div>

      <div className="flex flex-col justify-center p-[clamp(28px,4.4vw,56px)]">
        <h3 className="mb-2 text-[clamp(1.5rem,2.6vw,2rem)]">{c.title}</h3>
        <p className="mb-6 text-muted">{c.sub}</p>

        {c.stat && (
          <div className="mb-6 flex items-end gap-4 border-y py-5">
            <strong className="font-mono text-[clamp(2rem,4vw,2.8rem)] leading-none font-medium text-heading">{c.stat.value}</strong>
            <span className="pb-1 font-mono text-[11px] leading-[1.5] tracking-[.12em] text-muted uppercase">{c.stat.label}</span>
          </div>
        )}

        <ol className="m-0 grid list-none gap-0 p-0">
          {c.points.map((p, i) => (
            <li key={p} className="flex gap-4 border-b py-3 text-[15px] leading-normal last:border-b-0">
              <span className="mt-0.5 font-mono text-[11px] font-medium text-brand-cyan">{String(i + 1).padStart(2, '0')}</span>
              {p}
            </li>
          ))}
        </ol>

        {c.partners && (
          <div className="mt-5">
            <span className="font-mono text-[10px] font-medium tracking-[.18em] text-muted uppercase">Built with</span>
            <ul className="mt-2 flex flex-wrap gap-2">
              {c.partners.map((p) => <li key={p} className="border bg-surface-alt px-3 py-1.5 font-mono text-xs text-heading">{p}</li>)}
            </ul>
          </div>
        )}

        {c.range && <TempRange />}

        {link && (
          <Link to={`/work/${c.slug}`} className="group/link mt-7 inline-flex items-center gap-3 self-start border border-brand-navy px-5 py-3 font-mono text-xs font-medium tracking-[.16em] text-heading uppercase transition-colors duration-300 hover:bg-brand-navy hover:text-white">
            Read the case study <span aria-hidden="true" className="transition-transform duration-300 group-hover/link:translate-x-1">→</span>
          </Link>
        )}
      </div>
    </Reveal>
  );
}

export default function Work({ headless = false, index }) {
  const live = usePauseOffscreen(); // looping animations stop while off screen
  return (
    <Section ref={live} id="work" className="isolate overflow-hidden bg-surface">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(6,4,72,.04)_1px,transparent_1px),linear-gradient(90deg,rgba(6,4,72,.04)_1px,transparent_1px)] bg-[length:32px_32px] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_30%,#000_25%,transparent_85%)]" />
      <Wrap>
        {/* On its own page the page hero is the heading; a hidden h2 keeps the outline h1 → h2 → h3 */}
        {headless ? <h2 className="sr-only">Case studies</h2> : (
          <SectionHead index={index} eyebrow="Portfolio" title="Application" bold="engineering.">
            Proven in the harshest conditions and in everyday infrastructure.
          </SectionHead>
        )}
        {cases.map((c, i) => (
          // The "Read the case study" button shows on the /work page only, not in the home page section
          <CaseCard key={c.slug} c={c} n={String(i + 1).padStart(2, '0')} flip={i % 2 === 0} link={headless} />
        ))}
      </Wrap>
    </Section>
  );
}
