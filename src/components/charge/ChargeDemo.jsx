import { useEffect, useRef, useState } from 'react';
import { heroCallouts } from '../../data/content.js';
import { cn, hasIntersectionObserver } from '../../lib/env.js';
import Reveal from '../ui/Reveal.jsx';
import Rail from '../ui/Rail.jsx';
import { Section, Wrap } from '../ui/Layout.jsx';
import PlugScene from './PlugScene.jsx';

const icons = {
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  pulse: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  medal: <><circle cx="12" cy="9" r="6" /><path d="M8.5 14L7 22l5-3 5 3-1.5-8" /></>,
};

/** "Plug it in, switch it on": the interactive charging scene with the cell's three headline facts under it. */
export default function ChargeDemo() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(true);

  // The charge loop only runs while the scene is on screen
  useEffect(() => {
    if (!hasIntersectionObserver) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <Section ref={ref} id="charge" className={cn('bg-surface-alt', !visible && 'is-paused')}>
      <Wrap className="grid grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] items-center gap-[clamp(32px,5vw,72px)] max-md:grid-cols-1 *:min-w-0">
        <Reveal>
          <h2 className="text-[clamp(1.6rem,3vw,2.2rem)]">Plug it in. Switch it on.</h2>
          <Rail short />
          <p className="mt-6 max-w-[480px] text-lg leading-[1.6] text-muted">
            Drag the plug into the socket and turn the switch on to watch a Faradigm® cell charge. Two terminals, no external balancing, and one of the lowest ESR in the industry, so it is built for pulse power.
          </p>
        </Reveal>

        <Reveal delay={1} className="mx-auto w-full max-w-[600px]">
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
    </Section>
  );
}
