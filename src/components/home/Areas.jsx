import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { areas } from '../../data/content.js';
import { cn, prefersReducedMotion } from '../../lib/env.js';
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js';
import useInView from '../../hooks/useInView.js';
import Reveal from '../ui/Reveal.jsx';
import SectionHead from '../ui/SectionHead.jsx';
import { Section, Wrap } from '../ui/Layout.jsx';

// Every product in playing order, each knowing its area and its small list picture (public/range/thumb, 112px)
const ALL = areas.flatMap((a, ai) => a.items.map((p) => ({ ...p, ai, thumb: `/range/thumb/${p.id}.webp` })));
const firstOf = (ai) => ALL.findIndex((p) => p.ai === ai);
const pad = (n) => String(n).padStart(2, '0');

// Cyan corner brackets round the feature frame
const brackets =
  'before:pointer-events-none before:absolute before:inset-0 before:z-[3] before:[background:linear-gradient(#0098DE,#0098DE)_left_top/26px_2px_no-repeat,linear-gradient(#0098DE,#0098DE)_left_top/2px_26px_no-repeat,linear-gradient(#0098DE,#0098DE)_right_top/26px_2px_no-repeat,linear-gradient(#0098DE,#0098DE)_right_top/2px_26px_no-repeat,linear-gradient(#0098DE,#0098DE)_left_bottom/26px_2px_no-repeat,linear-gradient(#0098DE,#0098DE)_left_bottom/2px_26px_no-repeat,linear-gradient(#0098DE,#0098DE)_right_bottom/26px_2px_no-repeat,linear-gradient(#0098DE,#0098DE)_right_bottom/2px_26px_no-repeat]';

/**
 * The big product picture. Only two photos are ever in the frame: the one showing and the one fading out under it,
 * so the stage downloads one picture at a time instead of the whole range. The frame keeps its shape (aspect ratio)
 * and a light placeholder, so nothing shifts while a picture arrives.
 */
function Feature({ idx, prev }) {
  const p = ALL[idx];
  return (
    <div className={`relative isolate flex flex-col self-start overflow-hidden bg-white ${brackets}`}>
      <div className="relative aspect-[4/3] bg-[linear-gradient(135deg,#F4F4F9,#E6E6F2)] max-sm:aspect-[5/4]">
        {ALL.map((q, i) => (i !== idx && i !== prev ? null : (
          <img
            key={q.id}
            src={q.img}
            alt={i === idx ? `${q.name}, FaraDigm®` : ''}
            aria-hidden={i !== idx || undefined}
            width={q.w}
            height={q.h}
            loading="lazy"
            decoding="async"
            style={q.pos ? { objectPosition: q.pos } : undefined}
            className={cn(
              'absolute inset-0 size-full transition-[opacity,scale] duration-[800ms] ease-[cubic-bezier(.2,.7,.2,1)]',
              q.fit === 'contain' ? 'object-contain p-[7%]' : 'object-cover',
              i === idx ? 'z-[1] scale-100 opacity-100 starting:scale-[1.06] starting:opacity-0' : 'scale-[1.04] opacity-0',
            )}
          />
        )))}
        <span key={`tag-${idx}`} className="absolute top-4 left-4 z-[2] animate-fade-up rounded-pill bg-brand-navy px-3 py-1.5 font-mono text-[10px] font-medium tracking-[.16em] text-white uppercase">
          {p.tag}
        </span>
        {/* A scan line passes over each new picture */}
        <span key={`scan-${idx}`} aria-hidden="true" className="area-scan pointer-events-none absolute inset-x-0 top-0 z-[2] h-0.5 bg-[#5CC4F4] shadow-[0_0_14px_3px_rgba(0,152,222,.75)]" />
      </div>
      {/* Name, figures and the enquiry link for the product showing */}
      <div className="relative flex flex-wrap items-center justify-between gap-4 bg-brand-navy px-6 py-5 max-sm:px-5">
        <div key={`info-${idx}`} className="min-w-0 animate-fade-up">
          <p className="m-0 text-lg leading-tight font-extrabold text-white italic">{p.name}</p>
          <ul aria-label="Key figures" className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
            {p.specs.map((s) => (
              <li key={s} className="border border-white/20 px-2 py-1 font-mono text-xs leading-none text-[#5CC4F4]">{s}</li>
            ))}
          </ul>
        </div>
        <Link to={p.to} className="charge relative isolate inline-flex min-h-11 shrink-0 items-center gap-2 overflow-hidden border-2 border-white px-5 text-sm font-semibold text-white [--fill:#0073AE]">
          {p.to.startsWith('/contact') ? 'Enquire' : 'See the catalogue'} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}

/**
 * What FaraDigm covers, as a product stage on a dark panel: the three areas as tabs along the top (a cyan
 * marker slides under the active one), the area's products listed on the left, and the chosen product large on
 * the right. It plays through every product by itself (a progress line fills under the one showing), holds while
 * hovered or focused, stops when a visitor picks something, and never plays off screen or with reduced motion.
 */
export default function Areas() {
  const offscreen = usePauseOffscreen();
  const [[idx, prev], setShow] = useState([0, -1]);
  const setIdx = (next) => setShow(([cur]) => {
    const n = typeof next === 'function' ? next(cur) : next;
    return n === cur ? [cur, -1] : [n, cur];
  });
  // Once the stage is near the screen, fetch the next product's picture ahead of its turn
  const [near, nearSeen] = useInView({ rootMargin: '300px 0px' });
  useEffect(() => {
    if (!nearSeen) return;
    const img = new Image();
    img.src = ALL[(idx + 1) % ALL.length].img;
  }, [idx, nearSeen]);
  const [auto, setAuto] = useState(!prefersReducedMotion);
  const [hold, setHold] = useState(false);
  const tabs = useRef([]);
  const ai = ALL[idx].ai;
  const area = areas[ai];

  const pick = (n) => {
    setAuto(false);
    setIdx(n);
  };
  // Arrow keys move between the area tabs
  const onKey = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const n = (ai + step + areas.length) % areas.length;
    pick(firstOf(n));
    tabs.current[n]?.focus();
  };

  return (
    <Section ref={offscreen} id="areas" className="bg-surface">
      <Wrap>
        <SectionHead eyebrow="What we do" title="Complete DC solutions" bold="for energy storage, power conversion, and real-world applications." compact />

        <Reveal
          data-theme="dark"
          className={cn('relative isolate overflow-hidden bg-brand-navy-deep text-white', hold && 'is-paused')}
          onPointerEnter={() => setHold(true)}
          onPointerLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHold(false)}
        >
          {/* Backdrop: the booklet's defence-and-grid scene (a small file, already grey, so no blend mode), faint and drifting, under a cyan glow and a fine grid */}
          <img
            src="/range/scene-defence-grid-bg.webp"
            alt=""
            aria-hidden="true"
            width="640"
            height="444"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 -z-20 size-full animate-ken-burns object-cover opacity-[.12]"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(55%_60%_at_85%_20%,rgba(0,152,222,.28),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,32px_32px,32px_32px]" />

          {/* Area tabs, with a marker that slides under the active one */}
          <div className="relative border-b border-white/10 max-md:overflow-x-auto max-md:[scrollbar-width:none]">
            <div role="tablist" aria-label="What we do" onKeyDown={onKey} className="relative grid grid-cols-3 max-md:w-max max-md:min-w-full">
              {areas.map((a, i) => (
                <button
                  key={a.id}
                  ref={(el) => { tabs.current[i] = el; }}
                  type="button"
                  role="tab"
                  id={`area-tab-${a.id}`}
                  aria-selected={i === ai}
                  aria-controls="area-stage"
                  tabIndex={i === ai ? 0 : -1}
                  onClick={() => pick(firstOf(i))}
                  className={cn(
                    'flex items-baseline gap-3 px-7 py-5 text-left transition-colors duration-300 max-md:px-5 max-md:py-4',
                    i === ai ? 'text-white' : 'text-white/50 hover:text-white/85',
                  )}
                >
                  <span className={cn('font-mono text-xs font-medium tracking-[.14em] transition-colors', i === ai && 'text-[#5CC4F4]')}>{pad(i + 1)}</span>
                  <span className="text-[17px] leading-tight font-extrabold whitespace-nowrap italic max-md:text-[15px]">{a.title}</span>
                </button>
              ))}
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-[3px] w-1/3 bg-brand-cyan shadow-[0_0_12px_rgba(0,152,222,.8)] transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)]"
                style={{ transform: `translateX(${ai * 100}%)` }}
              />
            </div>
          </div>

          <div ref={near} id="area-stage" role="tabpanel" aria-labelledby={`area-tab-${area.id}`} className="grid grid-cols-[minmax(0,.9fr)_minmax(0,1.25fr)] gap-[clamp(24px,4vw,56px)] p-[clamp(20px,3.5vw,44px)] max-lg:grid-cols-1">
            {/* Left: the area, then its products as a list to pick from */}
            <div className="relative flex min-w-0 flex-col">
              {/* Ghost area number behind the title */}
              <span key={`n-${ai}`} aria-hidden="true" className="pointer-events-none absolute -top-6 right-0 animate-fade-up font-display text-[clamp(5rem,11vw,9rem)] leading-none font-extrabold text-transparent italic [-webkit-text-stroke:1.5px_rgba(92,196,244,.22)]">
                {pad(ai + 1)}
              </span>
              <div key={`a-${ai}`} className="relative animate-fade-up">
                <h3 className="m-0 text-[clamp(1.6rem,2.8vw,2.2rem)] leading-[1.1] font-extrabold text-white italic">{area.title}</h3>
                <p className="mt-3 mb-0 max-w-[44ch] text-base leading-[1.6] text-white/70">{area.text}</p>
              </div>

              <ul className="m-0 mt-7 grid list-none gap-2 p-0">
                {ALL.map((p, i) =>
                  p.ai !== ai ? null : (
                    <li key={p.id} className="animate-fade-up" style={{ animationDelay: `${(i - firstOf(ai)) * 80}ms` }}>
                      <button
                        type="button"
                        aria-pressed={i === idx}
                        onClick={() => pick(i)}
                        className={cn(
                          'group/row relative flex w-full items-center gap-4 overflow-hidden border px-3 py-3 text-left transition-[background-color,border-color] duration-300',
                          i === idx ? 'border-brand-cyan/60 bg-white/[.07]' : 'border-white/10 hover:border-white/30 hover:bg-white/[.04]',
                        )}
                      >
                        <span className="grid size-14 shrink-0 place-items-center overflow-hidden bg-white">
                          <img src={p.thumb} alt="" width="56" height="56" loading="lazy" decoding="async" className={cn('size-full', p.fit === 'contain' ? 'object-contain p-1' : 'object-cover')} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold text-white">{p.name}</span>
                          <span className="mt-1 block truncate font-mono text-xs text-white/55">{p.specs.join(' · ')}</span>
                        </span>
                        <span aria-hidden="true" className={cn('font-mono text-sm transition-[color,translate] duration-300', i === idx ? 'translate-x-0 text-[#5CC4F4]' : '-translate-x-1 text-white/30 group-hover/row:translate-x-0')}>→</span>
                        {/* Progress line along the bottom of the product showing; when it fills the next product comes up */}
                        {i === idx && (
                          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10">
                            <span
                              key={`${idx}-${auto}`}
                              onAnimationEnd={auto ? () => setIdx((n) => (n + 1) % ALL.length) : undefined}
                              className={cn('block size-full origin-left bg-brand-cyan', auto && 'area-progress')}
                            />
                          </span>
                        )}
                      </button>
                    </li>
                  ),
                )}
              </ul>
              {area.also && <p className="mt-5 mb-0 font-mono text-xs tracking-[.04em] text-white/55">Also: <span className="text-white/85">{area.also}</span></p>}
            </div>

            {/* Right: the product showing, large */}
            <Feature idx={idx} prev={prev} />
          </div>
        </Reveal>
      </Wrap>
    </Section>
  );
}
