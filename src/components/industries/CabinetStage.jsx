import { useState } from 'react';
import useInView from '../../hooks/useInView.js';
import { cn } from '../../lib/env.js';

// The places on the stage, as a share of its width, by how many cabinets stand on it. The front one is full size;
// the others stand behind it, smaller and a little darker. Closer together on phones, so all fit.
const LAYOUTS = {
  // Three (EV): left, centre (front), right
  3: [
    { left: 'left-[26%] max-sm:left-[21%]', front: false },
    { left: 'left-1/2', front: true },
    { left: 'left-[74%] max-sm:left-[79%]', front: false },
  ],
  // Two (C&I): front a little left of centre, the other behind it to the right
  2: [
    { left: 'left-[40%] max-sm:left-[36%]', front: true },
    { left: 'left-[64%] max-sm:left-[70%]', front: false },
  ],
};

/**
 * A range's cabinets, cut out of their photos and stood together on a dark navy stage (Industries: EV and C&I).
 * A blueprint grid and an outlined word (`big`, e.g. "1000V") sit behind them, they stand on a cyan floor line with
 * a soft reflection, and each one has a small mono label. `caption` and `tag` are the small lines in the corners.
 *
 * One cabinet stands in front, the others behind it. Clicking (or tapping, or Enter on) a cabinet at the back
 * swaps it with the front one: both glide to their new places and change size. The stage also says which cabinet
 * is in front, for screen readers.
 *
 * When the stage scrolls into view a cyan light sweeps across, the floor line charges from left to right and the
 * cabinets rise in one after another. Nothing moves for visitors who ask for reduced motion: the swap then happens
 * at once.
 */
export default function CabinetStage({ items, caption = 'FaraDigm power supplies', tag = 'EV · DC', big = '1000V' }) {
  const [ref, seen] = useInView();
  const SLOTS = LAYOUTS[items.length] || LAYOUTS[3];
  // slotOf[i] = which place cabinet i stands in. Starts with the order in the data (EV: left, front, right;
  // C&I: front, back).
  const [slotOf, setSlotOf] = useState(() => items.map((_, i) => Math.min(i, SLOTS.length - 1)));
  const frontSlot = SLOTS.findIndex((s) => s.front);
  const frontItem = items[slotOf.indexOf(frontSlot)];
  // Until the visitor has swapped once, the "Click to view" badge on the back cabinet pulses
  const [tried, setTried] = useState(false);

  // Swap the picked cabinet with the one in front
  const bringForward = (i) => {
    setTried(true);
    setSlotOf((cur) => {
      if (cur[i] === frontSlot) return cur;
      const next = [...cur];
      const was = cur.indexOf(frontSlot);
      next[was] = cur[i];
      next[i] = frontSlot;
      return next;
    });
  };

  return (
    <figure
      ref={ref}
      data-in={seen || undefined}
      className="ev-stage relative isolate m-0 mt-8 h-[clamp(330px,44vw,480px)] overflow-hidden bg-brand-navy-deep max-sm:h-[380px]"
    >
      {/* Blueprint grid, fading out toward the edges */}
      <div aria-hidden="true" className="ev-grid absolute inset-0 -z-10" />
      {/* Light from above onto the front cabinet */}
      <div aria-hidden="true" className="absolute inset-x-[18%] top-[-30%] bottom-[20%] -z-10 bg-[radial-gradient(closest-side,rgba(0,152,222,.28),transparent)]" />
      {/* The shared rating, as an outline behind the cabinets */}
      <span aria-hidden="true" className="ev-big pointer-events-none absolute inset-x-0 top-[6%] -z-10 text-center font-display text-[clamp(5.5rem,19vw,15rem)] leading-none font-extrabold italic select-none max-sm:top-[16%]">{big}</span>

      <figcaption className="absolute top-4 left-5 z-30 font-mono text-[10.5px] tracking-[.18em] text-white/55 uppercase max-sm:left-4">
        <span className="mr-2 inline-block size-1.5 rounded-full bg-brand-red align-middle" />{caption}
        <span className="sr-only">. In front: {frontItem?.label}. Choose a cabinet at the back to bring it to the front.</span>
      </figcaption>
      <span aria-hidden="true" className="absolute top-4 right-5 z-30 font-mono text-[10.5px] tracking-[.18em] text-[#5CC4F4] uppercase max-sm:right-4">{tag}</span>

      {/* Floor: a thin line that charges from left to right */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[24%] h-px bg-white/10">
        <div className="ev-floor h-full bg-[linear-gradient(90deg,transparent,#0098DE_20%,#5CC4F4_50%,#0098DE_80%,transparent)]" />
      </div>

      {/* The cabinets, standing on the floor line. Each glides between the three places. */}
      <div className="absolute inset-x-0 top-[9%] bottom-[24%]">
        {items.map((it, i) => {
          const slot = SLOTS[slotOf[i]];
          const front = slot.front;
          return (
            <button
              key={it.src}
              type="button"
              onClick={() => bringForward(i)}
              aria-pressed={front}
              // Front: a label. Back: its name is its visible text ("Click to view", the cabinet's name) plus a
              // screen-reader note, so what is read out matches what is shown
              aria-label={front ? `${it.label} (in front)` : undefined}
              className={cn(
                'ev-slot group absolute bottom-0 h-[92%] -translate-x-1/2 border-0 bg-transparent p-0 max-sm:h-[80%]',
                slot.left,
                front ? 'z-20 cursor-default' : 'z-10 cursor-pointer',
              )}
              style={{ '--s': front ? 1 : 0.74 }}
            >
              {/* Rises in on first view (kept on an inner layer, so it never fights the glide) */}
              <span className="ev-cab relative block h-full" style={{ '--d': `${0.35 + i * 0.16}s` }}>
                <span className={cn('ev-body relative block h-full', front ? 'brightness-100' : 'brightness-[.62] saturate-[.8] group-hover:brightness-[.85] group-focus-visible:brightness-[.85]')}>
                  <img
                    src={it.src}
                    alt=""
                    width={it.w}
                    height={it.h}
                    loading="lazy"
                    decoding="async"
                    className={cn('relative h-full w-auto max-w-none drop-shadow-[0_18px_28px_rgba(0,0,0,.55)] transition-transform duration-300 ease-out', !front && 'group-hover:-translate-y-2 group-focus-visible:-translate-y-2')}
                  />
                  {/* Reflection on the floor */}
                  <img src={it.src} alt="" aria-hidden="true" width={it.w} height={it.h} loading="lazy" decoding="async" className="ev-reflect pointer-events-none absolute top-full left-0 h-full w-auto max-w-none" />
                  {/* Contact shadow */}
                  <span aria-hidden="true" className="absolute -bottom-1.5 left-[8%] h-3 w-[84%] rounded-[50%] bg-black/60 blur-[6px]" />
                </span>
                {/* An info badge over each cabinet at the back (16 Nov 2026): tells the visitor it can be clicked. It sits in
                    the free space above the cabinet (never on the photo), joined to its top by a short line, and keeps its
                    real size however small the cabinet is drawn (like the labels). It moves to whichever cabinet is behind
                    after a swap; its dot pulses until the first swap. */}
                {!front && (
                  <span className="absolute bottom-full left-1/2 z-10 flex origin-bottom flex-col items-center [scale:calc(1/var(--s,1))] [translate:-50%_0]">
                    <span className="flex items-center gap-1.5 rounded-full bg-[#0077B0] py-1 pr-3 pl-1 font-mono text-[10px] font-medium tracking-[.12em] whitespace-nowrap text-white uppercase shadow-[0_8px_20px_-6px_rgba(0,152,222,.8)] transition-colors duration-200 group-hover:bg-white group-hover:text-brand-cyan max-sm:text-[9px]">
                      <span aria-hidden="true" className="relative grid size-4 place-items-center rounded-full bg-white font-sans text-[10px] leading-none font-bold text-[#0077B0] normal-case group-hover:bg-[#0077B0] group-hover:text-white">
                        {!tried && <span className="absolute inset-0 rounded-full bg-white motion-safe:animate-ping" />}
                        <span className="relative">i</span>
                      </span>
                      <span className="max-sm:hidden">Click to view</span>
                      <span className="sm:hidden">Tap to view</span>
                    </span>
                    {/* The line down to the cabinet's top */}
                    <span className="block h-3 w-px bg-brand-cyan max-sm:h-2" />
                  </span>
                )}
                {/* Label under the floor (kept the same size whatever the cabinet's size) */}
                <span
                  aria-hidden={front || undefined}
                  className={cn(
                    'ev-label absolute top-[calc(100%+14px)] left-1/2 font-mono text-[11px] tracking-[.14em] whitespace-nowrap uppercase max-sm:w-[96px] max-sm:text-center max-sm:text-[9px] max-sm:leading-[1.35] max-sm:tracking-[.08em] max-sm:whitespace-normal',
                    front ? 'text-white' : 'text-white/55',
                  )}
                >
                  <span className={cn('mx-auto mb-1.5 block h-3 w-px', front ? 'bg-brand-red' : 'bg-brand-cyan')} />
                  {it.label}
                  {!front && <span className="sr-only">, bring it to the front</span>}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* A hint, until the visitor has tried it */}
      <span aria-hidden="true" className="absolute right-5 bottom-4 z-30 flex items-center gap-2 font-mono text-[10.5px] tracking-[.16em] text-white/75 uppercase max-sm:right-auto max-sm:left-1/2 max-sm:-translate-x-1/2 max-sm:whitespace-nowrap max-sm:text-[9.5px]">
        <span className="grid size-4 place-items-center rounded-full border border-[#5CC4F4] font-sans text-[10px] leading-none font-bold text-[#5CC4F4] normal-case">i</span>
        <span className="max-sm:hidden">Click the cabinet at the back to bring it forward</span>
        {/* Phones: shorter, so it fits the width of the stage */}
        <span className="sm:hidden">Tap the back cabinet to swap</span>
      </span>

      {/* A light that sweeps across once as the stage comes into view */}
      <span aria-hidden="true" className="ev-sweep pointer-events-none absolute inset-y-0 left-0 z-30 w-[18%] bg-[linear-gradient(90deg,transparent,rgba(92,196,244,.22),transparent)]" />
    </figure>
  );
}
