import { useCallback, useEffect, useRef, useState } from 'react';
import { cn, prefersReducedMotion as reduce } from '../../lib/env.js';
import {
  CHARGE_MS, DRAIN_MS, HOLD_MS, REST, SOCKET, cablePath, chargeColors, inBoard,
} from './plugMath.js';

const mono = 'IBM Plex Mono,monospace';
// The energy window on the cell's front face (cell-local units), and its liquid surface: a wave two
// periods wider than the window, so sliding it one period (50) left loops seamlessly
// LIFT makes the cell taller: its bottom (and the cable port) stay put, the top rises by LIFT
const LIFT = 14;
const TOP = 150 - LIFT; // top edge of the front face
const WIN = { x: 105, y: 186 - LIFT, w: 100, h: 112 + LIFT };
const WAVE = `M${WIN.x - 50} 0${'q12.5 -3.2 25 0t25 0'.repeat(4)}V${WIN.h + 10}H${WIN.x - 50}Z`;

// First-visit hints. A "ghost" plug glides along this arc from where the plug rests into the socket,
// showing what to do; a dashed guide with an arrowhead traces the same route.
const ARC = { x: 402, y: 176 }; // control point of the ghost's curve REST -> SOCKET
const GUIDE = `M${REST.x + 4} ${REST.y - 30}Q${ARC.x + 8} ${ARC.y + 16} ${SOCKET.x - 26} ${SOCKET.y + 18}`;
const DEMO_MS = 4200; // one demonstration: appear, glide, "click" into the socket, fade, pause
const onArc = (t) => ({
  x: (1 - t) ** 2 * REST.x + 2 * (1 - t) * t * ARC.x + t ** 2 * SOCKET.x,
  y: (1 - t) ** 2 * REST.y + 2 * (1 - t) * t * ARC.y + t ** 2 * SOCKET.y,
});
// The HTML labels are placed over the drawing in % of its box (viewBox 0 -18 640 418)
const at = (x, y) => ({ left: `${(x / 640) * 100}%`, top: `${((y + 18) / 418) * 100}%` });

/**
 * Charging demo (Faradigm® Ultracapacitors page): plug the adapter into the switchboard, flip the switch, and the cell charges
 * 0 -> 100% on a loop while power flows (current runs board -> cell). Drag or tap the plug;
 * Enter/Space work on both the plug and the switch. `running` is false while off screen.
 */
export default function PlugScene({ running }) {
  const svgRef = useRef(null);
  const plugRef = useRef(null);
  const drag = useRef({ grab: { x: 0, y: 0 }, down: { x: 0, y: 0 }, moved: false, wasPlugged: false });
  const posRef = useRef({ ...REST });
  const tweenRaf = useRef(null);
  const charge = useRef({ level: 0, hold: 0 });

  const [plugged, setPlugged] = useState(false);
  const [switchOn, setSwitchOn] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [near, setNear] = useState(false);
  const [idle, setIdle] = useState(true); // the plug bobs until the visitor touches it
  // Hints for first-time visitors: shown until they have done each step once, then never again
  const [touched, setTouched] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const ghostRef = useRef(null);
  const ghostCableRef = useRef(null);
  const [burst, setBurst] = useState(0);
  const cableRef = useRef(null);
  const flowRef = useRef(null);
  const [full, setFull] = useState(false);
  const [bubbling, setBubbling] = useState(false);
  // Refs for what changes every frame. Charging and dragging write these straight to the SVG, so React
  // only re-renders the scene when something actually changes state (plugged, switched, full), never per frame.
  const flags = useRef({ full: false, bubbling: false, near: false });
  const liquidRef = useRef(null);
  const glowRef = useRef(null);
  const pctRef = useRef(null);
  const lcdRef = useRef(null);
  const bubblesRef = useRef(null);
  const topCableRef = useRef(null);
  const topPlugRef = useRef(null);

  const powered = plugged && switchOn;
  const stage = !plugged ? 1 : !switchOn ? 2 : 3;
  const hintPlug = !touched && !plugged;
  const hintSwitch = plugged && !switchOn && !flipped;

  // Plug position (plus the idle hover offset): the plug, its on-top copy and every cable path move together
  const paintPos = useCallback((p, bob = 0) => {
    const t = `translate(${p.x.toFixed(1)} ${(p.y + bob).toFixed(1)})`;
    plugRef.current?.setAttribute('transform', t);
    topPlugRef.current?.setAttribute('transform', t);
    const d = cablePath({ x: p.x, y: p.y + bob });
    cableRef.current?.setAttribute('d', d);
    flowRef.current?.setAttribute('d', d);
    topCableRef.current?.setAttribute('d', d);
  }, []);
  const move = useCallback((p) => {
    posRef.current = p;
    paintPos(p);
  }, [paintPos]);
  const setNearOnce = useCallback((v) => {
    if (flags.current.near === v) return;
    flags.current.near = v;
    setNear(v);
  }, []);

  // Charge level: liquid height, glow, readouts and the red -> amber -> green colour (CSS variables)
  const paintCharge = useCallback((level, poweredNow) => {
    const svg = svgRef.current;
    if (!svg) return;
    const { lo, hi } = chargeColors(level);
    svg.style.setProperty('--hi', hi);
    svg.style.setProperty('--lo', lo);
    const top = level > 0 ? WIN.y + WIN.h * (1 - level) : WIN.y + WIN.h + 4;
    liquidRef.current?.setAttribute('transform', `translate(0 ${top.toFixed(2)})`);
    if (glowRef.current) glowRef.current.style.opacity = (level * 0.9).toFixed(3);
    const pct = Math.round(level * 100);
    if (pctRef.current) pctRef.current.textContent = `${pct}%`;
    if (lcdRef.current && poweredNow) lcdRef.current.textContent = `IN ${pct}% · ON`;
    bubblesRef.current?.style.setProperty('--rise', `${-(level * WIN.h - 10)}px`);
  }, []);

  useEffect(() => () => cancelAnimationFrame(tweenRaf.current), []);

  const tween = useCallback((to, done) => {
    cancelAnimationFrame(tweenRaf.current);
    const from = { ...posRef.current };
    const t0 = performance.now();
    const dur = reduce ? 0 : 420;
    const frame = (now) => {
      const p = dur ? Math.min(1, (now - t0) / dur) : 1;
      const e = 1 - Math.pow(1 - p, 3);
      move({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e });
      if (p < 1) tweenRaf.current = requestAnimationFrame(frame);
      else done?.();
    };
    frame(t0);
  }, [move]);

  const plugIn = useCallback(() => {
    move({ ...SOCKET });
    setTouched(true);
    setPlugged(true);
    setIdle(false);
    setBurst((n) => n + 1);
  }, [move]);
  const goHome = useCallback(() => tween(REST, () => setIdle(true)), [tween]);

  // Charge loop: fill 0 -> 100%, flash, hold, then start again from 0 while power flows.
  // Sleeps when nothing is moving; re-runs when power or visibility changes.
  useEffect(() => {
    const s = charge.current;
    const f = flags.current;
    // State changes only on the few moments that change the markup, never on every frame
    const setFullOnce = (v) => { if (f.full !== v) { f.full = v; setFull(v); } };
    const setBubblingOnce = (v) => { if (f.bubbling !== v) { f.bubbling = v; setBubbling(v); } };
    if (reduce) {
      s.level = powered ? 1 : 0;
      paintCharge(s.level, powered);
      return undefined;
    }
    if (!running) return undefined;
    let raf;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (powered) {
        if (s.hold > 0) {
          s.hold -= dt;
          if (s.hold <= 0) {
            s.level = 0;
            setFullOnce(false);
          }
        } else {
          s.level = Math.min(1, s.level + dt / CHARGE_MS);
          if (s.level >= 1) {
            s.hold = HOLD_MS;
            setFullOnce(true);
          }
        }
      } else {
        s.hold = 0;
        setFullOnce(false);
        s.level = Math.max(0, s.level - dt / DRAIN_MS);
      }
      setBubblingOnce(powered && s.level > 0.06);
      paintCharge(s.level, powered);
      if (powered || s.level > 0) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [powered, running, paintCharge]);

  // Idle hint: the plug hovers gently until the visitor touches it. The plug and the cable's end move
  // together (so the cable never detaches), written straight to the SVG each frame rather than through
  // React state, so the hover doesn't re-render the whole scene 60 times a second.
  useEffect(() => {
    const place = (bob) => paintPos(posRef.current, bob);
    if (!idle || reduce || !running) return undefined;
    let raf;
    const t0 = performance.now();
    const loop = (now) => {
      place(-3 + 3 * Math.cos(((now - t0) / 2400) * 2 * Math.PI));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      place(0);
    };
  }, [idle, running, paintPos]);

  // The ghost demonstration: fade in on the plug, glide along the arc, press into the socket, fade out,
  // pause, repeat. Written straight to the SVG each frame (no React re-render); only while visible.
  useEffect(() => {
    const g = ghostRef.current;
    if (!hintPlug || reduce || !running || !g) return undefined;
    let raf;
    const t0 = performance.now() + 700; // a short beat before the first demonstration
    const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
    const loop = (now) => {
      const t = Math.max(0, now - t0) % DEMO_MS;
      const travel = ease(Math.min(1, Math.max(0, (t - 450) / 1500)));
      const opacity = now < t0 ? 0 : t < 450 ? t / 450 : t < 2500 ? 1 : t < 3000 ? 1 - (t - 2500) / 500 : 0;
      const press = t > 1950 && t < 2350 ? 0.8 : 1; // the fingertip "clicks" the plug home
      const { x, y } = onArc(travel);
      g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      g.setAttribute('opacity', (opacity * 0.9).toFixed(2));
      // the ghost drags its own wire from the cell's port, exactly like the real cable
      ghostCableRef.current?.setAttribute('d', cablePath({ x, y }));
      ghostCableRef.current?.setAttribute('opacity', (opacity * 0.9).toFixed(2));
      g.querySelector('[data-tap]')?.setAttribute('transform', `translate(16 14) scale(${press})`);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [hintPlug, running]);

  // touch-action is not honoured on SVG children in every browser, so also block the scroll here
  useEffect(() => {
    const el = plugRef.current;
    const stop = (e) => e.preventDefault();
    el.addEventListener('touchstart', stop, { passive: false });
    el.addEventListener('touchmove', stop, { passive: false });
    return () => {
      el.removeEventListener('touchstart', stop);
      el.removeEventListener('touchmove', stop);
    };
  }, []);

  const toSvg = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svgRef.current.getScreenCTM().inverse());
  // Catch radius is never smaller than a fingertip on screen
  const isNear = (p) => {
    const px = svgRef.current.getScreenCTM()?.a || 1;
    return Math.hypot(p.x - SOCKET.x, p.y - SOCKET.y) < Math.max(42, 44 / px) || inBoard(p);
  };

  const onPointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(tweenRaf.current);
    const d = drag.current;
    d.wasPlugged = plugged;
    d.down = { x: e.clientX, y: e.clientY };
    d.moved = false;
    const p = toSvg(e);
    d.grab = { x: posRef.current.x - p.x, y: posRef.current.y - p.y };
    if (plugged) setPlugged(false);
    setDragging(true);
    setIdle(false);
    setTouched(true);
  };
  const onPointerMove = (e) => {
    if (!dragging) return;
    const d = drag.current;
    if (Math.hypot(e.clientX - d.down.x, e.clientY - d.down.y) > 8) d.moved = true;
    const p = toSvg(e);
    const next = { x: Math.max(24, Math.min(616, p.x + d.grab.x)), y: Math.max(24, Math.min(330, p.y + d.grab.y)) };
    setNearOnce(isNear(next));
    move(next);
  };
  const onDrop = () => {
    if (!dragging) return;
    const d = drag.current;
    setDragging(false);
    setNearOnce(false);
    if (!d.moved) return d.wasPlugged ? goHome() : tween(SOCKET, plugIn); // a tap toggles
    return isNear(posRef.current) ? plugIn() : goHome();
  };
  const onPlugKey = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    setTouched(true);
    if (plugged) {
      setPlugged(false);
      goHome();
    } else {
      setIdle(false);
      tween(SOCKET, plugIn);
    }
  };
  const flip = () => {
    setFlipped(true);
    setSwitchOn((on) => !on);
  };
  const onSwitchKey = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    flip();
  };

  const level = charge.current.level;
  const pct = Math.round(level * 100);
  const { lo, hi } = chargeColors(level);
  // Liquid surface height; at 0% it sits just below the window so no sliver shows
  const fillTop = level > 0 ? WIN.y + WIN.h * (1 - level) : WIN.y + WIN.h + 4;
  const pos = posRef.current;
  const path = cablePath(pos);
  // The plug's artwork. The wall switch is drawn after the plug (so Tab reaches the plug first), which would
  // cover the plug while it is moved over the switch; a non-interactive copy is drawn on top while it moves.
  const plugArt = (
    <g transform="scale(.75)">
      <rect x="-45" y="-48" width="90" height="100" fill="transparent" />
      <rect x="-19" y="-23" width="38" height="44" rx="3" fill="#29166F" stroke="#0093DD" strokeWidth="1.5" className="group-focus-visible/plug:stroke-focus group-focus-visible/plug:stroke-3" />
      <path d="M-11 4h22M-11 9h22M-11 14h22" stroke="#FFFFFF" strokeOpacity=".28" />
      <circle cy="-10" r="4" fill="none" stroke="#FFFFFF" strokeOpacity=".5" />
      <rect x="-7" y="21" width="14" height="9" fill="#1A0E4A" />
    </g>
  );
  const display = powered ? `IN ${pct}% · ON` : switchOn ? '230 V~ · NO LOAD' : '230 V~ · OFF';
  const message = stage === 1 ? 'Unplugged. Drag or press the plug to connect it to the socket.' : stage === 2 ? 'Plugged in. Turn the switch on to charge.' : 'Switched on. The ultracapacitor is charging.';
  const steps = ['1 · Plug in', '2 · Switch on', '3 · Charging'];

  return (
    <>
      <ol aria-hidden="true" className="mb-1 flex flex-wrap gap-1.5 p-0">
        {steps.map((label, i) => (
          <li
            key={label}
            className={cn(
              'rounded-pill border bg-surface px-[11px] py-[7px] font-mono text-[11px] leading-none font-medium tracking-[.1em] text-muted transition-[background-color,color,border-color] duration-300',
              i + 1 === stage && 'border-brand-navy bg-brand-navy text-white',
              i + 1 < stage && 'border-cyan-100 bg-cyan-100 text-brand-navy',
            )}
          >
            {label}
          </li>
        ))}
      </ol>
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox="0 -18 640 418"
          role="group"
          aria-labelledby="sceneTitle"
          className="block h-auto w-full overflow-visible select-none [-webkit-tap-highlight-color:transparent]"
          style={{ '--hi': hi, '--lo': lo }}
        >
          <title id="sceneTitle">Faradigm ultracapacitor wired to a wall switchboard. Plug the adapter into the socket, then turn the switch on to charge the cell.</title>
          <defs>
            <linearGradient id="hBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#33217F" /><stop offset=".5" stopColor="#221459" /><stop offset="1" stopColor="#150B3C" /></linearGradient>
            <linearGradient id="hTop" x1="0" y1="1" x2=".35" y2="0"><stop offset="0" stopColor="#43309B" /><stop offset="1" stopColor="#271764" /></linearGradient>
            <linearGradient id="hSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1C1050" /><stop offset="1" stopColor="#0E0730" /></linearGradient>
                        <radialGradient id="hGlow"><stop offset="0" stopOpacity=".42" style={{ stopColor: 'var(--hi)' }} /><stop offset="1" stopOpacity="0" style={{ stopColor: 'var(--hi)' }} /></radialGradient>
            <linearGradient id="hSheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0" /><stop offset=".5" stopColor="#FFFFFF" stopOpacity=".16" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></linearGradient>
            <linearGradient id="hLiquid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: 'var(--hi)' }} /><stop offset="1" stopOpacity=".85" style={{ stopColor: 'var(--lo)' }} /></linearGradient>
            <linearGradient id="hGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1C1050" /><stop offset=".5" stopColor="#150B3C" /><stop offset="1" stopColor="#1C1050" /></linearGradient>
            <linearGradient id="hMetal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8C83B8" /><stop offset=".35" stopColor="#F4F4F8" /><stop offset=".6" stopColor="#C9C4DF" /><stop offset="1" stopColor="#6E6892" /></linearGradient>
            <linearGradient id="hMetalDark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4B4478" /><stop offset=".45" stopColor="#A9A3C9" /><stop offset="1" stopColor="#3B3466" /></linearGradient>
            <linearGradient id="hGloss" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFFFFF" stopOpacity=".16" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></linearGradient>
            <clipPath id="hWinClip"><rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} /></clipPath>
            <clipPath id="hBodyClip"><rect x="90" y={TOP} width="130" height={320 - TOP} /></clipPath>
          </defs>
          <path d="M0 350H640" stroke="#DCDAE6" strokeWidth="2" />
          <ellipse cx="148" cy="346" rx="138" ry="9" fill="#29166F" fillOpacity=".08" />

          {/* Ultracapacitor: top and side faces behind, front face over them */}
          <g transform="matrix(1.45 0 0 1.45 -90.5 -122)">
            <circle ref={glowRef} cx="165" cy={232 - LIFT / 2} r="130" fill="url(#hGlow)" style={{ opacity: level * 0.9 }} />
            <circle cx="165" cy={235 - LIFT / 2} r="96" fill="none" style={{ stroke: 'var(--hi)' }} strokeWidth="3" className={cn('origin-center opacity-0 [transform-box:fill-box]', full && 'animate-full-ring')} />

            {/* Top face with vent slots */}
            <path d={`M90 ${TOP}H220L244 ${TOP - 18}H114Z`} fill="url(#hTop)" />
            <g stroke="#0E0730" strokeOpacity=".55" strokeWidth="1.6" strokeLinecap="round">
              <path d={`M150 ${TOP - 5}l12-9M156 ${TOP - 5}l12-9M162 ${TOP - 5}l12-9M168 ${TOP - 5}l12-9`} />
            </g>
            <path d={`M114 ${TOP - 18}H244`} stroke="#FFFFFF" strokeOpacity=".22" strokeWidth="1" fill="none" />

            {/* Side face with etched circuit traces: they light up and carry current while powered */}
            <path d={`M220 ${TOP}L244 ${TOP - 18}V302L220 320Z`} fill="url(#hSide)" />
            <g fill="none" strokeWidth="1.1" strokeLinecap="round" stroke={powered ? '#5CC1F2' : '#8C83B8'} strokeOpacity={powered ? 0.75 : 0.22} className="transition-[stroke,stroke-opacity] duration-500">
              <path d="M225 176l13-9.5V205l-6 4.5V240" className={cn(powered && 'animate-wire-flow [stroke-dasharray:3_6]')} />
              <path d="M225 222l13-9.5v40l-6 4.5v20l6-4.5v22" className={cn(powered && 'animate-wire-flow [stroke-dasharray:3_6]')} />
              <path d="M231 160v10M231 300v-14" />
            </g>
            <g fill={powered ? '#5CC1F2' : '#8C83B8'} fillOpacity={powered ? 0.9 : 0.3}>
              <circle cx="232" cy="240" r="1.6" /><circle cx="238" cy="296.5" r="1.6" /><circle cx="231" cy="170" r="1.6" />
            </g>

            {/* Front face: bevelled body with a glossy edge highlight */}
            <rect x="90" y={TOP} width="130" height={320 - TOP} fill="url(#hBody)" />
            <rect x="92.5" y={TOP + 2.5} width="125" height={315 - TOP} fill="none" stroke="#FFFFFF" strokeOpacity=".07" />
            <rect x="93" y={TOP + 3} width="9" height={314 - TOP} fill="url(#hGloss)" />
            <rect x="90" y={TOP} width="130" height="34" fill="#FFFFFF" fillOpacity=".05" />

            {/* Machined terminals: + and − posts that glow when powered */}
            {[131, 189].map((cx, i) => (
              <g key={cx} transform={`translate(0 ${-LIFT})`}>
                <ellipse cx={cx} cy="137" rx="12" ry="4" fill="#0E0730" fillOpacity=".55" />
                <ellipse cx={cx} cy="135" rx="10.5" ry="3.6" fill="url(#hMetalDark)" />
                <rect x={cx - 7.5} y="117" width="15" height="18" fill="url(#hMetal)" />
                <path d={`M${cx - 7.5} 123h15M${cx - 7.5} 127h15`} stroke="#6E6892" strokeOpacity=".45" strokeWidth=".8" />
                <ellipse cx={cx} cy="117" rx="7.5" ry="2.8" fill="#F4F4F8" />
                <ellipse cx={cx} cy="117" rx="3.2" ry="1.2" style={{ fill: powered ? (i ? '#5CC1F2' : 'var(--hi)') : '#B7B1D3' }} />
                {powered && <ellipse cx={cx} cy="117" rx="9" ry="3.6" fill="none" style={{ stroke: i ? '#5CC1F2' : 'var(--hi)' }} strokeOpacity=".5" className="animate-pulse" />}
              </g>
            ))}
            <text x="131" y={106 - LIFT} textAnchor="middle" fontFamily="Archivo,Arial" fontWeight="800" fontSize="15" fill="#0093DD">+</text>
            <text x="189" y={106 - LIFT} textAnchor="middle" fontFamily="Archivo,Arial" fontWeight="800" fontSize="16" fill="#0093DD">−</text>

            <text x="155" y={169 - LIFT} textAnchor="middle" fontFamily="Archivo,Arial" fontStyle="italic" fontWeight="800" fontSize="11" letterSpacing="1" fill="#FFFFFF">FARADIGM®</text>
            <text x="155" y={179 - LIFT} textAnchor="middle" fontFamily={mono} fontWeight="500" fontSize="5.5" letterSpacing="2" fill="#BFBCCC">ULTRACAPACITOR</text>

            {/* Energy window: a glass column whose charge rises like liquid, with a moving surface and bubbles */}
            <rect x={WIN.x - 2} y={WIN.y - 2} width={WIN.w + 4} height={WIN.h + 4} fill="#0B0626" stroke="#FFFFFF" strokeOpacity=".14" />
            <g clipPath="url(#hWinClip)">
              <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="url(#hGlass)" />
              <g ref={liquidRef} transform={`translate(0 ${fillTop.toFixed(2)})`}>
                <path d={WAVE} fill="url(#hLiquid)" className="animate-wave" />
                <path d={WAVE} fill="none" stroke="#FFFFFF" strokeOpacity=".45" strokeWidth="1" className="animate-wave" />
              </g>
              <g ref={bubblesRef} style={{ '--rise': `${-(level * WIN.h - 10)}px` }}>
                {powered && !full && bubbling && [118, 136, 152, 171, 190].map((x, i) => (
                  <circle key={x} cx={x} cy={WIN.y + WIN.h - 4} r={i % 2 ? 1.1 : 1.6} fill="#FFFFFF" fillOpacity=".7" className="animate-rise" style={{ animationDelay: `${i * 0.37}s` }} />
                ))}
              </g>
              {/* Glass reflection */}
              <path d={`M${WIN.x + 6} ${WIN.y}h14l-26 ${WIN.h}h-14z`} fill="#FFFFFF" fillOpacity=".05" />
            </g>
            {/* Level ticks: four divisions, and a scale on the right edge */}
            <g stroke="#FFFFFF" strokeOpacity=".16">
              {[1, 2, 3, 4].map((k) => <path key={k} d={`M${WIN.x} ${WIN.y + (WIN.h * k) / 5}h${WIN.w}`} strokeDasharray="2 3" />)}
            </g>
            <g style={{ stroke: 'var(--hi)' }} strokeOpacity=".8" strokeWidth="1.2">
              {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${WIN.x + WIN.w + 4} ${WIN.y + (WIN.h * k) / 5}h${k % 5 ? 3 : 5}`} />)}
            </g>

            {/* LCD readout */}
            <rect x="103" y="303" width="104" height="13" fill="#0B0626" stroke="#FFFFFF" strokeOpacity=".1" />
            <circle cx="109" cy="309.5" r="1.8" style={{ fill: full ? 'var(--hi)' : powered ? '#1FB978' : '#5E5A72' }} className={cn(powered && !full && 'animate-pulse')} />
            <text x="114" y="312" fontFamily={mono} fontWeight="500" fontSize="6.5" letterSpacing="1.2" fill="#8C83B8">{full ? 'FULL' : powered ? 'CHARGING' : 'SOC'}</text>
            <text ref={pctRef} x="203" y="313" textAnchor="end" fontFamily={mono} fontWeight="500" fontSize="10" style={{ fill: 'var(--lo)' }}>{`${pct}%`}</text>

            <g clipPath="url(#hBodyClip)"><rect x="20" y={TOP} width="70" height={320 - TOP} fill="url(#hSheen)" className={cn(powered && 'animate-sheen')} /></g>
            <path d={`M90 ${TOP}H220`} stroke="#FFFFFF" strokeOpacity=".4" strokeWidth="1.5" fill="none" />
            <path d={`M220 ${TOP}V320M220 ${TOP}L244 ${TOP - 18}`} stroke="#FFFFFF" strokeOpacity=".2" strokeWidth="1.5" fill="none" />
            <path d={`M90 ${TOP}V320`} stroke="#FFFFFF" strokeOpacity=".12" strokeWidth="1.5" fill="none" />
            {/* Charging when powered: the input port glows */}
            <path d="M228 282l12-9v14l-12 9z" fill="#0E0730" stroke="#0093DD" strokeWidth="1.2" />
            <path d="M231 283.5l6-4.5v6l-6 4.5z" fill={plugged ? '#5CC1F2' : '#29166F'} className={cn('transition-[fill] duration-300', powered && 'animate-pulse')} />
          </g>

          {/* Wall switchboard */}
          <g transform="matrix(.72 0 0 .72 167.6 29.52)">
            <rect x="420" y="84" width="196" height="210" fill="#FFFFFF" stroke="#29166F" strokeWidth="2" />
            <g stroke="#0093DD" strokeWidth="1.6"><path d="M430 98h8M434 94v8" /><path d="M598 98h8M602 94v8" /><path d="M430 280h8M434 276v8" /><path d="M598 280h8M602 276v8" /></g>
            <rect x="438" y="108" width="160" height="30" fill="#1A0E4A" />
            <text ref={lcdRef} x="448" y="128" fontFamily={mono} fontWeight="500" fontSize="11" letterSpacing="1" fill={switchOn ? '#5CC1F2' : '#8C83B8'}>{display}</text>
            <rect x="438" y="150" width="160" height="126" fill="#F4F4F8" stroke="#DCDAE6" />
            <g transform="translate(486 210)">
              <g className={cn('opacity-0 transition-opacity duration-200', near && 'opacity-100')}>
                <circle r="40" fill="none" stroke="#0093DD" strokeWidth="2" className="origin-center animate-target-ring [transform-box:fill-box]" />
              </g>
              <circle r="30" fill="#FFFFFF" stroke="#29166F" strokeWidth="2" />
              <circle cy="-10.2" r="5.1" fill="#1A0E4A" /><circle cx="-10.2" cy="8.4" r="3.6" fill="#1A0E4A" /><circle cx="10.2" cy="8.4" r="3.6" fill="#1A0E4A" />
              <circle key={burst} r="34" fill="none" stroke="#0093DD" strokeWidth="3" className={cn('origin-center opacity-0 [transform-box:fill-box]', burst > 0 && 'animate-burst')} />
            </g>
          </g>

          {/* Cable from the cell's input port to the adapter plug; the dashes carry current toward the cell */}
          <path ref={cableRef} d={path} fill="none" stroke="#1A0E4A" strokeWidth="6" strokeLinecap="round" />
          <path ref={flowRef} d={path} fill="none" stroke="#5CC1F2" strokeWidth="2" strokeLinecap="round" className={cn('[stroke-dasharray:6_12] transition-opacity duration-300', powered ? 'animate-wire-flow opacity-100' : 'opacity-0')} />
          <g className={cn('transition-opacity duration-[400ms]', (powered || hintPlug || hintSwitch) && 'opacity-0')}>
            <text x="320" y="384" textAnchor="middle" fontFamily={mono} fontWeight="500" fontSize="12" letterSpacing="1.5" fill="#5E5A72">
              {stage === 2 ? 'STEP 2 · FLIP THE SWITCH ↗' : 'STEP 1 · DRAG OR TAP THE PLUG →'}
            </text>
          </g>

          {/* First-visit hint: the route to the socket, and a ghost plug with a fingertip that shows the move */}
          {hintPlug && (
            <g aria-hidden="true" pointerEvents="none">
              <path d={GUIDE} fill="none" stroke="#0093DD" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 6" className="animate-hint-dash" />
              <path d={`M${SOCKET.x - 26} ${SOCKET.y + 18}l-12 1.5M${SOCKET.x - 26} ${SOCKET.y + 18}l-4 11`} stroke="#0093DD" strokeWidth="2.5" strokeLinecap="round" />
              <g transform={`translate(${SOCKET.x} ${SOCKET.y})`}>
                <circle r="26" fill="none" stroke="#0093DD" strokeWidth="2" className="origin-center animate-hint-ring [transform-box:fill-box]" />
              </g>
              {!reduce && (
                <path ref={ghostCableRef} d={cablePath(REST)} opacity="0" fill="none" stroke="#1A0E4A" strokeOpacity=".4" strokeWidth="6" strokeLinecap="round" />
              )}
              {!reduce && (
                <g ref={ghostRef} opacity="0">
                  <g opacity=".5">{plugArt}</g>
                  <g data-tap="" transform="translate(16 14)">
                    <circle r="11" fill="#FFFFFF" fillOpacity=".92" stroke="#29166F" strokeWidth="2" />
                    <circle r="4.5" fill="#0093DD" />
                  </g>
                </g>
              )}
            </g>
          )}

          <g
            ref={plugRef}
            transform={`translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)})`}
            tabIndex={0}
            role="button"
            aria-label="Adapter plug. Press Enter to plug it into the socket, or to unplug it."
            className={cn('group/plug touch-none outline-none [-webkit-touch-callout:none]', dragging ? 'cursor-grabbing' : 'cursor-grab')}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onDrop}
            onPointerCancel={onDrop}
            onKeyDown={onPlugKey}
          >
            {hintPlug && (
              <g pointerEvents="none">
                <circle r="30" fill="#0093DD" fillOpacity=".1" />
                <circle r="30" fill="none" stroke="#0093DD" strokeWidth="2.5" className="origin-center animate-hint-ring [transform-box:fill-box]" />
                <circle r="30" fill="none" stroke="#0093DD" strokeWidth="2" className="origin-center animate-hint-ring [animation-delay:.8s] [transform-box:fill-box]" />
              </g>
            )}
            <g>
              {plugArt}
            </g>
          </g>

          {/* The wall switch comes after the plug so Tab reaches step 1 (plug) before step 2 (switch) */}
          <g transform="matrix(.72 0 0 .72 167.6 29.52)">
            {/* The I / O legend sits outside the switch itself, so the switch's accessible name is just its label */}
            <text aria-hidden="true" x="560" y="258" textAnchor="middle" fontFamily={mono} fontWeight="500" fontSize="8" fill="#5E5A72">I / O</text>
            <g
              tabIndex={0}
              role="switch"
              aria-checked={switchOn}
              aria-label="Wall switch"
              className="group/rocker cursor-pointer outline-none"
              onClick={flip}
              onKeyDown={onSwitchKey}
            >
              <rect x="528" y="150" width="72" height="122" fill="transparent" />
              {hintSwitch && (
                <g pointerEvents="none">
                  <rect x="532" y="168" width="56" height="84" rx="6" fill="#0093DD" fillOpacity=".12" />
                  <rect x="532" y="168" width="56" height="84" rx="6" fill="none" stroke="#0093DD" strokeWidth="3" className="origin-center animate-hint-ring [transform-box:fill-box]" />
                </g>
              )}
              <rect x="540" y="176" width="40" height="68" rx="2" fill="#FFFFFF" stroke="#29166F" strokeWidth="2" className="group-focus-visible/rocker:stroke-focus group-focus-visible/rocker:stroke-3" />
              <rect x="546" y={switchOn ? 210 : 182} width="28" height="28" fill="#29166F" />
              <circle cx="560" cy="168" r="3.5" fill={switchOn ? '#0093DD' : '#DCDAE6'} />
            </g>
          </g>
          {/* While the plug is being moved, a non-interactive copy of the cable and plug is drawn on top, so
              neither slips behind the wall switch (which is drawn later for keyboard order) */}
          {!idle && !plugged && (
            <g aria-hidden="true" pointerEvents="none">
              <path ref={topCableRef} d={path} fill="none" stroke="#1A0E4A" strokeWidth="6" strokeLinecap="round" />
              <g ref={topPlugRef} transform={`translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)})`}>{plugArt}</g>
            </g>
          )}
        </svg>
        {/* First-visit labels: what to do next. Hidden from screen readers (the status line below says it). */}
        {hintPlug && (
          <span aria-hidden="true" style={{ ...at(REST.x + 36, REST.y - 26), right: '1%' }} className="pointer-events-none absolute z-10 flex animate-hint-float items-center gap-2 rounded-control bg-brand-navy px-3 py-2 font-sans text-[13px] leading-tight font-semibold text-white shadow-[0_6px_18px_rgba(26,14,74,.28)] max-sm:px-2.5 max-sm:py-1.5 max-sm:text-[11.5px] w-fit">
            <span className="absolute top-1/2 -left-1 size-2.5 -translate-y-1/2 rotate-45 bg-brand-navy" />
            <span className="size-2 shrink-0 animate-pulse rounded-full bg-brand-cyan" />
            Drag the plug into the socket
          </span>
        )}
        {hintSwitch && (
          <span aria-hidden="true" style={{ top: at(0, 256).top, right: '2%', maxWidth: '46%' }} className="pointer-events-none absolute z-10 flex animate-hint-float items-center gap-2 rounded-control bg-brand-navy px-3 py-2 font-sans text-[13px] leading-tight font-semibold text-white shadow-[0_6px_18px_rgba(26,14,74,.28)] max-sm:px-2.5 max-sm:py-1.5 max-sm:text-[11.5px] w-fit">
            <span className="absolute -top-1 right-[18%] size-2.5 rotate-45 bg-brand-navy" />
            <span className="size-2 shrink-0 animate-pulse rounded-full bg-brand-cyan" />
            Now flip the switch on
          </span>
        )}
        <p className="sr-only" role="status" aria-live="polite">{message}</p>
      </div>
    </>
  );
}
