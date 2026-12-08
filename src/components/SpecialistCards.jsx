import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { optimize } from '../lib/catalog.js';
import { cn, hasIntersectionObserver, prefersReducedMotion } from '../lib/env.js';
import { uiScale } from '../lib/uiScale.js';

// Our DC Specialists (About, 20 Nov 2026, after the team's reference). 27 Nov 2026: each person is their photo, whole
// and clean in the shape the team's photos are taken in (landscape 3:2, see cardPhoto below), with the name, role and
// bio set straight on the page under it (no card or panel behind them), always on show. No hover effects (the cards
// used to lift, tilt, zoom the photo and open the bio on hover).
//
// While every card fits the width they stand still, centred. Once they do not (more members, or a phone) the row
// becomes an endless loop: it glides from right to left, pauses under the pointer, and can be dragged either way
// (mouse or touch); ‹ › (over the cards at the left and right) move it one card. With reduced motion it does not glide, but can still be dragged.

const SPEED = 36; // px a second
const GAP = 36;

// 27 Nov 2026: the cards take the shape the team's photos are taken in (landscape 3:2), so each photo shows whole.
// Cloudinary sends it at 840 px wide (twice the card, for sharp screens); a photo of another shape is cut to 3:2
// around the face. Bundled photos (the portraits of Amit Raje and Arati Nath) are fitted by object-cover, kept to
// the face.
const cardPhoto = (url) =>
  url && url.startsWith('https://res.cloudinary.com/') ? url.replace('/image/upload/', '/image/upload/f_auto,q_auto,c_fill,g_face,ar_3:2,w_840/') : optimize(url, 840);

function Card({ p, copy }) {
  return (
    <li aria-hidden={copy || undefined} className="w-[clamp(280px,28vw,380px)] shrink-0">
      {/* The photo, whole and clean. 8 Dec 2026: a hairline border (the ring it had is a box-shadow, which the site turns
          off), so the white-ground photos keep their edge on the white band */}
      <div className="relative aspect-[3/2] overflow-hidden rounded-md border border-line bg-[#E9EBF1]">
        <img
          src={cardPhoto(p.image)}
          alt={copy ? '' : p.name}
          loading="lazy"
          decoding="async"
          draggable="false"
          width="380"
          height="253"
          className="absolute inset-0 size-full object-cover object-[50%_22%]"
        />
      </div>
      {/* Under it, straight on the page (no box): a short cyan line, the name, the role and the bio, always on show.
          The bio is in the page's main ink colour, not the grey of side notes, so it reads clearly (27 Nov 2026) */}
      <div className="pt-5 pr-2">
        <span aria-hidden="true" className="block h-[3px] w-10 bg-brand-cyan" />
        <h3 className="mt-3.5 mb-0 font-display text-[1.4rem] leading-tight font-extrabold tracking-[-.01em] text-heading not-italic">{p.name}</h3>
        {/* text-left!: the About page justifies its paragraphs. The cyan is set directly: .text-brand-cyan in
            index.css follows the theme instead */}
        {p.role && <p className="mt-1.5 mb-0 font-mono text-[11.5px] leading-[1.5] font-semibold tracking-[.14em] text-[#0073AE] uppercase text-left!">{p.role}</p>}
        {p.bio && <p className="mt-3 mb-0 text-[15.5px] leading-[1.65] font-medium text-ink text-left!">{p.bio}</p>}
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
    // One set's width, measured when it changes: reading it on every frame made the browser redo the layout each time
    let span = 0;
    const ro = new ResizeObserver(() => { span = first.current.scrollWidth + GAP * uiScale(); });
    ro.observe(first.current);
    span = first.current.scrollWidth + GAP * uiScale();
    const wrap = (v) => ((v % span) - span) % span;
    const paint = () => { el.style.transform = `translate3d(${x}px,0,0)`; };
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!drag && !hover) { x = wrap(x - SPEED * dt); paint(); }
      raf = requestAnimationFrame(tick);
    };
    // The glide runs only while the row is on screen
    const run = (on) => {
      if (on && !raf && !prefersReducedMotion) { last = performance.now(); raf = requestAnimationFrame(tick); }
      if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const io = hasIntersectionObserver ? new IntersectionObserver(([e]) => run(e.isIntersecting), { rootMargin: '100px 0px' }) : null;
    if (io) io.observe(vp); else run(true);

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
      const step = first.current.firstElementChild.getBoundingClientRect().width + GAP * uiScale();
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
      io?.disconnect();
      ro.disconnect();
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
  // 4 Dec 2026: the arrows sit over the cards at the left and right edges, level with the middle of the photos (the
  // viewport's 8px top padding plus half a photo: a card is clamp(280px,28vw,380px) wide and its photo 3:2), white
  // on the photos; the "Drag or use the arrows" line under the row is gone
  const arrow = 'absolute top-[calc(8px+clamp(280px,28vw,380px)/3)] z-10 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-white pb-0.5 text-[26px] leading-none text-heading transition-colors duration-200 hover:border-brand-navy hover:bg-brand-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan max-sm:size-10';

  return (
    <div className="relative">
      <div
        ref={viewport}
        role="region"
        aria-label="Our DC Specialists"
        className={cn(
          'overflow-hidden py-2',
          loop && 'cursor-grab touch-pan-y select-none data-[dragging]:cursor-grabbing [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]',
        )}
      >
        <div ref={track} className={cn('flex w-max will-change-transform', !loop && 'mx-auto')} style={{ gap: `${GAP / 15}rem` }}>
          <ul ref={first} className="m-0 flex list-none p-0" style={{ gap: `${GAP / 15}rem` }}>
            {team.map((p) => <Card key={p.id || p.name} p={p} />)}
          </ul>
          {/* The second copy is only there for the loop */}
          {loop && (
            <ul aria-hidden="true" className="m-0 flex list-none p-0" style={{ gap: `${GAP / 15}rem` }}>
              {team.map((p) => <Card key={`${p.id || p.name}-2`} p={p} copy />)}
            </ul>
          )}
        </div>
      </div>
      {loop && (
        <>
          <button type="button" aria-label="Previous specialist" onClick={() => nudge(-1)} className={cn(arrow, 'left-3 max-sm:left-2')}>‹</button>
          <button type="button" aria-label="Next specialist" onClick={() => nudge(1)} className={cn(arrow, 'right-3 max-sm:right-2')}>›</button>
        </>
      )}
    </div>
  );
}
