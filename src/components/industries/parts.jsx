import Button from '../ui/Button.jsx';
import { cn } from '../../lib/env.js';
import { IconDot } from './LineIcon.jsx';
import LoadProfileChart from './LoadProfileChart.jsx';
import OpeningVideo from './OpeningVideo.jsx';

// The pieces every Industries range is built from (new wireframes, 21 Nov 2026): the same type sizes, the opening,
// the row of value boxes and the full-width grey band. Data: data/industries.js (open, features, band).

export const eyebrow = 'm-0 font-mono text-[11.5px] tracking-[.14em] text-brand-cyan uppercase';
export const h2 = 'm-0 font-display text-[clamp(1.4rem,2.2vw,1.75rem)] leading-tight font-extrabold text-heading italic';
export const h3item = 'm-0 text-[1.0625rem] leading-snug font-semibold text-heading';
export const small = 'even-box mt-1.5 mb-0 text-[15px] leading-relaxed text-muted';
export const note = 'even-lines m-0 text-[15px] leading-relaxed text-muted';
/** The space between two parts of a range. */
export const part = 'mt-[clamp(32px,4vw,52px)]'; // 23 Nov 2026: tighter (was 48–80 px)
/** A grey band that runs to both edges of the screen while its content stays in the page column. */
export const bleed = 'keep-shadow bg-surface-alt py-[clamp(28px,3vw,40px)] shadow-[0_0_0_100vmax_var(--color-surface-alt)] [clip-path:inset(0_-100vmax)]';

/**
 * The opening: small line, headline, text and two buttons on the left; the photo or chart on the right.
 * 23 Nov 2026: on wide screens the picture takes the text's height exactly (it is laid over its cell, so the text sets
 * the row), so picture and text start and end on the same lines. On tablets and phones it sits below at its own shape.
 */
export function Opening({ open, Heading = 'h2' }) {
  const p = open.photo;
  const fill = 'lg:absolute lg:inset-0';
  let media;
  if (open.chart) {
    media = <figure className={cn('m-0', fill)}><LoadProfileChart label={open.chart} fill /></figure>;
  } else if (open.video) {
    // A video (C&I, 9 Dec 2026): whole at its own 16:9 shape, level with the middle of the text, loaded only on play
    media = <OpeningVideo v={open.video} />;
  } else if (p.product) {
    // A product photo: whole, on a light panel trimmed close to the product
    media = (
      <div className={cn('grid aspect-[16/9] place-items-center rounded-md border bg-white p-3 lg:aspect-auto', fill)}>
        <img src={p.src} alt={p.alt} width={p.w} height={p.h} fetchPriority="high" decoding="async" className="block size-full scale-[1.12] object-contain" />
      </div>
    );
  } else {
    media = (
      <img
        src={p.src}
        srcSet={p.srcSet}
        sizes={p.srcSet ? '(max-width: 1023px) 100vw, 46vw' : undefined}
        alt={p.alt}
        width={p.w}
        height={p.h}
        fetchPriority="high"
        decoding="async"
        // A small photo (400 px) is never shown wider than it is, so it stays sharp: on wide screens a square as tall
        // as the text, at the right edge
        className={cn('block rounded-md object-cover shadow-[0_18px_36px_-22px_rgba(6,4,72,.45)]', p.small ? 'aspect-square w-full max-w-[400px] justify-self-center lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-auto' : cn('aspect-[4/3] w-full lg:aspect-auto lg:h-full', fill))}
      />
    );
  }
  return (
    <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-stretch gap-[clamp(28px,4vw,56px)] max-lg:grid-cols-1">
      <div>
        <p className={eyebrow}>{open.eyebrow}</p>
        {/* Justified (30 Nov 2026), so its lines end on the same edge as the paragraph under it; left on phones */}
        <Heading className="text-justify max-sm:text-left mt-3 mb-0 font-display text-[clamp(2rem,3.9vw,3.1rem)] leading-[1.08] font-extrabold tracking-[-.02em] text-heading italic">{open.headline}</Heading>
        <p className="even-lines mt-5 mb-0 text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] text-muted">{open.text}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button to={open.primary.to} variant="primary" arrow className="max-sm:w-full">{open.primary.label}</Button>
          <Button to={open.secondary.to} variant="secondary" className="max-sm:w-full">{open.secondary.label}</Button>
        </div>
      </div>
      <div className="relative grid min-w-0">{media}</div>
    </div>
  );
}

/** A headline, its short note under it (23 Nov 2026; was on the right), then the value boxes: four across (two on tablets, one on phones). */
export function Features({ f, id }) {
  return (
    <section aria-labelledby={id} className={part}>
      <h2 id={id} className={cn(h2, 'max-w-[860px]')}>{f.title}</h2>
      {f.text && <p className={cn(note, 'mt-2.5')}>{f.text}</p>}
      <ul className="mt-7 mb-0 grid list-none grid-cols-4 gap-4 p-0 max-xl:grid-cols-2 max-sm:grid-cols-1">
        {f.items.map((pt) => <ValueBox key={pt.title} pt={pt} />)}
      </ul>
    </section>
  );
}

/** One value box: the drawing in its circle, the title and its line. */
export function ValueBox({ pt }) {
  return (
    // A light cyan tint with a cyan edge, so the boxes stand out from the white page (21 Nov 2026)
    <li className="hl-box flex flex-col gap-3 rounded-md border border-[#BFE3F5] border-t-[3px] border-t-brand-cyan p-[clamp(18px,2vw,24px)] shadow-[0_12px_26px_-22px_rgba(0,90,140,.55)]">
      <IconDot name={pt.icon} className="bg-white" />
      <h3 className="m-0 font-display text-[1.1rem] leading-snug font-extrabold text-heading">{pt.title}</h3>
      <p className="even-box m-0 text-[15px] leading-[1.65] text-muted">{pt.text}</p>
    </li>
  );
}
