import { useEffect, useRef, useState } from 'react';
import Button from '../ui/Button.jsx';
import { cn } from '../../lib/env.js';
import { clearFill, fillAll } from '../../lib/evenLines.js';
import { useFillEffect, usePhone } from '../../hooks/useEvenWords.jsx';
import { IconDot } from './LineIcon.jsx';
import LoadProfileChart from './LoadProfileChart.jsx';
import OpeningVideo from './OpeningVideo.jsx';

// The pieces every Industries range is built from (new wireframes, 21 Nov 2026): the same type sizes, the opening,
// the row of value boxes and the full-width grey band. Data: data/industries.js (open, features, band).

export const eyebrow = 'm-0 font-mono text-[11.5px] tracking-[.14em] text-brand-cyan uppercase';
export const h2 = 'm-0 font-display text-[clamp(1.4rem,2.2vw,1.75rem)] leading-tight font-extrabold text-heading italic';
export const h3item = 'm-0 text-[1.0625rem] leading-snug font-semibold text-heading';
// 10 Dec 2026: justified without hyphens; inside <Even> its lines run edge to edge (data-fill="lines")
export const small = 'even-lines mt-1.5 mb-0 text-[15px] leading-relaxed text-muted hyphens-none [text-justify:inter-character]';
export const note = 'even-lines m-0 text-[15px] leading-relaxed text-muted';
/**
 * A box's title and line(s) in one box that may narrow a little, centred, so their left edges stay together, while the
 * line(s) (data-fill="lines") run edge to edge, the last one too (10 Dec 2026, on request; as ValueBox). k: the words,
 * so it runs again when they change.
 */
export function Even({ k, className, children }) {
  const ref = useRef(null);
  // Phones (22 Dec 2026, the user's Data Centers screenshots): its lines marked by evenFit are fitted by
  // components/PhoneEven.jsx instead; refilled when that changes
  const phone = usePhone();
  useFillEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    clearFill(box);
    return fillAll(box, { min: 0.86, linesMin: 0.8 });
  }, [k, phone]);
  return <div ref={ref} className={cn('mx-auto w-full', className)}>{children}</div>;
}

/**
 * A line in <Even>: edge to edge by the desktop fill, or on phones by PhoneEven, every line, the last one too, in a
 * width of its own at the box's left edge (down to 60 %: a two-line text fills its last line only near half its
 * one-line length). Only the line narrows, so the title above keeps its width and the tag ("UPS LEVEL") its edge.
 */
export const evenFit = (phone) => (phone ? { 'data-phone-box': '0.6', 'data-phone-fit': '0.94,1' } : { 'data-fill': 'lines' });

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
  // 10 Dec 2026, on request ("align all this properly, for all the devices"): the headline and the paragraph share one
  // pair of edges, every line of both edge to edge, the last ones too (lib/evenLines.js). The headline needs every
  // line nearly full (data-fill="lines"), the rest spread between its letters, not into holes between its few words;
  // the column may narrow for it. Run again for another range's words (the tabs swap them in place).
  const words = useRef(null);
  // phone: run again when it changes (1 Jan 2027), as <Even> does. Turning a phone upright left the width set for the
  // wide screen on the column, so the page ran off the side
  const phone = usePhone();
  useFillEffect(() => {
    const box = words.current;
    if (!box) return undefined;
    clearFill(box);
    return fillAll(box);
  }, [open.headline, open.text, phone]);
  // 21 Dec 2026 (the user's 320 px screenshots): on phones the headline and paragraph are fitted there instead
  // (components/PhoneEven.jsx, data-phone-box on each): each in a width of its own at the left edge, narrowed a little,
  // at a size of its own (headline 0.88–1.05, paragraph 0.94–1), every line edge to edge (no one width suits both: the
  // headline's 30 px words want ~80 %, the paragraph's ~96 %); the small line above on one line
  // 15 Dec 2026, on request (Data Centers, "a lot of white space"): a video with `fit` takes the text's height on wide
  // screens (its width follows at 16:9) and the text gets the rest of the row, so neither leaves a blank band beside or
  // under the other. Re-measured when the text re-wraps; kept within 38–58 % of the row; a few px of change is ignored
  // so the text and the video can't keep resizing each other.
  const row = useRef(null);
  const [mediaW, setMediaW] = useState(null);
  const fit = Boolean(open.video?.fit);
  useEffect(() => {
    const text = words.current;
    const grid = row.current;
    if (!fit || !text || !grid) return undefined;
    const wide = window.matchMedia('(min-width: 1024px)');
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!wide.matches) { setMediaW(null); return; }
        // All the room beside the text as lib/evenLines.js narrowed it (that width is a settled point: at it the lines
        // already come out even, so it isn't narrowed again), but never so wide that the video towers over the text
        const total = grid.clientWidth;
        const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
        // 15 Dec (Mobility, "remove the white space"): the words' real right edge, not their box's (it can be wider)
        const left = text.getBoundingClientRect().left;
        const right = Math.max(...Array.from(text.querySelectorAll('p, h1, h2, a, button'), (el) => el.getBoundingClientRect().right)) - left;
        const room = total - gap - right;
        const w = Math.round(Math.max(total * 0.3, Math.min(total * 0.62, room, (text.offsetHeight * 1.25 * 16) / 9)));
        setMediaW((old) => (old != null && Math.abs(old - w) < 6 ? old : w));
      });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(text);
    ro.observe(grid);
    wide.addEventListener('change', measure);
    measure();
    return () => { ro.disconnect(); wide.removeEventListener('change', measure); cancelAnimationFrame(raf); };
  }, [fit]);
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
    <div ref={row} style={mediaW ? { gridTemplateColumns: `minmax(0,1fr) ${mediaW}px` } : undefined} className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-stretch gap-[clamp(28px,4vw,56px)] max-lg:grid-cols-1">
      {/* At most 640px wide on tablets (one column there): at full width the headline ran to two long lines that
          could never come out even */}
      <div ref={words} className={cn("max-lg:max-w-[640px]", fit && "lg:self-center")}>
        <p data-phone-size="0.85,1" className={eyebrow}>{open.eyebrow}</p>
        {/* Justified (30 Nov 2026), so its lines end on the same edge as the paragraph under it; left on phones */}
        <Heading data-fill={phone ? undefined : 'lines'} data-phone-box={phone ? '0.75' : undefined} data-phone-fit={phone ? '0.88,1.05' : undefined} className="text-justify max-sm:text-left mt-3 mb-0 font-display text-[clamp(2rem,3.9vw,3.1rem)] leading-[1.08] font-extrabold tracking-[-.02em] text-heading italic hyphens-none [text-justify:inter-character]">{open.headline}</Heading>
        <p data-fill={phone ? undefined : 'tracking'} data-phone-box={phone ? '0.72' : undefined} data-phone-fit={phone ? '0.94,1' : undefined} className="even-lines mt-5 mb-0 text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] text-muted hyphens-none">{open.text}</p>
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
      {/* Phones (21 Dec 2026): a title of several sentences one sentence a line; a one-sentence title ("The power stage
          your design was made for, not a compromise.") and its note each edge to edge in a width of their own, at a
          size of their own (PhoneEven) */}
      {/[.!?]\s+\S/.test(f.title) ? (
        <>
          <h2 id={id} data-phone-phrases="" className={cn(h2, 'max-w-[860px]')}>{f.title}</h2>
          {f.text && <p data-phone-box="0.7" data-phone-fit="0.9,1" className={cn(note, 'mt-2.5')}>{f.text}</p>}
        </>
      ) : (
        // One width for both (at the left edge), so their right edges meet too
        <div data-phone-box="0.7 left">
          <h2 id={id} data-phone-fit="0.88,1.05" className={cn(h2, 'max-w-[860px]')}>{f.title}</h2>
          {f.text && <p data-phone-fit="0.9,1" className={cn(note, 'mt-2.5')}>{f.text}</p>}
        </div>
      )}
      {/* Phones (29 Dec 2026): the boxes fitted as one list, so their words share one pair of edges (PhoneEven) */}
      <ul data-phone-cards="" className="mt-7 mb-0 grid list-none grid-cols-4 gap-4 p-0 max-xl:grid-cols-2 max-sm:grid-cols-1">
        {f.items.map((pt) => <ValueBox key={pt.title} pt={pt} />)}
      </ul>
    </section>
  );
}

/**
 * One value box: the drawing in its circle, the title and its line.
 * 10 Dec 2026, on request: the line runs edge to edge, the last line too, whole words (no more hyphens). Narrow boxes
 * have few words a line, so every line must come out at least 80 % full (data-fill="lines"), and the little that is
 * left is spread between the letters rather than into holes between the words.
 * The drawing, title and line sit in one box that may narrow a little, centred, so their left edges stay together.
 */
export function ValueBox({ pt }) {
  const words = useRef(null);
  // 21 Dec 2026 (the user's phone screenshots: a lone "in your favour.", lines spaced unevenly): on phones the box is
  // fitted by components/PhoneEven.jsx instead (data-phone-box: narrowed a little and centred, every line edge to edge)
  const phone = usePhone();
  useFillEffect(() => {
    const box = words.current;
    // Run again when the screen crosses 640 px (29 Dec 2026), so neither fit starts from what the other left behind
    if (!box || phone) return undefined;
    clearFill(box);
    return fillAll(box, { min: 0.86, linesMin: 0.8 });
  }, [pt.text, phone]);
  return (
    // A light cyan tint with a cyan edge, so the boxes stand out from the white page (21 Nov 2026)
    <li className="hl-box flex flex-col rounded-md border border-[#BFE3F5] border-t-[3px] border-t-brand-cyan p-[clamp(18px,2vw,24px)] shadow-[0_12px_26px_-22px_rgba(0,90,140,.55)] max-sm:px-2.5">
      {/* 22 Dec 2026: down to 72 % (was 80 %), so "Store low-cost / green energy" also ends on a full line at 320 px */}
      <div ref={words} data-phone-box={phone ? '0.72' : undefined} className="mx-auto flex w-full flex-col gap-3">
        <IconDot name={pt.icon} className="bg-white" />
        <h3 className="m-0 font-display text-[1.1rem] leading-snug font-extrabold text-heading max-sm:text-balance">{pt.title}</h3>
        <p data-fill={phone ? undefined : 'lines'} data-phone-fit={phone ? '0.94,1' : undefined} className="even-lines m-0 text-[15px] leading-[1.65] text-muted hyphens-none [text-justify:inter-character]">{pt.text}</p>
      </div>
    </li>
  );
}
