import { useCallback, useEffect, useRef, useState } from 'react';
import { testimonials } from '../data/content.js';
import useInView from '../hooks/useInView.js';
import { fetchTestimonials } from '../lib/api.js';
import { optimize } from '../lib/catalog.js';
import { cn, finePointer, prefersReducedMotion } from '../lib/env.js';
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
function Quote({ t, side, delay }) {
  const [ref, seen] = useInView({ threshold: 0.35 });
  return (
    <div className="tm-stage" ref={ref}>
      <figure
        data-in={seen || undefined}
        data-side={side}
        style={{ '--d': `${delay * 180}ms` }}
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
          {/* The customer's logo or photo; without one, their initials */}
          <span className="tm-logo grid size-16 shrink-0 place-items-center overflow-hidden rounded-pill border bg-white p-2 max-sm:size-14">
            {t.image
              ? <img src={optimize(t.image, 160)} alt={t.org || t.name} width="64" height="64" loading="lazy" decoding="async" className="size-full object-contain" />
              : <span aria-hidden="true" className="font-mono text-sm font-medium text-brand-navy">{initials(t.name)}</span>}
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

/** The initials of a name, shown when a testimonial has no logo or photo. */
const initials = (name = '') => name.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

// The built-in quotes (data/content.js), shown until the admin's list has loaded or if the API is unavailable
const builtIn = testimonials.map((t) => ({ id: t.initials, quote: t.quote, name: t.name, role: t.role, org: t.org, image: `/trusted/${t.logo}.webp` }));

/** ‹ or ›: scrolls the slider one quote back or on. Greyed out at either end. */
function Arrow({ dir, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir < 0 ? 'Previous testimonial' : 'Next testimonial'}
      className="grid size-12 cursor-pointer place-items-center rounded-full border border-line bg-surface-raised text-heading transition-[background-color,border-color,color,scale] duration-200 hover:border-brand-navy hover:bg-brand-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:border-line disabled:hover:bg-surface-raised disabled:hover:text-heading"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5">
        <path d={dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
      </svg>
    </button>
  );
}

/**
 * The quotes as a slider: two to a view (one on phones), snapping one quote at a time. The ‹ › buttons and a
 * counter sit under it, only when there are more quotes than fit; phones can also swipe. The list comes from
 * the admin (Testimonials page); the built-in quotes show until it loads.
 */
export default function Testimonials({ headless = false, index }) {
  const [items, setItems] = useState(builtIn);
  const track = useRef(null);
  const [pos, setPos] = useState({ at: 0, last: 0 }); // the first quote in view, and the last position there is

  useEffect(() => {
    let alive = true;
    fetchTestimonials().then((list) => alive && list.length && setItems(list)).catch(() => {});
    return () => { alive = false; };
  }, []);

  // One step = one card plus the gap. Worked out from the track, so it follows the layout (two or one to a view).
  const step = () => {
    const el = track.current;
    const card = el?.firstElementChild;
    return card ? card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || 0) : 1;
  };
  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const s = step();
    setPos({ at: Math.round(el.scrollLeft / s), last: Math.max(0, Math.round((el.scrollWidth - el.clientWidth) / s)) });
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, items]);

  const go = (dir) => track.current?.scrollBy({ left: dir * step(), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  const pages = pos.last + 1;

  return (
    <Section id="testimonials" className="py-[clamp(48px,6vw,80px)]">
      <Wrap>
        {!headless && <SectionHead index={index} eyebrow="Testimonials" title="Trusted where it matters" bold="the most." oneLine />}
        {/* The track scrolls sideways and snaps to each quote; the padding keeps the cards' hover lift and shadow
            from being clipped by it */}
        <div
          ref={track}
          onScroll={measure}
          role="region"
          aria-roledescription="carousel"
          aria-label="Customer testimonials"
          className="-mx-3 flex snap-x snap-mandatory scroll-px-3 gap-6 overflow-x-auto px-3 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((t, i) => (
            <div key={t.id} className="w-[calc((100%-24px)/2)] shrink-0 snap-start max-md:w-full" aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
              <Quote t={t} side={i % 2 ? 'right' : 'left'} delay={i % 2} />
            </div>
          ))}
        </div>
        {pages > 1 && (
          // On phones the arrows sit on the left, clear of the floating back-to-top and chat buttons in the corner
          <div className="mt-6 flex items-center justify-between gap-4 max-md:flex-row-reverse">
            {/* Where the visitor is: a counter and one short bar per position, the current one long and cyan */}
            <div className="flex items-center gap-4">
              <span className="font-mono text-xs font-medium tracking-[.14em] text-muted tabular-nums" aria-live="polite">
                {String(pos.at + 1).padStart(2, '0')} / {String(pages).padStart(2, '0')}
              </span>
              <span aria-hidden="true" className="flex items-center gap-1.5">
                {Array.from({ length: pages }, (_, k) => (
                  <i key={k} className={cn('block h-1 rounded-full transition-[width,background-color] duration-300', k === pos.at ? 'w-8 bg-brand-cyan' : 'w-3 bg-line')} />
                ))}
              </span>
            </div>
            <div className="flex gap-3">
              <Arrow dir={-1} disabled={pos.at <= 0} onClick={() => go(-1)} />
              <Arrow dir={1} disabled={pos.at >= pos.last} onClick={() => go(1)} />
            </div>
          </div>
        )}
      </Wrap>
    </Section>
  );
}
