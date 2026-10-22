import useInView from '../hooks/useInView.js';
import { cn } from '../lib/env.js';
import Reveal from './ui/Reveal.jsx';
import { Wrap } from './ui/Layout.jsx';

const half = 'inline-flex transition-transform duration-1000 ease-[cubic-bezier(.2,.7,.2,1)]';
const op = 'font-semibold text-white/55 not-italic transition-opacity delay-500 duration-500';

/** Name origin: FARA(DS) + (PARA)DIGM, the kept letters light up and merge into the FaraDigm® logo. */
export default function Equation() {
  const [ref, seen] = useInView();
  // The letters both words share get a cyan underline; the rest fade back
  const keep = (text) => (
    <span
      className={cn(
        'relative after:absolute after:inset-x-0 after:-bottom-[.1em] after:h-1 after:origin-left after:bg-brand-cyan after:transition-transform after:delay-[600ms] after:duration-700 after:ease-[cubic-bezier(.2,.7,.2,1)]',
        seen ? 'after:scale-x-100' : 'after:scale-x-0',
      )}
    >
      {text}
    </span>
  );
  // Letters that drop out fade back, and a line cuts through them once the words have slid in
  const gone = (text) => (
    <span className="relative text-white/40">
      {text}
      <i
        aria-hidden="true"
        className={cn(
          'absolute inset-x-[-.04em] top-[55%] h-[.08em] min-h-[2px] origin-left -translate-y-1/2 bg-white/70 transition-transform delay-[900ms] duration-500 ease-[cubic-bezier(.2,.7,.2,1)]',
          seen ? 'scale-x-100' : 'scale-x-0',
        )}
      />
    </span>
  );

  return (
    <section id="name" aria-label="Name origin" data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep py-[clamp(56px,7vw,88px)] text-white">
      {/* Dark band: fine cyan grid, cyan and violet glows, a cyan hairline on top */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(45%_70%_at_85%_40%,rgba(0,152,222,.28),transparent_70%),radial-gradient(40%_65%_at_10%_80%,rgba(59,56,201,.25),transparent_70%),linear-gradient(rgba(92,196,244,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.06)_1px,transparent_1px)] bg-[length:auto,auto,32px_32px,32px_32px]" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--color-brand-cyan),transparent)]" />
      <Wrap>
        <div
          ref={ref}
          className="relative flex flex-wrap items-center justify-center gap-[clamp(12px,2.4vw,32px)] font-display text-[clamp(1.6rem,4.6vw,3.6rem)] leading-[1.05] font-extrabold tracking-[-.03em] italic"
        >
          <span className={cn(half, !seen && '-translate-x-10')}>{keep('FARA')}{gone('DS')}</span>
          <span className={cn(op, !seen && 'opacity-0')}>+</span>
          <span className={cn(half, !seen && 'translate-x-10')}>{gone('PARA')}{keep('DIGM')}</span>
          <span className={cn(op, !seen && 'opacity-0')}>=</span>
          {/* The result is the real logo (full colour on white, as the brand asks), wiped in from the left */}
          <span
            className={cn(
              'inline-flex items-center bg-white px-[.4em] py-[.16em] [clip-path:inset(0)] transition-[clip-path] delay-[1100ms] duration-[900ms] ease-[cubic-bezier(.7,0,.2,1)]',
              !seen && '[clip-path:inset(0_100%_0_0)]',
            )}
          >
            <img src="/brand/faradigm-logo-720.webp" alt="FaraDigm®" width="720" height="146" loading="lazy" decoding="async" className="block h-[1.1em] w-auto" />
          </span>
        </div>
        <Reveal delay={1} className="relative mx-auto mt-10 max-w-[760px] text-center">
          <p className="m-0 font-display text-[clamp(1.2rem,2.2vw,1.45rem)] leading-[1.3] font-extrabold text-white italic">Farad measures. Paradigm transforms.</p>
          <p className="mt-3 mb-0 text-base leading-[26px] text-white/70">
            At Faradigm, we measure your exact requirement and handcraft the perfect solution. As DC Specialists, we don’t just deliver a product, we deliver a <strong className="text-white">paradigm change</strong>.
          </p>
        </Reveal>
      </Wrap>
    </section>
  );
}
