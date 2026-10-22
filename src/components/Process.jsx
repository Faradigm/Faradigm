import { useEffect, useRef, useState } from 'react';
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
        s.style.setProperty('--fill', `${Math.round(Math.min(1, Math.max(0, (p * count - i) * 2)) * 100)}%`);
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
        <p className="m-0 mb-2 font-mono text-xs tracking-[.16em] text-[#5CC4F4] uppercase">
          Step {s.n} · <span className="fupl-pct">{done ? 'Charged' : 'Charging'}</span>
        </p>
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

        {/* The charging line (index.css, .fupl-line): as the page scrolls, a current runs down the centre and
            each step charges in turn. Its giant letter fills with cyan from the bottom, its node lights and pops,
            and its card (which swung in from its side) takes a cyan edge. The four letters spell F U P L. */}
        <ol ref={line} className="fupl-line relative m-0 grid list-none gap-[clamp(28px,4vw,56px)] p-0">
          {processSteps.map((s, i) => <Step key={s.n} step={s} i={i} done={charged > i} />)}
        </ol>

        {/* What F U P L stands for: each initial lights up once its step is charged */}
        <Reveal className="mt-14 border-t border-white/15 pt-8 max-sm:mt-10">
          <p className="m-0 mb-3 font-mono text-xs tracking-[.16em] text-[#5CC4F4] uppercase">FUPL stands for</p>
          <p className="m-0 font-display text-[clamp(1.4rem,2.6vw,2rem)] leading-[1.25] font-extrabold text-white italic">
            {FULL_NAME.map((word, i) => (
              <span key={word} className="whitespace-nowrap">
                {i > 0 && ' '}
                <span className={cn('fupl-initial', charged > i && 'is-hit')}>{word[0]}</span>{word.slice(1)}
              </span>
            ))}
          </p>
        </Reveal>
      </Wrap>
    </Section>
  );
}
