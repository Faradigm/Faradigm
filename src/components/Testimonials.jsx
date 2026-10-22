import { testimonials } from '../data/content.js';
import useInView from '../hooks/useInView.js';
import { finePointer, prefersReducedMotion } from '../lib/env.js';
import Glow from './ui/Glow.jsx';
import SectionHead from './ui/SectionHead.jsx';
import { Section, Wrap } from './ui/Layout.jsx';

// Hover tilt: the card leans towards the pointer and the spotlight follows it. --px and --py run from -1 to 1
// across the card; index.css turns them into the tilt (.tm-card) and the quote mark's drift (.tm-mark).
const tilt = !finePointer || prefersReducedMotion ? {} : {
  onPointerMove(e) {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
    el.style.setProperty('--px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty('--py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  },
  onPointerLeave(e) {
    e.currentTarget.style.setProperty('--px', '0');
    e.currentTarget.style.setProperty('--py', '0');
  },
};

/**
 * One quote, "charged up" as it scrolls in (index.css, .tm-card): the card swings in from its side, a cyan
 * scan line crosses it, the organisation's logo stamps down with a ring, then the quote lights up word by word.
 * On hover it tilts towards the pointer in 3D, a current runs round the border and the logo lifts off the card.
 */
function Quote({ t, side }) {
  const [ref, seen] = useInView({ threshold: 0.35 });
  return (
    <div className="tm-stage" ref={ref}>
      <figure
        data-in={seen || undefined}
        data-side={side}
        style={{ '--d': `${t.delay * 180}ms` }}
        className="tm-card charge-card group isolate relative m-0 flex h-full flex-col overflow-hidden border bg-surface px-8 pt-7 pb-6 max-sm:px-6"
        {...tilt}
      >
        <Glow />
        <span aria-hidden="true" className="tm-scan" />
        <span aria-hidden="true" className="tm-mark block h-8 font-[Georgia,serif] text-[64px] leading-[.75] text-brand-cyan">“</span>
        <blockquote className="m-0 mb-6 flex-1 font-display text-[clamp(1.05rem,1.5vw,1.2rem)] leading-[1.5] font-semibold tracking-[-.01em] text-heading">
          {t.quote.split(' ').map((w, i) => (
            <span key={i} className="tm-word" style={{ '--i': i }}>{i > 0 && ' '}{w}</span>
          ))}
        </blockquote>
        <figcaption className="flex items-center gap-4 border-t pt-4">
          <span className="tm-logo grid size-16 shrink-0 place-items-center rounded-pill border bg-white p-2 max-sm:size-14">
            <img src={`/trusted/${t.logo}.webp`} alt={t.org} width={t.w} height={t.h} loading="lazy" decoding="async" className="size-full object-contain" />
          </span>
          <div>
            <b className="block font-sans text-sm font-semibold text-ink">{t.name}</b>
            <span className="text-[13px] text-muted">{t.role}</span>
          </div>
        </figcaption>
      </figure>
    </div>
  );
}

export default function Testimonials({ headless = false, index }) {
  return (
    <Section id="testimonials" className="py-[clamp(48px,6vw,80px)]">
      <Wrap>
        {!headless && <SectionHead index={index} eyebrow="Testimonials" title="Trusted where it matters" bold="the most." oneLine />}
        <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1 *:min-w-0">
          {testimonials.map((t, i) => <Quote key={t.initials} t={t} side={i % 2 ? 'right' : 'left'} />)}
        </div>
      </Wrap>
    </Section>
  );
}
