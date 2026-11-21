import Button from '../ui/Button.jsx';
import { cn } from '../../lib/env.js';
import { IconDot } from './LineIcon.jsx';
import LoadProfileChart from './LoadProfileChart.jsx';

// The pieces every Industries range is built from (new wireframes, 21 Nov 2026): the same type sizes, the opening,
// the row of value boxes and the full-width grey band. Data: data/industries.js (open, features, band).

export const eyebrow = 'm-0 font-mono text-[11.5px] tracking-[.14em] text-brand-cyan uppercase';
export const h2 = 'm-0 font-display text-[clamp(1.4rem,2.2vw,1.75rem)] leading-tight font-extrabold text-heading italic';
export const h3item = 'm-0 text-[1.0625rem] leading-snug font-semibold text-heading';
export const small = 'even-box mt-1.5 mb-0 text-[15px] leading-relaxed text-muted';
export const note = 'even-lines m-0 text-[15px] leading-relaxed text-muted';
/** The space between two parts of a range. */
export const part = 'mt-[clamp(48px,6vw,80px)]';
/** A grey band that runs to both edges of the screen while its content stays in the page column. */
export const bleed = 'bg-surface-alt py-[clamp(36px,4.5vw,56px)] shadow-[0_0_0_100vmax_var(--color-surface-alt)] [clip-path:inset(0_-100vmax)]';

/** The opening: small line, headline, text and two buttons on the left; the photo or chart on the right. */
export function Opening({ open, Heading = 'h2' }) {
  const p = open.photo;
  let media;
  if (open.chart) {
    media = <figure className="m-0"><LoadProfileChart label={open.chart} /></figure>;
  } else if (p.product) {
    // A product photo: whole, on a light panel
    media = (
      <div className="grid aspect-[4/3] place-items-center rounded-md border bg-white p-[clamp(20px,4vw,48px)]">
        <img src={p.src} alt={p.alt} width={p.w} height={p.h} fetchPriority="high" decoding="async" className="block h-auto w-full object-contain" />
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
        // A small photo (400 px) is never shown wider than it is, so it stays sharp
        className={cn('block w-full rounded-md object-cover shadow-[0_18px_36px_-22px_rgba(6,4,72,.45)]', p.small ? 'aspect-square max-w-[400px] justify-self-center' : 'aspect-[4/3]')}
      />
    );
  }
  return (
    <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center gap-[clamp(28px,4vw,56px)] max-lg:grid-cols-1">
      <div>
        <p className={eyebrow}>{open.eyebrow}</p>
        <Heading className="mt-3 mb-0 font-display text-[clamp(2rem,3.9vw,3.1rem)] leading-[1.08] font-extrabold tracking-[-.02em] text-heading italic">{open.headline}</Heading>
        <p className="even-lines mt-5 mb-0 max-w-[600px] text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] text-muted">{open.text}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button to={open.primary.to} variant="primary" arrow className="max-sm:w-full">{open.primary.label}</Button>
          <Button to={open.secondary.to} variant="secondary" className="max-sm:w-full">{open.secondary.label}</Button>
        </div>
      </div>
      {/* A short line under the picture, in the same block, when the range has one (C&I) */}
      {open.caption ? (
        <figure className="m-0 min-w-0">
          {media}
          <figcaption className="mt-4 text-[clamp(1rem,1.25vw,1.0625rem)] leading-relaxed text-muted">{open.caption}</figcaption>
        </figure>
      ) : media}
    </div>
  );
}

/** A headline with a short note on the right, then the value boxes: four across (two on tablets, one on phones). */
export function Features({ f, id }) {
  return (
    <section aria-labelledby={id} className={part}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 id={id} className={cn(h2, 'max-w-[860px]')}>{f.title}</h2>
        {/* One line on wide screens (21 Nov 2026; it wrapped in a 380 px column); it moves under the headline when they don't fit side by side */}
        {f.text && <p className={cn(note, 'xl:whitespace-nowrap')}>{f.text}</p>}
      </div>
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
    <li className="flex flex-col gap-3 rounded-md border border-[#BFE3F5] border-t-[3px] border-t-brand-cyan bg-[#EEF8FD] p-[clamp(18px,2vw,24px)] shadow-[0_12px_26px_-22px_rgba(0,90,140,.55)] transition-[border-color,translate,box-shadow] duration-200 hover:-translate-y-[3px] hover:border-brand-cyan">
      <IconDot name={pt.icon} className="bg-white" />
      <h3 className="m-0 font-display text-[1.1rem] leading-snug font-extrabold text-heading">{pt.title}</h3>
      <p className="even-box m-0 text-[15px] leading-[1.65] text-muted">{pt.text}</p>
    </li>
  );
}
