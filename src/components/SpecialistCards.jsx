import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { optimize } from '../lib/catalog.js';
import { cn, prefersReducedMotion } from '../lib/env.js';

// Our DC Specialists (About, 20 Nov 2026, after the team's reference): tall rounded portrait cards, the photo filling
// the card, a navy fade at its foot with the name and role over it. The bio (25 Nov 2026, it was for screen readers
// only): on a computer it opens under the role when the pointer is on the card (the row pauses then) or the card has
// keyboard focus, the fade rising behind it; on touch screens, which have no hover, it is always shown.
//
// While every card fits the width they stand still, centred. Once they do not (more members, or a phone) the row
// becomes an endless loop: it glides from right to left, pauses under the pointer, and can be dragged either way
// (mouse or touch); ‹ › move it one card. With reduced motion it does not glide, but can still be dragged.

const SPEED = 36; // px a second
const GAP = 24;

function Card({ p, copy }) {
  return (
    <li
      aria-hidden={copy || undefined}
      // Focusable, so keyboard users can open the bio too (the loop's copies are not)
      tabIndex={copy || !p.bio ? undefined : 0}
      className="group/card relative outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan focus-visible:ring-offset-2 aspect-[9/16] w-[clamp(230px,21vw,290px)] shrink-0 overflow-hidden rounded-[18px] bg-brand-navy-deep shadow-[0_24px_48px_-30px_rgba(3,2,47,.6)]">
      <img
        src={optimize(p.image, 600)}
        alt={copy ? '' : p.name}
        loading="lazy"
        decoding="async"
        draggable="false"
        width="290"
        height="516"
        className="absolute inset-0 size-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover/card:scale-[1.04]"
      />
      {/* The navy fade the words sit on; it rises behind an open bio */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-x-0 bottom-0 h-[52%] bg-[linear-gradient(0deg,rgba(3,2,47,.97)_10%,rgba(3,2,47,.72)_45%,rgba(3,2,47,0))] transition-[height] duration-500 ease-[cubic-bezier(.16,1,.3,1)]',
          p.bio && 'group-hover/card:h-[84%] group-focus-visible/card:h-[84%] [@media(hover:none)]:h-[84%]',
        )}
      />
      <div className="absolute inset-x-0 bottom-0 px-6 pb-6">
        <span aria-hidden="true" className="mb-4 block h-0.5 w-9 bg-brand-cyan transition-[width] duration-500 group-hover/card:w-16" />
        <h3 className="m-0 font-display text-[1.2rem] leading-tight font-bold text-white not-italic">{p.name}</h3>
        {/* text-left!: the About page justifies its paragraphs, which spread a two-line role across the card */}
        <p className="mt-1.5 mb-0 font-mono text-[10.5px] leading-[1.5] tracking-[.14em] text-[#5CC4F4] uppercase text-left!">{p.role}</p>
        {p.bio && (
          // Closed (no height) until hover or focus on a computer; always open on touch screens. Still in the page
          // when closed, so screen readers and search engines read it
          <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover/card:grid-rows-[1fr] group-hover/card:opacity-100 group-focus-visible/card:grid-rows-[1fr] group-focus-visible/card:opacity-100 [@media(hover:none)]:grid-rows-[1fr] [@media(hover:none)]:opacity-100">
            <div className="min-h-0 overflow-hidden">
              <p className="mt-3 mb-0 text-[13px] leading-[1.55] text-white/80 text-left!">{p.bio}</p>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

export default function SpecialistCards({ team }) {
  const viewport = useRef(null);
  const first = useRef(null);
  const track = useRef(null);
  const [loop, setLoop] = useState(false);

  // Loop only when one set of cards is wider than the room for it
  useLayoutEffect(() => {
    const vp = viewport.current;
    if (!vp) return undefined;
    const check = () => setLoop(first.current.scrollWidth > vp.clientWidth);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(vp);
    return () => ro.disconnect();
  }, [team.length]);

  // The glide and the drag: one offset x, kept within one set's width so the copy takes over seamlessly
  useEffect(() => {
    if (!loop) return undefined;
    const vp = viewport.current;
    const el = track.current;
    let x = 0;
    let last = performance.now();
    let raf = 0;
    let hover = false;
    let drag = null; // { id, startX, startOffset, moved }
    const span = () => first.current.scrollWidth + GAP;
    const wrap = (v) => { const w = span(); return ((v % w) - w) % w; };
    const paint = () => { el.style.transform = `translate3d(${x}px,0,0)`; };
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!drag && !hover && !prefersReducedMotion) { x = wrap(x - SPEED * dt); paint(); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const down = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      drag = { id: e.pointerId, startX: e.clientX, startOffset: x, moved: false };
      vp.setPointerCapture?.(e.pointerId);
      vp.dataset.dragging = '';
    };
    const move = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.startX;
      if (Math.abs(dx) > 4) drag.moved = true;
      x = wrap(drag.startOffset + dx);
      paint();
    };
    const up = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      vp.releasePointerCapture?.(e.pointerId);
      delete vp.dataset.dragging;
      drag = null;
    };
    const enter = (e) => { if (e.pointerType === 'mouse') hover = true; };
    const leave = () => { hover = false; };
    const nudge = (e) => {
      const dir = Number(e.detail);
      const step = first.current.firstElementChild.getBoundingClientRect().width + GAP;
      el.style.transition = 'transform .5s cubic-bezier(.2,.7,.2,1)';
      x = wrap(x - dir * step);
      paint();
      setTimeout(() => { el.style.transition = ''; }, 520);
    };
    vp.addEventListener('pointerdown', down);
    vp.addEventListener('pointermove', move);
    vp.addEventListener('pointerup', up);
    vp.addEventListener('pointercancel', up);
    vp.addEventListener('pointerenter', enter);
    vp.addEventListener('pointerleave', leave);
    vp.addEventListener('specialists-nudge', nudge);
    return () => {
      cancelAnimationFrame(raf);
      vp.removeEventListener('pointerdown', down);
      vp.removeEventListener('pointermove', move);
      vp.removeEventListener('pointerup', up);
      vp.removeEventListener('pointercancel', up);
      vp.removeEventListener('pointerenter', enter);
      vp.removeEventListener('pointerleave', leave);
      vp.removeEventListener('specialists-nudge', nudge);
      el.style.transform = '';
    };
  }, [loop, team.length]);

  const nudge = (dir) => viewport.current?.dispatchEvent(new CustomEvent('specialists-nudge', { detail: dir }));
  const arrow = 'grid size-11 cursor-pointer place-items-center rounded-full border border-line-control bg-surface-raised text-xl leading-none text-heading transition-colors duration-200 hover:border-brand-navy hover:bg-brand-navy hover:text-white';

  return (
    <div>
      <div
        ref={viewport}
        role="region"
        aria-label="Our DC Specialists"
        className={cn(
          'overflow-hidden py-2',
          loop && 'cursor-grab touch-pan-y select-none data-[dragging]:cursor-grabbing [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]',
        )}
      >
        <div ref={track} className={cn('flex w-max will-change-transform', !loop && 'mx-auto')} style={{ gap: GAP }}>
          <ul ref={first} className="m-0 flex list-none p-0" style={{ gap: GAP }}>
            {team.map((p) => <Card key={p.id || p.name} p={p} />)}
          </ul>
          {/* The second copy is only there for the loop */}
          {loop && (
            <ul aria-hidden="true" className="m-0 flex list-none p-0" style={{ gap: GAP }}>
              {team.map((p) => <Card key={`${p.id || p.name}-2`} p={p} copy />)}
            </ul>
          )}
        </div>
      </div>
      {loop && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button type="button" aria-label="Previous specialist" onClick={() => nudge(-1)} className={arrow}>‹</button>
          <span className="font-mono text-[11px] tracking-[.14em] text-muted uppercase">Drag or use the arrows</span>
          <button type="button" aria-label="Next specialist" onClick={() => nudge(1)} className={arrow}>›</button>
        </div>
      )}
    </div>
  );
}
