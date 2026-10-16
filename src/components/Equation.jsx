import useInView from '../hooks/useInView.js';
import { cn } from '../lib/env.js';
import Reveal from './ui/Reveal.jsx';
import { Wrap } from './ui/Layout.jsx';

const half = 'inline-flex transition-transform duration-1000 ease-[cubic-bezier(.2,.7,.2,1)]';
const op = 'font-semibold text-white/55 not-italic transition-opacity delay-500 duration-500';

/** Name origin: the shared letters light up and merge into FARADIGM®. */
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
          <span
            className={cn(
              'bg-white px-[.36em] py-[.12em] text-brand-navy [clip-path:inset(0)] transition-[clip-path] delay-[1100ms] duration-[900ms] ease-[cubic-bezier(.7,0,.2,1)]',
              !seen && '[clip-path:inset(0_100%_0_0)]',
            )}
          >
            FARADIGM®
          </span>
        </div>
        <Reveal as="p" delay={1} className="relative mx-auto mt-8 mb-0 max-w-[760px] text-center text-base leading-[26px] text-white/70">
          Capacitance is measured in Farads. Thanks to nanotechnology, ultracapacitors reach hundreds and thousands of Farads. That is a <strong className="text-white">paradigm shift</strong> in energy storage, and it is how the name Faradigm® was coined.
        </Reveal>
      </Wrap>
    </section>
  );
}
