import { Fragment, useEffect, useRef, useState } from 'react';
import { processSteps } from '../data/content.js';
import useInView from '../hooks/useInView.js';
import { cn, prefersReducedMotion } from '../lib/env.js';
import Reveal from './ui/Reveal.jsx';
import SectionHead from './ui/SectionHead.jsx';
import { Section, Wrap } from './ui/Layout.jsx';

// The company name the four steps spell: F U P L
const FULL_NAME = ['Faradigm', 'Ultracapacitors', 'Private', 'Limited'];

/**
 * How far the page has "charged" the steps: 0 when the timeline's top reaches 70% down the screen, 1 when its
 * bottom passes the same line. Written straight onto the timeline as --p (no re-render per frame); only the
 * number of fully charged steps is kept in state. With reduced motion everything starts charged.
 */
function useCharge(count) {
  const ref = useRef(null);
  const [charged, setCharged] = useState(prefersReducedMotion ? count : 0);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const line = window.innerHeight * 0.7;
      const p = Math.min(1, Math.max(0, (line - r.top) / r.height));
      el.style.setProperty('--p', p.toFixed(4));
      // Each step owns an equal share of the line, its node in the middle: its letter fills over the first half,
      // so the step is fully charged just as the current reaches its node
      el.querySelectorAll('[data-step]').forEach((s, i) => {
        const pct = Math.round(Math.min(1, Math.max(0, (p * count - i) * 2)) * 100);
        s.style.setProperty('--fill', `${pct}%`);
        const label = s.querySelector('[data-pct]'); // the card's live reading while it charges
        if (label) label.textContent = `${pct}%`;
      });
      setCharged(Math.min(count, Math.floor(p * count + 0.5)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [count]);
  return [ref, charged];
}

/** One step: a giant outlined letter that fills with cyan as the current reaches it, and its card opposite. */
function Step({ step: s, i, done }) {
  const [ref, seen] = useInView({ threshold: 0.3 });
  const right = i % 2 === 1; // the letter sits on the right for 02 and 04
  return (
    <li
      ref={ref}
      data-step
      data-in={seen || undefined}
      data-done={done || undefined}
      className={cn('fupl-step relative grid grid-cols-[1fr_96px_1fr] items-center max-md:grid-cols-[48px_1fr] max-md:items-start', right && 'is-right')}
    >
      <span aria-hidden="true" className="fupl-letter">{s.title[0]}</span>
      {/* The node on the line: the step number, filled once the step is charged */}
      <span aria-hidden="true" className="fupl-node">{s.n}</span>
      <div className="fupl-card">
        {/* Step number and a live reading ("Charging 37%", then "Charged"), with a small battery that fills
            from the same charge as the letter (--fill, set by useCharge) */}
        <div className="m-0 mb-2 flex items-center justify-between gap-3 font-mono text-xs tracking-[.16em] text-[#5CC4F4] uppercase">
          <span>Step {s.n} · <span className="fupl-pct">{done ? 'Charged' : <>Charging <span data-pct className="tabular-nums">0%</span></>}</span></span>
          <span aria-hidden="true" className="fupl-batt"><i /></span>
        </div>
        <h3 className="mt-0 mb-2.5 text-[clamp(1.4rem,2.2vw,1.8rem)] font-extrabold italic">
          <span className="text-[#5CC4F4]">{s.title[0]}</span>{s.title.slice(1)}
        </h3>
        <p className="m-0 text-[15px] leading-[1.65] text-muted">{s.text}</p>
      </div>
    </li>
  );
}

export default function Process({ headless = false, index }) {
  const [line, charged] = useCharge(processSteps.length);

  return (
    <Section
      id="process"
      data-theme="dark"
      className="overflow-hidden bg-surface text-ink before:pointer-events-none before:absolute before:inset-0 before:bg-[linear-gradient(rgba(255,255,255,.055)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.055)_1px,transparent_1px)] before:[background-size:44px_44px] before:[mask-image:linear-gradient(200deg,#000,transparent_62%)]"
    >
      <Wrap className="relative">
        {headless ? <h2 className="sr-only">How we work</h2> : <SectionHead index={index} title="How We Work:" bold="Precision at Every Farad" />}

        {/* The charging line (index.css, .fupl-line), drawn as a DC charger: as the page scrolls, current flows
            down the centre cable behind a charging head, and each step charges in turn. Its giant letter fills
            with cyan from the bottom, the ring round its node fills like a gauge and pops, its card's battery and
            reading count up, and the card (which swung in from its side) takes a cyan edge. The letters spell F U P L. */}
        <ol ref={line} className="fupl-line relative m-0 grid list-none gap-[clamp(28px,4vw,56px)] p-0">
          {/* The charging head: a bolt in a ring riding the front of the current, with sparks flickering beside it */}
          <span aria-hidden="true" className="fupl-head">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>
            <i className="fupl-spark" /><i className="fupl-spark is-right" />
          </span>
          {processSteps.map((s, i) => <Step key={s.n} step={s} i={i} done={charged > i} />)}
        </ol>

        {/* The full name the letters spell, centred under the line: each initial lights up once its step is charged */}
        <Reveal className="mt-14 border-t border-white/15 pt-8 text-center max-sm:mt-10">
          <p className="m-0 font-display text-[clamp(1.4rem,2.6vw,2rem)] leading-[1.25] font-extrabold text-white italic">
            {/* Each word stays whole; the space sits between the words so the line can wrap on phones */}
            {FULL_NAME.map((word, i) => (
              <Fragment key={word}>
                {i > 0 && ' '}
                <span className="whitespace-nowrap"><span className={cn('fupl-initial', charged > i && 'is-hit')}>{word[0]}</span>{word.slice(1)}</span>
              </Fragment>
            ))}
          </p>
        </Reveal>
      </Wrap>
    </Section>
  );
}
