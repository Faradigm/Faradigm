import { useEffect, useRef, useState } from 'react';
import { cn, finePointer, prefersReducedMotion } from '../lib/env.js';
import './mascot3d.css';

/**
 * The CEO character, 3D look (26 Nov 2026, on request: "more crazy but interesting", "3D type of and realistic",
 * "make the face more interesting"). The flat one (Mascot.jsx) is kept; App.jsx picks which one shows.
 *
 * A bobblehead figure: the CEO's real photo face (public/mascot/ceo-head.webp) lit like a rounded head (a highlight,
 * a shadow side and a cyan rim light, all masked to his outline) that turns toward the mouse pointer, on a body drawn
 * like a 3D render: cylinder-shaded sleeves and trousers, glossy boots, a gold buckle and a "DC" badge.
 *
 * Each visit, at a bottom corner (left and right in turn): a lightning strike, he springs up with a squash and a
 * bobbling head, waves and says hello, does one of three gags (a fist pump with crackling sparks, two excited hops, or
 * sunglasses dropping on: "Too cool for AC"), then zaps out. Clicking him opens the chat ('faradigm:open-chat', handled
 * by ChatBot.jsx); he hides while the chat is open ('faradigm:chat-state'). With reduced motion he peeks in once from
 * the left, standing still. All the motion is CSS (mascot3d.css); this file only switches the phase.
 */

const FACE = '/mascot/ceo-head.webp'; // 167 × 225, transparent background (the toon one is ceo-head-toon.webp)
const W = 64; // the figure's width in px (before the .8 / .66 scale)
const PEEK = 16; // how many px of him stay past the screen edge
const LEAN = 11; // how far he leans in toward the screen, degrees
const HELLO = ['Hi! 👋', 'Hello there!', 'Need help? Click me!', 'Click me to chat'];
const GAGS = [
  { id: 'power', line: 'Fully charged ⚡', ms: 2500 },
  { id: 'hop', line: 'Let’s talk DC!', ms: 2100 },
  { id: 'shades', line: 'Too cool for AC 😎', ms: 2700 },
];

const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
let lastHello = '';
/** A greeting, never the same one twice in a row. */
const pickHello = () => { const rest = HELLO.filter((l) => l !== lastHello); lastHello = rest[Math.floor(Math.random() * rest.length)]; return lastHello; };

/* ------------------------------------------------------------------------------------------------------------------
 * The body: a 64 × 112 grid. Each joint (shoulder, elbow, hip, knee) is its own group turning about its own point
 * (transform-origin in grid units), so mascot3d.css can wave, pump and hop him like a jointed figure.
 * Light comes from the upper left: every limb is shaded as a cylinder (lit band, core shadow, a little reflected light).
 * ------------------------------------------------------------------------------------------------------------------ */
const J = (x, y) => ({ transformBox: 'view-box', transformOrigin: `${x}px ${y}px` });
const TORSO = 'M25 7H39C45.6 7.4 50.6 10.6 50.6 17.2L48.2 54H15.8L13.4 17.2C13.4 10.6 18.4 7.4 25 7Z';

/** Small jagged sparks round a hand: yellow while waving, cyan crackle while charging. */
function HandFx({ c, side }) {
  const flip = side === 'l' ? `translate(${2 * c} 0) scale(-1 1)` : undefined; // the left hand's are mirrored
  return (
    <g transform={flip}>
      <g className="m3-sparks" fill="#FFD23F" stroke="#E0A800" strokeWidth=".4" strokeLinejoin="round">
        <path className="m3-spark" d={`M${c + 6} 50l-2.4 3.4h2l-.8 2.8 2.8-3.8h-2z`} />
        <path className="m3-spark" d={`M${c + 3} 58l-2 2.8h1.6l-.6 2.2 2.2-3h-1.6z`} />
        <path className="m3-spark" d={`M${c + 7.5} 44l-1.8 2.6h1.5l-.5 2 2-2.8h-1.5z`} />
      </g>
      <g className="m3-crackle" fill="none" stroke="#E4FAFF" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" filter="url(#m3-glow)">
        {/* Four little bolts radiating from the fist (its centre is c, 54.2) */}
        <path className="m3-arc" d={`M${c - 4.6} 55l-3.2 -1.2 1.4 2 -3.4 -.4`} />
        <path className="m3-arc" d={`M${c + 4.6} 53.4l3 -1.6 -1 2.2 3.4 -.6`} />
        <path className="m3-arc" d={`M${c - .4} 59.6l-1.6 3 2.2 -.6 -1.2 3.4`} />
        <path className="m3-arc" d={`M${c + 3.2} 58.2l2.6 2.2 -2.3 .2 2.7 2.5`} />
      </g>
    </g>
  );
}

function Arm({ side }) {
  const x = side === 'l' ? 9.4 : 46.6; // the sleeve's left edge
  const c = x + 4; // its centre line, also the shoulder point
  const thumb = side === 'l' ? c + 3.6 : c - 3.6;
  return (
    <g className={`m3-arm m3-arm-${side}`} style={J(c, 12)}>
      <rect x={x} y="8.5" width="8" height="25" rx="4" fill="url(#m3-shirt)" />
      <path d={`M${x + 1.4} 30.2q2.6 1.7 5.2 0`} stroke="#075E8E" strokeWidth=".7" fill="none" opacity=".55" />
      <g className="m3-fore" style={J(c, 32)}>
        <rect x={x + 0.3} y="30" width="7.4" height="19.5" rx="3.7" fill="url(#m3-shirt)" />
        <rect x={x + 0.1} y="46.4" width="7.8" height="3.3" rx="1.4" fill="url(#m3-cuff)" />
        {/* The hand: palm, thumb, two knuckle creases and a soft highlight */}
        <ellipse cx={c} cy="54.2" rx="4.6" ry="5.2" fill="url(#m3-skin)" />
        <ellipse cx={thumb} cy="51.6" rx="1.7" ry="2.4" fill="url(#m3-skin)" />
        <path d={`M${c - 2.6} 57.4q2.6 1.2 5.2 0M${c - 2.4} 55.2q2.4 1 4.8 0`} stroke="#9A6046" strokeWidth=".45" fill="none" opacity=".7" />
        <ellipse cx={c - 1.6} cy="52.4" rx="1.4" ry="2" fill="#fff" opacity=".35" filter="url(#m3-blur1)" />
        <HandFx c={c} side={side} />
      </g>
    </g>
  );
}

function Leg({ side }) {
  const x = side === 'l' ? 19.2 : 32.8; // the trouser leg's left edge
  const w = 12;
  const c = x + w / 2;
  const crease = side === 'l' ? x + 4 : x + 4.6;
  return (
    <g className={`m3-leg m3-leg-${side}`} style={J(c, 57)}>
      <rect x={x} y="55" width={w} height="27" rx="5.5" fill="url(#m3-pants)" />
      <path d={`M${crease} 62V80`} stroke="#8FA2F0" strokeWidth=".6" opacity=".4" />
      <g className="m3-shin" style={J(c, 80)}>
        <rect x={x + 0.4} y="78" width={w - 0.8} height="22" rx="5" fill="url(#m3-pants)" />
        <path d={`M${crease} 82V93`} stroke="#8FA2F0" strokeWidth=".6" opacity=".4" />
        {/* Boot: the hem's shadow, the shaft, the foot, the sole, and two glossy highlights */}
        <rect x={x - 0.2} y="92.6" width={w + 0.4} height="2.8" rx="1.3" fill="#0C1344" />
        <rect x={x - 0.6} y="94.4" width={w + 1.2} height="12.6" rx="3.6" fill="url(#m3-boot)" />
        <rect x={x - 1.8} y="103.2" width={w + 3.6} height="6.4" rx="3.1" fill="url(#m3-boot)" />
        <rect x={x - 2.2} y="107.8" width={w + 4.4} height="3.2" rx="1.5" fill="#22120A" />
        <ellipse cx={x + 3.4} cy="99" rx="1" ry="3.4" fill="#fff" opacity=".28" />
        <ellipse cx={x + 3.6} cy="105.2" rx="2.5" ry="1.1" fill="#fff" opacity=".42" filter="url(#m3-blur05)" />
      </g>
    </g>
  );
}

function Body() {
  return (
    <svg viewBox="0 0 64 112" width={W} height="112" aria-hidden="true" className="m3-body">
      <defs>
        {/* Cylinder shading, lit from the upper left */}
        <linearGradient id="m3-shirt" x1="0" x2="1">
          <stop offset="0" stopColor="#0B6C9E" /><stop offset=".24" stopColor="#40C8F8" /><stop offset=".5" stopColor="#18A1DC" /><stop offset=".8" stopColor="#076CA2" /><stop offset="1" stopColor="#168ABF" />
        </linearGradient>
        <linearGradient id="m3-shirt-v" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".2" /><stop offset=".42" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#001A33" stopOpacity=".32" />
        </linearGradient>
        <linearGradient id="m3-pants" x1="0" x2="1">
          <stop offset="0" stopColor="#18246C" /><stop offset=".28" stopColor="#3D54C2" /><stop offset=".55" stopColor="#25379E" /><stop offset=".82" stopColor="#0E1753" /><stop offset="1" stopColor="#1B286F" />
        </linearGradient>
        <linearGradient id="m3-boot" x1="0" x2="1">
          <stop offset="0" stopColor="#3B2213" /><stop offset=".3" stopColor="#A56E46" /><stop offset=".55" stopColor="#6E4428" /><stop offset=".85" stopColor="#311B0F" /><stop offset="1" stopColor="#4C2C18" />
        </linearGradient>
        <radialGradient id="m3-skin" cx=".36" cy=".3" r=".85">
          <stop offset="0" stopColor="#F8CFAC" /><stop offset=".55" stopColor="#DDA383" /><stop offset="1" stopColor="#A2674A" />
        </radialGradient>
        <linearGradient id="m3-neck" x1="0" x2="1">
          <stop offset="0" stopColor="#B57C5B" /><stop offset=".3" stopColor="#E8B592" /><stop offset=".75" stopColor="#B07655" /><stop offset="1" stopColor="#C28866" />
        </linearGradient>
        <linearGradient id="m3-gold" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFF2B0" /><stop offset=".35" stopColor="#F3C544" /><stop offset=".72" stopColor="#B5840E" /><stop offset="1" stopColor="#E2B02C" />
        </linearGradient>
        <linearGradient id="m3-belt" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#6E4729" /><stop offset=".5" stopColor="#4A2E19" /><stop offset="1" stopColor="#2B190D" />
        </linearGradient>
        <linearGradient id="m3-cuff" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#B9DAEC" />
        </linearGradient>
        <linearGradient id="m3-badge" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#24218A" /><stop offset="1" stopColor="#03022F" />
        </linearGradient>
        <filter id="m3-blur05" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".5" /></filter>
        <filter id="m3-blur1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1" /></filter>
        <filter id="m3-blur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" /></filter>
        {/* The crackle round his fist: a cyan glow under each white arc */}
        <filter id="m3-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.3" result="b" /><feFlood floodColor="#2EB8F5" /><feComposite in2="b" operator="in" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <clipPath id="m3-torso-clip"><path d={TORSO} /></clipPath>
      </defs>

      <Leg side="l" />
      <Leg side="r" />
      {/* The seat of the trousers joins the legs under the belt, with a crease where they meet */}
      <path d="M16 54.4H48L45.4 64Q32 66.6 18.6 64Z" fill="url(#m3-pants)" />
      <path d="M32 58.5V66" stroke="#0A1040" strokeWidth="1.1" opacity=".55" filter="url(#m3-blur05)" />

      {/* The shirt: cylinder shading, light from the top, a soft chest highlight, folds, and a cyan rim light on the
          shadow side */}
      <path d={TORSO} fill="url(#m3-shirt)" />
      <g clipPath="url(#m3-torso-clip)">
        <rect x="10" y="5" width="44" height="52" fill="url(#m3-shirt-v)" />
        <ellipse cx="23.5" cy="18.5" rx="7.5" ry="5.5" fill="#fff" opacity=".3" filter="url(#m3-blur2)" />
        <path d="M19 47.6q4-2.6 8.4.2M36.6 47.8q4-2.8 8 .4M17.6 30q3 3.4 2.2 9" stroke="#065884" strokeWidth=".8" fill="none" opacity=".5" filter="url(#m3-blur05)" />
        <path d="M50.4 18.4 48.2 53.4" stroke="#A9EBFF" strokeWidth="1.1" opacity=".55" filter="url(#m3-blur05)" />
        {/* The head's shadow on the shoulders and collar */}
        <ellipse cx="32" cy="7" rx="13" ry="5.5" fill="#001A33" opacity=".38" filter="url(#m3-blur2)" />
      </g>

      {/* Neck, collar, the button line and buttons */}
      <rect x="27" y="-3" width="10" height="11.5" rx="3.6" fill="url(#m3-neck)" />
      <ellipse cx="32" cy="-1" rx="6.5" ry="3.4" fill="#5A2F1E" opacity=".45" filter="url(#m3-blur1)" />
      <path d="M24.6 13.6 32 9.4l7.4 4.2" stroke="#04456A" strokeWidth="1.4" fill="none" opacity=".35" filter="url(#m3-blur05)" />
      <path d="M32 8.2 24.8 4.6l-2.4 7.4zM32 8.2l7.2-3.6 2.4 7.4z" fill="url(#m3-cuff)" stroke="#8CC4E0" strokeWidth=".35" strokeLinejoin="round" />
      <path d="M32 9v43.6" stroke="#06598A" strokeWidth=".8" opacity=".75" />
      {[29, 37.5, 45.5].map((y) => (
        <g key={y}><circle cx="32" cy={y} r="1.05" fill="#E6F5FD" /><circle cx="31.7" cy={y - 0.35} r=".4" fill="#fff" /></g>
      ))}

      {/* The "DC" badge: a navy plate with a bevelled edge and a gloss, and a glow behind it that lights up while he charges */}
      <rect className="m3-badge-glow" x="14.6" y="13.4" width="18" height="13.4" rx="3.4" fill="#5CC4F4" filter="url(#m3-blur2)" />
      <rect x="16.6" y="15.4" width="14" height="9.4" rx="2.1" fill="url(#m3-badge)" stroke="#5CC4F4" strokeWidth=".75" />
      <path d="M17.6 16.6h12" stroke="#fff" strokeWidth=".55" opacity=".35" strokeLinecap="round" />
      <path d="M20.2 16.9 18.4 20.4h1.9l-.6 2.8 2.4-3.7h-1.9z" fill="#FFD23F" />
      <text x="26.9" y="22.6" textAnchor="middle" fontSize="6.4" fontWeight="800" fontStyle="italic" fill="#fff" style={{ fontFamily: 'var(--font-display, system-ui, sans-serif)' }}>DC</text>

      {/* Belt, with a gold buckle that catches the light */}
      <rect x="15.6" y="50.4" width="32.8" height="5.8" rx="1.6" fill="url(#m3-belt)" />
      <path d="M16.4 51.1h31.2" stroke="#9A6A42" strokeWidth=".5" opacity=".7" />
      <rect x="27.1" y="49.2" width="9.8" height="8.2" rx="1.9" fill="url(#m3-gold)" stroke="#8A6410" strokeWidth=".55" />
      <rect x="29.3" y="51.3" width="5.4" height="4" rx=".9" fill="#3E2616" />
      <path d="M28.2 50.4h3.6" stroke="#fff" strokeWidth=".7" opacity=".75" strokeLinecap="round" />

      <Arm side="l" />
      <Arm side="r" />
    </svg>
  );
}

// The two sunglasses lenses (wayfarer shape) in the photo's own 167 × 225 grid, level (the group tilts them 7.7°)
const LENSES = 'M39.4 100.6Q39.4 98.6 41.4 98.6H83.4Q85.4 98.6 85.2 100.6L83.6 119Q82.4 128.6 74 128.6H51Q42.6 128.6 41.2 120Z'
  + 'M138 100.6Q138 98.6 136 98.6H94Q92 98.6 92.2 100.6L93.8 119Q95 128.6 103.4 128.6H126.4Q134.8 128.6 136.2 120Z';

/** His face: the photo, lit like a rounded head, with blinking lids and the sunglasses for the "shades" gag. */
function Face({ faceRef }) {
  return (
    <span ref={faceRef} className="m3-face">
      <img src={FACE} alt="" width={W} height="86" decoding="async" className="m3-photo" />
      <span className="m3-shade" aria-hidden="true" />
      <span className="m3-rim" aria-hidden="true" />
      {/* The eyes on the photo sit level at y 113.6 once his 7.7° head tilt is undone (measured on ceo-head.webp) */}
      <svg className="m3-lids" viewBox="0 0 167 225" aria-hidden="true">
        <defs>
          <linearGradient id="m3-lid" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#C99780" /><stop offset="1" stopColor="#9C6C5C" /></linearGradient>
        </defs>
        <g transform="rotate(7.7 90 116)">
          {[62.4, 115].map((x) => (
            <g key={x} className="m3-lid">
              <ellipse cx={x} cy="112" rx="11.5" ry="7.5" fill="url(#m3-lid)" />
              <path d={`M${x - 11} 116q11 5 22 0`} stroke="#3D2A26" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
      </svg>
      {/* Sunglasses over his own glasses: lenses centred on his eyes (x 62.4 and 115), a bridge, the arms to his ears */}
      <svg className="m3-shades" viewBox="0 0 167 225" aria-hidden="true">
        <defs>
          <linearGradient id="m3-lens" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3A3F52" /><stop offset=".5" stopColor="#0B0C13" /><stop offset="1" stopColor="#272C3F" /></linearGradient>
          <clipPath id="m3-lens-clip"><path d={LENSES} /></clipPath>
        </defs>
        <g transform="rotate(7.7 90 116)">
          <g className="m3-shades-drop">
            <path d="M39.6 104 23 100.6M137.8 104l17.4-3.4" stroke="#0A0A10" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M85 103.6q3.4-3.2 7 0" stroke="#0A0A10" strokeWidth="4.5" fill="none" />
            <g clipPath="url(#m3-lens-clip)">
              <rect x="30" y="94" width="116" height="40" fill="url(#m3-lens)" />
              <g className="m3-glint"><rect x="20" y="88" width="10" height="52" fill="#fff" opacity=".6" transform="skewX(-22)" /></g>
            </g>
            <path d={LENSES} fill="none" stroke="#0A0A10" strokeWidth="3.6" strokeLinejoin="round" />
            <path d="M43 101.6h38M97 101.6h38" stroke="#fff" strokeWidth="1.6" opacity=".24" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </span>
  );
}

/**
 * What he looks like in a given phase, with no timing of its own (Mascot3D below runs the visits).
 * phase: off | arrive | wave | power | hop | shades | leave | rest (still, for reduced motion)
 */
export function MascotView({ phase, side = 'left', line = '', shades = false, chatOpen = false, faceRef, headRef, onHover, modelRef, hasModel = false }) {
  const right = side === 'right';
  const x = right ? PEEK : -PEEK;
  const r = (right ? -1 : 1) * LEAN;
  return (
    <div
      className={cn('m3 fixed bottom-0 z-40 scale-[.8] max-sm:scale-[.66]', right ? 'right-0 origin-bottom-right' : 'left-0 origin-bottom-left', `is-${phase}`, `is-side-${side}`, shades && 'has-shades', chatOpen && 'is-hidden', hasModel && 'has-model')}
      style={{ width: W }}
    >
      <div className="m3-pos" style={{ transform: `translateX(${x}px) rotate(${r}deg)`, '--lean': `${r}deg` }}>
        {/* The lightning strike he arrives on (and leaves by), the flash on the ground, the sparks that fly */}
        <svg className="m3-bolt" viewBox="0 0 44 250" aria-hidden="true">
          <path d="M26 0 14 70h12L8 150h13L4 250" fill="none" stroke="#5CC4F4" strokeWidth="7" strokeLinejoin="round" opacity=".55" filter="url(#m3-blur2)" />
          <path d="M26 0 14 70h12L8 150h13L4 250" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" pathLength="1" />
        </svg>
        <span className="m3-flash" aria-hidden="true" />
        <span className="m3-burst" aria-hidden="true">
          {[[-34, -30], [-22, -52], [0, -60], [22, -50], [36, -28], [-40, -6], [42, -8], [12, -40]].map(([dx, dy], i) => (
            <i key={i} style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, '--d': `${(i % 3) * 40}ms` }} />
          ))}
        </span>
        <span className="m3-ground" aria-hidden="true" />

        <div className="m3-rise">
          {line && (
            // Kept upright when he leans; beside his shoulder, on the screen side of him
            <div className={cn('absolute bottom-full mb-1', right ? 'right-[56%]' : 'left-[56%]')} style={{ transform: `rotate(${-r}deg)` }}>
              <p
                key={line}
                aria-live="polite"
                className={cn(
                  'm3-say absolute bottom-0 m-0 rounded-xl border bg-surface-raised px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap text-heading shadow-[0_10px_24px_-12px_rgba(3,2,47,.45)] after:absolute after:top-full after:border-[6px] after:border-transparent after:border-t-surface-raised',
                  right ? 'right-0 after:right-4 after:-mr-1.5' : 'left-0 after:left-4 after:-ml-1.5',
                )}
              >
                {line}
              </p>
            </div>
          )}
          <div className="m3-jump">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('faradigm:open-chat'))}
              onPointerEnter={() => onHover?.(true)}
              onPointerLeave={() => onHover?.(false)}
              aria-label="Chat with FaraDigm"
              className="m3-btn block cursor-pointer border-0 bg-transparent p-0 pb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan"
            >
              <span className="m3-figure">
                <span ref={headRef} className="m3-head">
                  <span className="m3-tilt"><Face faceRef={faceRef} /></span>
                </span>
                <Body />
                {/* The real 3D figure (look="model"): its canvas goes here once three.js has loaded */}
                {modelRef && <span ref={modelRef} className="m3-model" aria-hidden="true" />}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * look="drawn": the drawn figure (SVG body, photo head). look="model": a real 3D figure (mascot3d/ceoModel.js, three.js),
 * loaded after the page; until it is ready, or if the browser has no WebGL, the drawn figure shows instead.
 */
export default function Mascot3D({ look = 'drawn' }) {
  const [chatOpen, setChatOpen] = useState(false);
  const modelRef = useRef(null);
  const model = useRef(null);
  const [hasModel, setHasModel] = useState(false);
  const [hover, setHover] = useState(false);
  const [s, setS] = useState({ phase: 'off', side: 'left', line: '', shades: false });
  const faceRef = useRef(null);
  const headRef = useRef(null);

  useEffect(() => {
    const onState = (e) => setChatOpen(Boolean(e.detail?.open));
    window.addEventListener('faradigm:chat-state', onState);
    return () => window.removeEventListener('faradigm:chat-state', onState);
  }, []);

  // The visits: left corner, right corner, and so on
  useEffect(() => {
    let alive = true;
    const set = (v) => { if (alive) setS((p) => ({ ...p, ...v })); };
    if (prefersReducedMotion) {
      set({ phase: 'rest', side: 'left', line: 'Hi! Click me to chat' });
      const t = setTimeout(() => set({ line: '' }), 6000);
      return () => { alive = false; clearTimeout(t); };
    }
    // The three gags in a shuffled order, so each visit brings a different one
    const order = [...GAGS].sort(() => Math.random() - 0.5);
    (async () => {
      await sleep(4500); // after the intro
      for (let i = 0; alive; i += 1) {
        const side = i % 2 === 0 ? 'left' : 'right';
        const gag = order[i % order.length];
        set({ phase: 'off', side, line: '', shades: false });
        await sleep(60);
        set({ phase: 'arrive' });
        await sleep(1150);
        set({ phase: 'wave', line: pickHello() });
        await sleep(2800);
        set({ phase: gag.id, line: gag.line, shades: gag.id === 'shades' });
        await sleep(gag.ms);
        set({ phase: 'leave', line: '' });
        await sleep(650);
        set({ phase: 'off', shades: false });
        await sleep(5000 + Math.random() * 4000); // out of sight for a while before the other corner
      }
    })();
    return () => { alive = false; };
  }, []);

  // The 3D figure: three.js is fetched a little after the page has loaded, so it never slows the first paint
  useEffect(() => {
    if (look !== 'model') return undefined;
    let alive = true;
    const t = setTimeout(() => {
      import('./mascot3d/ceoModel.js').then(({ createCeoModel }) => {
        if (!alive || !modelRef.current) return;
        try {
          model.current = createCeoModel(modelRef.current);
          setHasModel(true);
        } catch { /* no WebGL: the drawn figure stays */ }
      }).catch(() => { /* offline or blocked: the drawn figure stays */ });
    }, 1500);
    return () => { alive = false; clearTimeout(t); model.current?.dispose(); model.current = null; };
  }, [look]);
  // It follows the phase, and only draws frames while he is on screen
  useEffect(() => {
    const m = model.current;
    if (!m) return;
    m.setState({ phase: s.phase, side: s.side, shades: s.shades });
    m.setActive(s.phase !== 'off' && !chatOpen);
    if (s.phase === 'rest') m.renderOnce();
  }, [s.phase, s.side, s.shades, chatOpen, hasModel]);
  useEffect(() => { if (hover) model.current?.bobble(); }, [hover]);

  // His head turns toward the mouse pointer (computers only, not while he is out of sight)
  const visible = s.phase !== 'off';
  useEffect(() => {
    const face = faceRef.current;
    if (!visible || !finePointer || prefersReducedMotion || !face) return undefined;
    let px = window.innerWidth / 2;
    let py = window.innerHeight / 3;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    const onMove = (e) => { px = e.clientX; py = e.clientY; };
    const tick = () => {
      // His head: the drawn one, or the top of the 3D canvas
      const h = (model.current ? modelRef.current : headRef.current)?.getBoundingClientRect();
      if (h) {
        const cx = h.left + h.width / 2;
        const cy = h.top + h.height * (model.current ? 0.25 : 0.45);
        const gx = Math.max(-1, Math.min(1, (px - cx) / 260));
        const gy = Math.max(-1, Math.min(1, (py - cy) / 260));
        tx += (gx - tx) * 0.12; // eased, so he turns rather than snaps
        ty += (gy - ty) * 0.12;
        face.style.setProperty('--tx', tx.toFixed(3));
        face.style.setProperty('--ty', ty.toFixed(3));
        model.current?.setLook(tx, ty);
      }
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
  }, [visible, hasModel]);

  const talking = s.line || (hover && visible && s.phase !== 'leave' ? 'Click me to chat' : '');
  return <MascotView {...s} line={talking} chatOpen={chatOpen} faceRef={faceRef} headRef={headRef} onHover={setHover} modelRef={look === 'model' ? modelRef : undefined} hasModel={hasModel} />;
}
