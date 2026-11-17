// Product photos zoom under the mouse (17 Nov 2026; refined the same day to feel calmer and more premium).
// While the cursor is over a photo it eases in and the enlarged area glides after the cursor (smoothed every frame, so
// it never jumps); it eases back out when the cursor leaves. Cards zoom gently; the product page is a true magnifier.
//
// Put the returned handlers on the photo's frame, or on any element around it (a card whose link overlay sits on top
// of the photo still gets the events). The frame is the element marked data-zoom; it must clip (overflow-hidden) and
// hold one <img>. While zooming the frame carries data-zooming, so a hint inside it can fade out.
// Mouse only: touch and pen keep their normal tap behaviour.

/** The photo's ease in and out (the point it zooms on is moved separately, smoothly, every frame). */
export const ZOOM_IMG = 'transition-transform duration-[650ms] ease-[cubic-bezier(.22,.61,.36,1)] will-change-transform motion-reduce:transition-none';

const frameOf = (el) => (el.matches('[data-zoom]') ? el : el.querySelector('[data-zoom]'));
const state = new WeakMap(); // frame -> { x, y, tx, ty, raf }

function glide(frame, img) {
  const s = state.get(frame);
  s.x += (s.tx - s.x) * 0.16;
  s.y += (s.ty - s.y) * 0.16;
  img.style.transformOrigin = `${s.x.toFixed(2)}% ${s.y.toFixed(2)}%`;
  s.raf = Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > 0.05 ? requestAnimationFrame(() => glide(frame, img)) : 0;
}

function reset(frame) {
  const img = frame?.querySelector('img');
  if (!img) return;
  img.style.transform = '';
  delete frame.dataset.zooming;
}

/**
 * @param {number} scale how far the photo zooms: about 1.12 on cards (a gentle lift), 2.2 on the product page (a magnifier)
 * @param {number} follow how far the zoomed area follows the cursor, 0–1 (cards follow a little, the magnifier fully)
 */
export function hoverZoom(scale = 2, follow = 1) {
  const move = (e) => {
    if (e.pointerType !== 'mouse') return;
    const frame = frameOf(e.currentTarget);
    const img = frame?.querySelector('img');
    if (!img) return;
    const r = frame.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return reset(frame); // on the card, but not on the photo
    const tx = 50 + (x * 100 - 50) * follow;
    const ty = 50 + (y * 100 - 50) * follow;
    let s = state.get(frame);
    if (!s || !('zooming' in frame.dataset)) {
      // Entering: start right where the cursor is, so the zoom opens on that spot
      s = { x: tx, y: ty, tx, ty, raf: s?.raf || 0 };
      state.set(frame, s);
      img.style.transformOrigin = `${tx}% ${ty}%`;
      frame.dataset.zooming = '';
      img.style.transform = `scale(${scale})`;
      return;
    }
    s.tx = tx;
    s.ty = ty;
    if (!s.raf) s.raf = requestAnimationFrame(() => glide(frame, img));
  };
  return {
    onPointerEnter: move,
    onPointerMove: move,
    onPointerLeave: (e) => reset(frameOf(e.currentTarget)),
  };
}

/**
 * The product page's "Hover to zoom" hint, bottom right of the photo: shown only where a mouse can hover, fading out
 * while the photo is zoomed. Place it inside the data-zoom frame (which needs `group/zoom relative`).
 */
export const ZOOM_HINT = 'pointer-events-none absolute right-3 bottom-3 z-[2] hidden items-center gap-1.5 rounded-pill bg-white/90 px-3 py-1.5 font-mono text-[10.5px] tracking-[.12em] text-brand-navy uppercase shadow-[0_6px_18px_-8px_rgba(3,2,47,.45)] ring-1 ring-line backdrop-blur-sm transition-opacity duration-300 group-data-[zooming]/zoom:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:inline-flex';
