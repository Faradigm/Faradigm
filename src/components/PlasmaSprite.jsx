import { useEffect, useRef } from 'react';
import { gsap, MOTION, FINE } from '../lib/motion.js';
import { introOut } from '../lib/intro.js';

// Volt, the chat mascot: a living ball of plasma (drawn on a canvas in the bottom-right corner) with a face
// (an SVG laid over the chat button). Lightning is generated afresh every frame, so it never repeats.

const SIZE = 520; // the canvas square, in CSS px, anchored to the bottom-right corner
const REACH = 300; // how close (px) the pointer must come before arcs reach out to it
const CYAN = '92,196,244', BLUE = '0,152,222', RED = '255,92,97';

/** A jagged lightning path from a to b: repeated midpoint displacement, halving the jitter each pass. */
function boltPoints(ax, ay, bx, by, jitter, passes = 5) {
  let pts = [[ax, ay], [bx, by]];
  let d = jitter;
  for (let k = 0; k < passes; k++) {
    const next = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const nx = y1 - y2, ny = x2 - x1, len = Math.hypot(nx, ny) || 1;
      const o = (Math.random() * 2 - 1) * d;
      next.push([(x1 + x2) / 2 + (nx / len) * o, (y1 + y2) / 2 + (ny / len) * o], [x2, y2]);
    }
    pts = next;
    d /= 2;
  }
  return pts;
}

/** Draws a bolt with a soft coloured halo and a bright core; sometimes forks a short branch off it. */
function drawBolt(ctx, pts, { rgb = CYAN, alpha = 1, width = 1.4, branch = 0.35 } = {}) {
  const path = () => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
  path();
  ctx.strokeStyle = `rgba(${rgb},${0.35 * alpha})`;
  ctx.lineWidth = width * 4;
  ctx.stroke();
  path();
  ctx.strokeStyle = `rgba(255,255,255,${0.95 * alpha})`;
  ctx.lineWidth = width;
  ctx.stroke();
  if (Math.random() < branch && pts.length > 8) {
    const i = 2 + Math.floor(Math.random() * (pts.length - 6));
    const [x, y] = pts[i], [px, py] = pts[i + 3];
    const ang = Math.atan2(py - y, px - x) + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6);
    const len = 14 + Math.random() * 30;
    drawBolt(ctx, boltPoints(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len, len * 0.3, 3), { rgb, alpha: alpha * 0.7, width: width * 0.7, branch: 0 });
  }
}

/**
 * The plasma orb and its lightning, on a canvas behind the chat button. It floats and flickers at rest; arcs
 * reach out to the pointer when it comes near; `hover` makes it surge (bigger, brighter, a crackling corona);
 * each new `strike` fires a bolt up to the chat panel with a flash. It also moves the face (`faceRef`) so the
 * face floats with the orb and looks towards the pointer. Paused while `active` is false.
 *
 * The canvas is sized and a first, hidden frame drawn while the browser is idle after the page loads, not at the
 * moment Volt appears (that is mid-scroll, where the GPU's first-time setup stalled a frame). While the page scrolls it holds
 * its last frame: nobody watches the flicker then, and every redraw sends the whole canvas to the GPU again.
 */
export default function PlasmaSprite({ buttonRef, faceRef, panelRef, active, hover, strike }) {
  const canvas = useRef(null);
  const live = useRef({ hover, strikeAt: -1 });
  live.current.hover = hover;

  useEffect(() => {
    if (strike) live.current.strikeAt = performance.now();
  }, [strike]);

  // 1.5x is plenty for a soft glow, and a quarter fewer pixels to draw than 2x
  const dpr = typeof window === 'undefined' ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  const ready = useRef(false); // sized, and one frame drawn (the GPU has set itself up for these drawings)

  useEffect(() => {
    const cv = canvas.current;
    // Hidden: nothing to do once the warm-up frame is drawn
    if (!cv || (!active && ready.current)) return undefined;
    const warmUp = !active;
    if (!ready.current) { cv.width = SIZE * dpr; cv.height = SIZE * dpr; }
    const ctx = cv.getContext('2d');
    const moving = window.matchMedia(MOTION).matches;
    const fine = window.matchMedia(FINE).matches;
    const pointer = { x: -9999, y: -9999 };
    const onMove = (e) => { pointer.x = e.clientX; pointer.y = e.clientY; };
    if (fine) window.addEventListener('pointermove', onMove);

    // Filaments inside the orb: each turns slowly round the core at its own pace
    const filaments = Array.from({ length: 18 }, () => ({ a: Math.random() * Math.PI * 2, v: (Math.random() - 0.5) * 0.9, red: Math.random() < 0.15 }));
    let surge = 0, near = 0, lastArc = 0, arcs = [], raf = 0, drawn = 0, scrolledAt = -1e9;
    const t0 = performance.now();
    // The canvas and the button are both fixed to the corner, so their boxes are measured once (and again on a resize),
    // not every frame: reading layout each frame forced the page to recalculate mid-scroll, which made scrolling stutter
    let box = cv.getBoundingClientRect();
    let btn = buttonRef.current?.getBoundingClientRect();
    const measure = () => { box = cv.getBoundingClientRect(); btn = buttonRef.current?.getBoundingClientRect(); };
    const onScroll = () => { scrolledAt = performance.now(); };
    window.addEventListener('scroll', onScroll, { passive: true });

    const frame = (now) => {
      const t = (now - t0) / 1000;
      if (!btn) { measure(); raf = requestAnimationFrame(frame); return; }
      // At rest the orb only flickers, so it is redrawn about 24 times a second, and not at all while the page
      // scrolls; it runs at the full frame rate whenever the pointer is near, it surges or it strikes
      const busy = live.current.hover || surge > 0.05 || near > 0.04 || now - live.current.strikeAt < 600;
      if (moving && !busy && drawn && (now - scrolledAt < 300 || now - drawn < 40)) { raf = requestAnimationFrame(frame); return; }
      drawn = now;
      const float = moving ? Math.sin(t * 1.7) * 3.5 : 0;
      const cx = btn.left + btn.width / 2 - box.left;
      const cy = btn.top + btn.height * 0.52 - box.top + float;
      const px = pointer.x - box.left, py = pointer.y - box.top;
      const dist = Math.hypot(px - cx, py - cy);

      surge += ((live.current.hover ? 1 : 0) - surge) * 0.12;
      near += ((dist < REACH && fine && moving ? 1 - dist / REACH : 0) - near) * 0.15;
      const since = (now - live.current.strikeAt) / 1000;
      const striking = since >= 0 && since < 0.55;
      const kick = striking ? Math.max(0, 1 - since / 0.55) : 0;
      const R = 25 * (1 + surge * 0.14 + kick * 0.18 + (moving ? Math.sin(t * 9) * 0.012 : 0));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.globalCompositeOperation = 'lighter';

      // Halo
      const halo = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * (2.4 + surge * 0.8 + kick));
      halo.addColorStop(0, `rgba(${BLUE},${0.45 + surge * 0.25})`);
      halo.addColorStop(1, `rgba(${BLUE},0)`);
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(cx, cy, R * (2.4 + surge * 0.8 + kick), 0, Math.PI * 2); ctx.fill();

      // The glass ball
      ctx.globalCompositeOperation = 'source-over';
      const body = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      body.addColorStop(0, '#2A27A0');
      body.addColorStop(0.7, '#0B0860');
      body.addColorStop(1, '#03022F');
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

      // Filaments from the core to the glass, clipped to the ball
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R - 1, 0, Math.PI * 2); ctx.clip();
      ctx.globalCompositeOperation = 'lighter';
      const count = Math.min(filaments.length, Math.round(6 + surge * 6 + kick * 6));
      for (let i = 0; i < count; i++) {
        const f = filaments[i];
        if (moving) f.a += f.v * 0.016 * (1 + surge * 2);
        // the filament nearest the pointer leans towards it
        let a = f.a;
        if (near > 0.05 && i === 0) a = Math.atan2(py - cy, px - cx);
        const ex = cx + Math.cos(a) * R, ey = cy + Math.sin(a) * R;
        const flick = (moving ? 0.35 + Math.random() * 0.4 : 0.6) * (0.7 + surge * 0.3);
        drawBolt(ctx, boltPoints(cx, cy, ex, ey, R * 0.35, 4), { rgb: f.red ? RED : CYAN, alpha: flick, width: 0.8, branch: 0.2 });
      }
      // Hot core (kept soft at rest so the face reads over it)
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.45);
      core.addColorStop(0, `rgba(255,255,255,${0.4 + surge * 0.3 + kick * 0.3})`);
      core.addColorStop(0.4, `rgba(${CYAN},.4)`);
      core.addColorStop(1, `rgba(${CYAN},0)`);
      ctx.fillStyle = core;
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Rim and a glint on the glass
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = `rgba(${CYAN},${0.75 + surge * 0.25})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.22)';
      ctx.beginPath(); ctx.ellipse(cx - R * 0.42, cy - R * 0.5, R * 0.22, R * 0.11, -0.7, 0, Math.PI * 2); ctx.fill();

      ctx.globalCompositeOperation = 'lighter';
      // Corona: short arcs crackling off the rim while it surges
      if (moving && surge > 0.05) {
        const n = Math.round(surge * 5);
        for (let i = 0; i < n; i++) {
          if (Math.random() > 0.6) continue;
          const a = Math.random() * Math.PI * 2, len = R * (0.5 + Math.random() * 0.9);
          drawBolt(ctx, boltPoints(cx + Math.cos(a) * R, cy + Math.sin(a) * R, cx + Math.cos(a) * (R + len), cy + Math.sin(a) * (R + len), len * 0.35, 3), { alpha: surge, width: 1, branch: 0.3 });
        }
      }
      // Arcs reaching for the pointer: re-drawn in short bursts so they crackle
      if (near > 0.04) {
        if (now - lastArc > 55) {
          lastArc = now;
          const n = 1 + (near > 0.45 ? 1 : 0) + (surge > 0.5 ? 1 : 0);
          arcs = Array.from({ length: n }, () => {
            const a = Math.atan2(py - cy, px - cx) + (Math.random() - 0.5) * 0.5;
            // The tip stops short of the pointer when it is far, and touches it when close
            const reach = Math.min(dist, 40 + near * dist);
            const tx = cx + Math.cos(a) * reach + (Math.random() - 0.5) * 10, ty = cy + Math.sin(a) * reach + (Math.random() - 0.5) * 10;
            return boltPoints(cx + Math.cos(a) * R, cy + Math.sin(a) * R, tx, ty, reach * 0.22, 6);
          });
        }
        arcs.forEach((pts, i) => drawBolt(ctx, pts, { rgb: i === 2 ? RED : CYAN, alpha: Math.min(1, near * 1.6), width: 1.3, branch: 0.5 }));
      }
      // The strike: a bolt up to the chat panel, and a flash
      if (striking) {
        const p = panelRef.current?.getBoundingClientRect();
        const tx = p ? Math.min(p.right - box.left - 60, cx - 20) : cx - 80;
        const ty = p ? p.bottom - box.top - 4 : cy - 160;
        for (let k = 0; k < 2; k++) drawBolt(ctx, boltPoints(cx, cy - R, tx + (Math.random() - 0.5) * 30, ty, 36, 6), { alpha: kick, width: 2.2 - k, branch: 0.7 });
        const flash = ctx.createRadialGradient(cx, cy, 0, cx, cy, SIZE * 0.6);
        flash.addColorStop(0, `rgba(255,255,255,${0.35 * kick})`);
        flash.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = flash;
        ctx.fillRect(0, 0, SIZE, SIZE);
      }

      // The face rides along: floats with the orb and leans towards the pointer
      if (faceRef.current) {
        const lean = near > 0.04 ? Math.min(1, near * 2) : 0;
        const fx = dist ? ((px - cx) / dist) * 3 * lean : 0, fy = dist ? ((py - cy) / dist) * 3 * lean : 0;
        faceRef.current.style.transform = `translate(${fx}px, ${float + fy}px) scale(${1 + surge * 0.12 + kick * 0.15})`;
      }
      if (moving && !warmUp) raf = requestAnimationFrame(frame);
    };
    let idle = 0;
    if (warmUp) {
      // Still hidden: draw one frame while the browser is idle after the page loads, and read a pixel back so the
      // GPU does its first-time setup for these drawings now. Left to Volt's first appearance, that setup lands
      // mid-scroll as a long stall.
      // While the opening intro plays, that is the moment it rests on the logo (nothing on screen moves then).
      const go = () => { frame(performance.now()); ctx.getImageData(0, 0, 1, 1); ready.current = true; };
      if (!introOut()) idle = setTimeout(go, 2900);
      else idle = 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 4000 }) : setTimeout(go, 1500);
    } else {
      ready.current = true;
      raf = requestAnimationFrame(frame);
    }
    // Reduced motion draws one still frame; it is redrawn when the window resizes
    const onResize = () => { measure(); if (!moving && !warmUp) requestAnimationFrame(frame); };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      if ('cancelIdleCallback' in window) cancelIdleCallback(idle);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [active, dpr, buttonRef, faceRef, panelRef]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      style={{ width: SIZE, height: SIZE }}
      className={`pointer-events-none fixed right-0 bottom-0 z-[49] transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}

/**
 * Volt's face: glowing eyes and a mouth, in an SVG. `mood` swaps the expression (idle: round eyes and a smile;
 * excited: happy ^ ^ eyes and an open grin; zap: squeezed > < eyes); `talking` works the mouth. Blinks at random.
 */
export function PlasmaFace({ mood = 'idle', talking = false, className }) {
  const root = useRef(null);
  useEffect(() => {
    if (!window.matchMedia(MOTION).matches) return undefined;
    const eyes = root.current.querySelectorAll('[data-m=eye]');
    let next;
    const blink = () => {
      gsap.timeline({ onComplete: () => { next = gsap.delayedCall(gsap.utils.random(2, 5), blink); } })
        .to(eyes, { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.07 })
        .to(eyes, { scaleY: 1, duration: 0.12 });
    };
    next = gsap.delayedCall(1.4, blink);
    return () => next?.kill();
  }, []);
  useEffect(() => {
    if (!window.matchMedia(MOTION).matches) return undefined;
    const mouth = root.current.querySelectorAll('[data-m=mouth]');
    const tw = talking
      ? gsap.to(mouth, { scaleY: 0.25, transformOrigin: '50% 0%', duration: 0.1, yoyo: true, repeat: -1, ease: 'sine.inOut' })
      : gsap.to(mouth, { scaleY: 1, duration: 0.12 });
    return () => tw.kill();
  }, [talking]);

  const show = (m) => ({ opacity: mood === m ? 1 : 0, transition: 'opacity .12s' });
  // A dark outline first, so the white face stands out from the bright plasma, then a cyan glow
  const glow = { filter: 'drop-shadow(0 0 1px #03022F) drop-shadow(0 0 1.5px #03022F) drop-shadow(0 0 3px #5CC4F4)' };
  return (
    <svg ref={root} viewBox="0 0 40 40" aria-hidden="true" className={className} style={glow}>
      {/* idle: round eyes, small smile */}
      <g style={show('idle')}>
        <g data-m="eye"><ellipse cx="13.5" cy="16" rx="3.4" ry="4.4" fill="#fff" /></g>
        <g data-m="eye"><ellipse cx="26.5" cy="16" rx="3.4" ry="4.4" fill="#fff" /></g>
        <path data-m="mouth" d="M15.5 25 Q20 29 24.5 25" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* excited: ^ ^ and an open grin */}
      <g style={show('excited')}>
        <path d="M10 17.5 L13.5 13.5 L17 17.5 M23 17.5 L26.5 13.5 L30 17.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path data-m="mouth" d="M14 23.5 Q20 32 26 23.5 Z" fill="#fff" />
      </g>
      {/* zap: > < and a little o */}
      <g style={show('zap')}>
        <path d="M10.5 13 L15.5 16 L10.5 19 M29.5 13 L24.5 16 L29.5 19" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="20" cy="26" rx="2.6" ry="3" fill="#fff" />
      </g>
    </svg>
  );
}
