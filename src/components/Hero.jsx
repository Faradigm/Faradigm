import { useEffect, useRef, useState } from 'react';
import heroBg from '../assets/hero-bg.webp';
import heroBgSmall from '../assets/hero-bg-sm.webp';
import { heroCallouts, heroChecks } from '../data/content.js';
import { cn, finePointer, hasIntersectionObserver, prefersReducedMotion } from '../lib/env.js';
import Reveal from './ui/Reveal.jsx';
import Rail from './ui/Rail.jsx';
import Button from './ui/Button.jsx';
import { Wrap } from './ui/Layout.jsx';
import PlugScene from './hero/PlugScene.jsx';

const icons = {
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  pulse: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  medal: <><circle cx="12" cy="9" r="6" /><path d="M8.5 14L7 22l5-3 5 3-1.5-8" /></>,
};

/** One headline word, rising into view from behind a mask once the headline is revealed (`i` staggers it).
    The mask is padded so italic overhangs and descenders are never clipped. */
function Word({ i, children }) {
  return (
    <span className="-mr-[.1em] -mb-[.16em] inline-block overflow-hidden pr-[.1em] pb-[.16em] align-bottom">
      <span
        className="inline-block translate-y-[110%] transition-transform duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)] group-data-[in]/reveal:translate-y-0"
        style={{ transitionDelay: `${120 + i * 85}ms` }}
      >
        {children}
      </span>
    </span>
  );
}

// "Ushering a" and "in": small mono labels between the display phrases
const connector = 'font-mono text-[.34em] font-medium tracking-[.2em] text-muted uppercase not-italic';

// "energy storage.": outlined lettering that fills with ink from left to right after the words land
const charged =
  'bg-[linear-gradient(90deg,var(--ink-heading)_50%,transparent_50%)] bg-[length:200%_100%] bg-[position:100%_0] bg-clip-text pr-[.06em] text-transparent [-webkit-text-stroke:1.5px_var(--ink-heading)] transition-[background-position] duration-[1300ms] ease-[cubic-bezier(.6,0,.2,1)] group-data-[in]/reveal:bg-[position:0_0]';

/** A sci-fi grid floor in perspective, streaming toward the viewer and fading into the horizon. */
function GridFloor() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[46%] overflow-hidden [perspective:520px] [mask-image:linear-gradient(to_top,#000_10%,transparent_85%)]">
      <div className="absolute inset-x-[-50%] bottom-0 h-[220%] origin-bottom animate-grid-move [transform:rotateX(64deg)] will-change-transform bg-[linear-gradient(rgba(0,147,221,.28)_1px,transparent_1px),linear-gradient(90deg,rgba(0,147,221,.28)_1px,transparent_1px)] bg-[length:56px_56px] opacity-70" />
    </div>
  );
}

export default function Hero() {
  const heroRef = useRef(null);
  const fieldRef = useRef(null);
  const [visible, setVisible] = useState(true);

  // Pause all hero motion (and the charge loop) while the hero is off screen
  useEffect(() => {
    if (!hasIntersectionObserver) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(heroRef.current);
    return () => io.disconnect();
  }, []);

  // The field grid follows the pointer
  useEffect(() => {
    if (!finePointer || prefersReducedMotion) return undefined;
    const hero = heroRef.current;
    let queued = 0;
    const onMove = (e) => {
      if (queued) return;
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      queued = requestAnimationFrame(() => {
        fieldRef.current?.style.setProperty('--fx', `${x}px`);
        fieldRef.current?.style.setProperty('--fy', `${y}px`);
        queued = 0;
      });
    };
    hero.addEventListener('pointermove', onMove);
    return () => {
      hero.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(queued);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      id="home"
      className={cn(
        'relative isolate flex min-h-svh items-center overflow-hidden bg-surface pt-[120px] pb-20 text-ink max-sm:pt-[108px] short-landscape:min-h-0 short-landscape:pt-[100px] short-landscape:pb-14',
        !visible && 'is-paused',
      )}
    >
      {/* Background photo (a battery energy storage site); phones get a smaller copy. It sits behind a white veil so everything on it stays readable:
          strongest behind the headline on the left, lighter on the right, and blending into the next section below */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-cover bg-center bg-(image:--hero-bg) max-sm:bg-(image:--hero-bg-sm)"
        style={{ '--hero-bg': `url(${heroBg})`, '--hero-bg-sm': `url(${heroBgSmall})` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(255,255,255,.88)_0%,rgba(255,255,255,.81)_45%,rgba(255,255,255,.63)_100%),linear-gradient(0deg,var(--surface-alt)_0%,transparent_22%)] max-md:bg-[linear-gradient(180deg,rgba(255,255,255,.87),rgba(255,255,255,.8)_60%,var(--surface-alt))]"
      />
      <GridFloor />
      <div ref={fieldRef} aria-hidden="true" className="efield" />

      <Wrap className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] items-center gap-14 max-lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] max-lg:gap-8 max-md:grid-cols-1 max-md:gap-12 *:min-w-0">
        <div>
          {/* One line on every phone: the text shrinks with the screen (down to 9.5px at 320px) instead of wrapping */}
          <Reveal className="mb-6 inline-flex max-w-full items-center gap-2 rounded-pill border bg-transparent py-1.5 pr-3.5 pl-1.5 font-mono text-xs tracking-[.06em] whitespace-nowrap text-muted max-sm:gap-1.5 max-sm:pr-3 max-sm:text-[clamp(9.5px,2.95vw,12px)] max-sm:tracking-normal">
            <b className="shrink-0 rounded-pill bg-action px-2.5 py-1 font-mono text-[11px] font-medium tracking-[.12em] text-surface uppercase max-sm:px-2 max-sm:text-[clamp(9px,2.7vw,11px)] max-sm:tracking-[.08em]">JS55555</b>
            MIL grade qualified ultracapacitors
          </Reveal>
          {/* Display lockup: the connecting words are small mono labels, the two key phrases carry the size.
              Each word rises from behind a mask in turn; "paradigm change" is the largest line, in Charge Red;
              "energy storage." is drawn in outline and then fills with ink, word by word, like a cell charging. */}
          <Reveal as="h1" delay={1} className="mb-6 text-[clamp(2.4rem,4.6vw,3.6rem)] leading-[1.02] max-xs:text-[2.3rem]">
            <span className={cn(connector, 'mb-[.35em] block')}>
              <span aria-hidden="true" className="mr-[.5em] text-[1.5em] leading-[0] text-brand-cyan">✳</span>
              <Word i={0}>Ushering</Word> <Word i={1}>a</Word>
            </span>
            <span className="block text-[1.2em] tracking-[-.035em] text-accent">
              <Word i={2}>paradigm</Word> <Word i={3}>change</Word>
            </span>
            <span className="block text-[1.06em]">
              <span className={cn(connector, 'mr-[.5em] align-[.55em]')}><Word i={4}>in</Word></span>
              <Word i={5}><span className={charged} style={{ transitionDelay: '1000ms' }}>energy</span></Word>{' '}
              <Word i={6}><span className={charged} style={{ transitionDelay: '1450ms' }}>storage.</span></Word>
            </span>
          </Reveal>
          <Rail short />
          <Reveal as="p" delay={2} className="mb-10 max-w-[560px] text-xl leading-[30px] text-muted">
            <span className="mb-2 block font-display text-[1.4rem] leading-[1.35] font-semibold text-balance text-ink max-sm:text-[1.2rem]">
              Best-in-class energy storage technologies, made in India.
            </span>
            Trusted by the <b className="font-semibold text-heading">Indian Army</b> and <b className="font-semibold text-heading">DRDO labs</b> for pulse power, engine starting and backup power.
          </Reveal>
          <Reveal delay={3} className="flex flex-wrap gap-4">
            <Button to="/about" arrow lean className="max-sm:flex-auto">About us</Button>
            <Button to="/contact" variant="secondary" lean className="max-sm:flex-auto">Contact us</Button>
          </Reveal>
          <Reveal as="ul" delay={3} className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t pt-6 max-sm:mt-[30px] max-sm:gap-x-[18px] max-sm:gap-y-2.5 max-sm:pt-[22px]">
            {heroChecks.map((c) => (
              <li key={c} className="inline-flex items-center gap-2.5 text-sm leading-5 text-muted max-sm:text-[13.5px]">
                <span className="grid size-5 shrink-0 place-items-center bg-surface-highlight text-xs font-semibold text-heading">✓</span>
                {c}
              </li>
            ))}
          </Reveal>
        </div>

        <Reveal delay={2} className="relative mx-auto w-full max-w-[600px]">
          <PlugScene running={visible} />
          <div className="mt-2 grid grid-cols-3 gap-2.5 max-sm:grid-cols-2 max-xs:grid-cols-1">
            {heroCallouts.map((c, i) => (
              <div
                key={c.id}
                className={cn(
                  'flex min-w-0 items-center gap-3 rounded-control border bg-surface-raised p-3',
                  i === 2 && 'max-sm:col-span-full max-xs:col-auto',
                )}
              >
                <span className="grid size-[34px] shrink-0 place-items-center bg-surface-highlight text-brand-cyan max-lg:size-[30px]">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className="size-5 max-lg:size-[17px]">
                    {icons[c.icon]}
                  </svg>
                </span>
                <div>
                  <strong className="block font-display text-[15px] leading-[1.2] font-semibold text-ink max-lg:text-sm">{c.title}</strong>
                  <span className="block font-mono text-[11px] leading-[1.35] text-muted">{c.text}</span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </Wrap>
      <a
        href="#stats"
        aria-label="Scroll down"
        className="absolute bottom-[26px] left-1/2 h-[42px] w-[26px] -translate-x-1/2 rounded-pill border border-line-control after:absolute after:top-2 after:left-1/2 after:-ml-0.5 after:h-2 after:w-1 after:animate-wheel after:rounded-pill after:bg-brand-cyan max-sm:hidden short-landscape:hidden"
      />
    </section>
  );
}
