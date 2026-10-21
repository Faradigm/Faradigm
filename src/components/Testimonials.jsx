import { testimonials } from '../data/content.js';
import useSpotlight from '../hooks/useSpotlight.js';
import Reveal from './ui/Reveal.jsx';
import Glow from './ui/Glow.jsx';
import SectionHead from './ui/SectionHead.jsx';
import { Section, Wrap } from './ui/Layout.jsx';

export default function Testimonials({ headless = false, index = '05' }) {
  const spot = useSpotlight();
  return (
    <Section id="testimonials" className="py-[clamp(56px,7vw,88px)]">
      <Wrap>
        {!headless && <SectionHead index={index} eyebrow="Testimonials" title="Trusted where it" bold="matters most." />}
        <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1 *:min-w-0">
          {testimonials.map((t) => (
            // Flex column so the caption sits on the same line in both cards, whatever the quote length
            <Reveal
              as="figure"
              key={t.initials}
              delay={t.delay}
              className="group isolate relative m-0 flex flex-col overflow-hidden border bg-surface px-8 pt-7 pb-6 hover:border-brand-cyan max-sm:px-6"
              {...spot}
            >
              <Glow />
              <span aria-hidden="true" className="block h-8 font-[Georgia,serif] text-[64px] leading-[.75] text-brand-cyan opacity-40 transition-opacity duration-300 group-hover:opacity-70">“</span>
              <blockquote className="m-0 mb-6 flex-1 font-display text-[clamp(1.05rem,1.5vw,1.2rem)] leading-[1.5] font-semibold tracking-[-.01em] text-heading">
                {t.quote}
              </blockquote>
              <figcaption className="flex items-center gap-3 border-t pt-4">
                <div className="grid size-10 shrink-0 place-items-center rounded-pill bg-surface-highlight font-mono text-xs font-medium text-heading">{t.initials}</div>
                <div>
                  <b className="block font-sans text-sm font-semibold text-ink">{t.name}</b>
                  <span className="text-[13px] text-muted">{t.role}</span>
                </div>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}
