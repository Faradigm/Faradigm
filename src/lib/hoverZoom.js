// Product photo zoom, on click (17 Nov 2026; was on hover). Click (or tap) the photo and it eases in on the spot clicked;
// while zoomed, moving the mouse pans the enlarged photo (smoothed every frame, so it glides). A second click, Esc, or
// the mouse leaving the photo zooms back out. Keyboard: the photo is a button, Enter or Space zooms on its centre.
// Used on the product page's main photo and the EV module panel; product cards have no zoom (a click opens the product).
//
// Spread the returned props on the photo's frame: an element that clips (overflow-hidden) and holds one <img>.
// While zoomed the frame carries data-zooming (so the hint inside it can fade) and aria-pressed="true". Its name for
// screen readers is the photo's alt text plus the hint's visible words ("Click to zoom"), so what is read matches what is shown.

/** The photo's ease in and out (the point it zooms on is moved separately, every frame). */
export const ZOOM_IMG = 'transition-transform duration-[650ms] ease-[cubic-bezier(.22,.61,.36,1)] will-change-transform motion-reduce:transition-none';

const state = new WeakMap(); // frame -> { x, y, tx, ty, raf }
const zooming = (frame) => 'zooming' in frame.dataset;

function glide(frame, img) {
  const s = state.get(frame);
  s.x += (s.tx - s.x) * 0.16;
  s.y += (s.ty - s.y) * 0.16;
  img.style.transformOrigin = `${s.x.toFixed(2)}% ${s.y.toFixed(2)}%`;
  s.raf = Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > 0.05 ? requestAnimationFrame(() => glide(frame, img)) : 0;
}

/** Where the pointer is on the frame, in % (the centre when there is no pointer, e.g. a key press). */
function spot(frame, e) {
  if (e?.clientX === undefined || (e.type === 'click' && e.detail === 0)) return [50, 50];
  const r = frame.getBoundingClientRect();
  const clamp = (v) => Math.min(100, Math.max(0, v * 100));
  return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)];
}

function zoomOut(frame) {
  const img = frame.querySelector('img');
  if (!img || !zooming(frame)) return;
  img.style.transform = '';
  delete frame.dataset.zooming;
  frame.setAttribute('aria-pressed', 'false');
}

function zoomIn(frame, scale, [tx, ty]) {
  const img = frame.querySelector('img');
  if (!img) return;
  const s = state.get(frame);
  state.set(frame, { x: tx, y: ty, tx, ty, raf: s?.raf || 0 });
  img.style.transformOrigin = `${tx}% ${ty}%`;
  img.style.transform = `scale(${scale})`;
  frame.dataset.zooming = '';
  frame.setAttribute('aria-pressed', 'true');
}

/** @param {number} scale how far the photo zooms in, e.g. 2.2 on the product page */
export function clickZoom(scale = 2.2) {
  const toggle = (frame, e) => (zooming(frame) ? zoomOut(frame) : zoomIn(frame, scale, spot(frame, e)));
  return {
    role: 'button',
    tabIndex: 0,
    'aria-pressed': 'false',
    onClick: (e) => toggle(e.currentTarget, e),
    onKeyDown: (e) => {
      if (e.key === 'Escape') zoomOut(e.currentTarget);
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle(e.currentTarget, null);
      }
    },
    // While zoomed, the mouse pans the photo; leaving the photo zooms back out (touch keeps its tap-to-toggle)
    onPointerMove: (e) => {
      const frame = e.currentTarget;
      if (e.pointerType !== 'mouse' || !zooming(frame)) return;
      const s = state.get(frame);
      [s.tx, s.ty] = spot(frame, e);
      const img = frame.querySelector('img');
      if (!s.raf && img) s.raf = requestAnimationFrame(() => glide(frame, img));
    },
    onPointerLeave: (e) => e.pointerType === 'mouse' && zoomOut(e.currentTarget),
    onBlur: (e) => zoomOut(e.currentTarget),
  };
}

/**
 * The "Click to zoom" hint, bottom right of the photo ("Tap to zoom" on touch screens); it fades while zoomed.
 * Place it inside the frame (which needs `group/zoom relative`), with the two labels from ZOOM_HINT_TEXT.
 */
export const ZOOM_HINT = 'pointer-events-none absolute right-3 bottom-3 z-[2] inline-flex items-center gap-1.5 rounded-pill bg-white/90 px-3 py-1.5 font-mono text-[10.5px] tracking-[.12em] text-brand-navy uppercase shadow-[0_6px_18px_-8px_rgba(3,2,47,.45)] ring-1 ring-line backdrop-blur-sm transition-opacity duration-300 group-data-[zooming]/zoom:opacity-0';
/** The hint's words: one shows where a mouse can hover, the other on touch screens. */
export const ZOOM_HINT_MOUSE = 'hidden [@media(hover:hover)_and_(pointer:fine)]:inline';
export const ZOOM_HINT_TOUCH = 'inline [@media(hover:hover)_and_(pointer:fine)]:hidden';
