// import { useEffect, useRef, useState } from 'react';
// import { cn, prefersReducedMotion } from '../lib/env.js';
// import './mascot.css';

// /**
//  * The walking CEO (21 Nov 2026, on request): a small figure with the CEO's own face (public/mascot/ceo-head.webp, cut
//  * from his portrait) on a drawn body in his grey jacket and navy shirt. He walks along the bottom of the screen, stops
//  * to wave with a short speech bubble, sometimes walks off and peeks back in from the left edge or up from the bottom,
//  * then walks in again. Clicking him opens the chat (components/ChatBot.jsx, 'faradigm:open-chat'); he hides while the
//  * chat is open. He can't be hidden (the × was removed on request, 21 Nov 2026). With reduced motion he stands still
//  * in the corner.
//  */

// const W = 60; // the figure's width in px
// const SPEED = 75; // walking speed, px a second
// const OFF = -110; // x just past the left edge
// const LINES = ['Hi! 👋', 'Hello there!', 'Need help? Click me!', 'Click me to chat'];

// const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
// let last = '';
// /** A line, never the same one twice in a row. */
// const pickLine = () => { const rest = LINES.filter((l) => l !== last); last = rest[Math.floor(Math.random() * rest.length)]; return last; };
// /** How far right he may walk: clear of the chat and back-to-top buttons in the bottom right corner. */
// const maxX = () => Math.max(40, window.innerWidth - W - 120);

// /**
//  * The body under the head (21 Nov 2026, on request): a slim, jointed action figure, after a toy-figure reference but
//  * in his own clothes, nothing from a known character. A fitted cyan collared shirt with buttons, a "DC" badge on the
//  * chest, a brown belt with a gold buckle, slim navy trousers and brown boots, all shaded like moulded plastic. Arms bend at the elbow and legs
//  * at the knee (each joint is its own group, turning about its own point: transform-origin in the 60 × 130 grid), so
//  * walking and waving move like a real figure (mascot.css). Yellow sparks pop at his hand while he waves.
//  */
// const J = (x, y) => ({ transformBox: 'view-box', transformOrigin: `${x}px ${y}px` }); // a joint at x, y on the grid

// function Arm({ side }) {
//   const x = side === 'l' ? 8.5 : 43.5; // the sleeve's left edge
//   const c = x + 4; // its centre line
//   const thumb = side === 'l' ? c + 4 : c - 4;
//   return (
//     <g className={`mascot-arm mascot-arm-${side}`} style={J(c, 8)}>
//       <rect x={x} y="6" width="8" height="23" rx="4" fill="url(#msc-shirt)" />
//       <g className="mascot-fore" style={J(c, 28)}>
//         <rect x={x + 0.3} y="26.5" width="7.4" height="20" rx="3.6" fill="url(#msc-shirt)" />
//         <rect x={x + 0.1} y="44" width="7.8" height="3" rx="1.2" fill="#E9F6FD" />
//         <circle cx={c} cy="51" r="4.8" fill="url(#msc-skin)" />
//         <ellipse cx={thumb} cy="48.6" rx="1.6" ry="2.2" fill="url(#msc-skin)" />
//         {side === 'r' && (
//           <g className="mascot-sparks" fill="#FFD23F" stroke="#E0A800" strokeWidth=".4" strokeLinejoin="round">
//             <path className="mascot-spark" d="M53 50.5l-2.4 3.4h2l-.8 2.8 2.8-3.8h-2z" />
//             <path className="mascot-spark" d="M50 57l-2 2.8h1.6l-.6 2.2 2.2-3h-1.6z" />
//             <path className="mascot-spark" d="M55.5 44.5l-1.8 2.6h1.5l-.5 2 2-2.8h-1.5z" />
//           </g>
//         )}
//       </g>
//     </g>
//   );
// }

// function Leg({ side }) {
//   const x = side === 'l' ? 19 : 30.5; // the trouser leg's left edge
//   const c = x + 5.25;
//   return (
//     <g className={`mascot-leg mascot-leg-${side}`} style={J(c, 53)}>
//       <rect x={x} y="51" width="10.5" height="36" rx="4.5" fill="url(#msc-jeans)" />
//       {/* Front pocket and the outside seam */}
//       <path d={side === 'l' ? `M${x + 1.5} 55q3 5 8 4` : `M${x + 9} 55q-3 5-8 4`} stroke="#0B1450" strokeWidth=".7" fill="none" opacity=".8" />
//       <path d={`M${side === 'l' ? x + 1.6 : x + 8.9} 60v25`} stroke="#4C63C9" strokeWidth=".6" opacity=".55" />
//       <g className="mascot-shin" style={J(c, 86)}>
//         <rect x={x + 0.3} y="84" width="9.9" height="27" rx="4.2" fill="url(#msc-jeans)" />
//         {/* Boot: the shaft, its turned-down top and the sole */}
//         <rect x={x - 0.6} y="107" width="11.7" height="17" rx="3.2" fill="url(#msc-boot)" />
//         <rect x={x - 1} y="106" width="12.5" height="3.4" rx="1.4" fill="#7A4C2E" />
//         <rect x={x - 1.6} y="122.4" width="13.7" height="3.6" rx="1.6" fill="#2A1A10" />
//         <ellipse cx={x + 2.4} cy="112" rx="1.2" ry="3" fill="#fff" opacity=".22" />
//       </g>
//     </g>
//   );
// }

// function Body() {
//   return (
//     <svg viewBox="0 0 60 130" width="60" height="130" aria-hidden="true" className="relative z-0 -mt-2 block overflow-visible">
//       <defs>
//         <linearGradient id="msc-shirt" x1="0" x2="1"><stop offset="0" stopColor="#006A9E" /><stop offset=".45" stopColor="#22B4F2" /><stop offset="1" stopColor="#00679A" /></linearGradient>
//         <linearGradient id="msc-jeans" x1="0" x2="1"><stop offset="0" stopColor="#132066" /><stop offset=".5" stopColor="#2B3FA6" /><stop offset="1" stopColor="#111C5C" /></linearGradient>
//         <linearGradient id="msc-boot" x1="0" x2="1"><stop offset="0" stopColor="#4A2E1C" /><stop offset=".45" stopColor="#8A5A38" /><stop offset="1" stopColor="#4A2E1C" /></linearGradient>
//         <radialGradient id="msc-skin" cx=".38" cy=".35" r=".75"><stop offset="0" stopColor="#F0C29E" /><stop offset=".7" stopColor="#D49A72" /><stop offset="1" stopColor="#A86E4C" /></radialGradient>
//         <linearGradient id="msc-gold" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFE58A" /><stop offset=".5" stopColor="#E8B530" /><stop offset="1" stopColor="#A87A12" /></linearGradient>
//       </defs>

//       {/* The far arm and leg first, then the body, then the near ones */}
//       <Leg side="l" />
//       <Leg side="r" />
//       <Arm side="l" />

//       {/* Neck, then the fitted shirt with a shine, its collar, the button line and buttons */}
//       <rect x="26.5" y="-1" width="7" height="7" rx="2" fill="url(#msc-skin)" />
//       <path d="M15.5 11.5c0-5.5 3.5-8 8.5-8h12c5 0 8.5 2.5 8.5 8l-1.8 38.5H17.3z" fill="url(#msc-shirt)" />
//       <path d="M19.5 9.5c.6-2.6 2.2-4 4.4-4.4" stroke="#fff" strokeOpacity=".4" strokeWidth="1.6" strokeLinecap="round" fill="none" />
//       <path d="M30 6v42" stroke="#00598A" strokeWidth=".8" opacity=".7" />
//       {[28, 36, 43].map((y) => <circle key={y} cx="30" cy={y} r=".95" fill="#E9F6FD" />)}
//       <path d="M30 6.5 24 3.5l-2.2 6.5zM30 6.5l6-3 2.2 6.5z" fill="#F2FAFF" stroke="#9CCFE8" strokeWidth=".4" strokeLinejoin="round" />

//       {/* Belt and its gold buckle */}
//       <rect x="17" y="47.5" width="26" height="5.5" rx="1.2" fill="#3E2616" />
//       <rect x="25.5" y="46.2" width="9" height="8" rx="1.8" fill="url(#msc-gold)" stroke="#8A6410" strokeWidth=".6" />
//       <rect x="27.6" y="48.3" width="4.8" height="3.8" rx=".8" fill="#3E2616" />

//       {/* The DC badge on his chest (21 Nov 2026, on request): navy with a cyan edge, a bolt and "DC" */}
//       <g>
//         <rect x="20" y="12.5" width="20" height="11" rx="2.4" fill="#060448" stroke="#5CC4F4" strokeWidth=".9" />
//         <path d="M24.6 14.2 22.4 18.4h2.3l-.7 3.4 2.8-4.4h-2.3z" fill="#FFD23F" />
//         <text x="33.2" y="21.4" textAnchor="middle" fontSize="8" fontWeight="800" fontStyle="italic" fill="#fff" style={{ fontFamily: 'var(--font-display, system-ui, sans-serif)', letterSpacing: '.02em' }}>DC</text>
//       </g>

//       <Arm side="r" />
//     </svg>
//   );
// }

// export default function Mascot() {
//   const [chatOpen, setChatOpen] = useState(false);
//   // x, y: where he stands (y > 0 sinks him below the bottom edge); r: lean in degrees; t: the CSS transition
//   const [s, setS] = useState({ x: OFF, y: 0, r: 0, dir: 1, t: 'none', mode: 'idle', line: '' });
//   const pos = useRef(OFF);

//   useEffect(() => {
//     const onState = (e) => setChatOpen(Boolean(e.detail?.open));
//     window.addEventListener('faradigm:chat-state', onState);
//     return () => window.removeEventListener('faradigm:chat-state', onState);
//   }, []);

//   useEffect(() => {
//     let alive = true;
//     const set = (v) => { if (alive) setS((p) => ({ ...p, ...v })); };

//     if (prefersReducedMotion) {
//       // Standing still in the bottom left corner, saying hello once
//       set({ x: 16, mode: 'idle', line: 'Hi! Click me to chat' });
//       const t = setTimeout(() => set({ line: '' }), 6000);
//       return () => { alive = false; clearTimeout(t); };
//     }

//     const walkTo = async (tx) => {
//       const dur = Math.abs(tx - pos.current) / SPEED;
//       set({ x: tx, y: 0, r: tx > pos.current ? 3 : -3, dir: tx > pos.current ? 1 : -1, t: `transform ${dur}s linear`, mode: 'walking', line: '' });
//       pos.current = tx;
//       await sleep(dur * 1000);
//       set({ r: 0, mode: 'idle' });
//     };
//     const wave = async (ms, line = pickLine()) => {
//       set({ mode: 'waving', line });
//       await sleep(ms);
//       set({ mode: 'idle', line: '' });
//     };
//     const jump = async (v) => { set({ ...v, t: 'none' }); if (v.x !== undefined) pos.current = v.x; await sleep(60); };

//     (async () => {
//       await sleep(4500); // after the intro
//       while (alive) {
//         await walkTo(40 + Math.random() * (maxX() - 40));
//         if (!alive) break;
//         if (Math.random() < 0.6) await wave(2800); else await sleep(1200);
//         const r = Math.random();
//         if (r < 0.25) {
//           // Off the left edge, then leaning back in from it to wave
//           await walkTo(OFF);
//           await sleep(2000 + Math.random() * 2500);
//           set({ x: -30, r: 16, t: 'transform .6s cubic-bezier(.2,.8,.3,1)' });
//           pos.current = -30;
//           await sleep(650);
//           await wave(3600);
//           set({ x: OFF, r: 0, t: 'transform .5s ease-in' });
//           pos.current = OFF;
//           await sleep(2200);
//         } else if (r < 0.42) {
//           // Off the left edge, then popping up from the bottom somewhere to wave
//           await walkTo(OFF);
//           await sleep(1500 + Math.random() * 2000);
//           await jump({ x: 60 + Math.random() * (maxX() - 60), y: 220 });
//           set({ y: 100, t: 'transform .6s cubic-bezier(.2,1.3,.4,1)' });
//           await sleep(650);
//           await wave(3400);
//           set({ y: 220, t: 'transform .45s ease-in' });
//           await sleep(1800);
//           await jump({ x: OFF, y: 0 });
//         }
//       }
//     })();
//     return () => { alive = false; };
//   }, []);

//   return (
//     <div
//       className={cn('mascot fixed bottom-0 left-0 z-40 max-sm:scale-[.82] max-sm:origin-bottom-left', `is-${s.mode}`, chatOpen && 'pointer-events-none opacity-0')}
//       // --dir: which way he walks (1 right, -1 left), so his steps reach forward in that direction (mascot.css)
//       style={{ '--dir': s.dir, transform: `translate3d(${s.x}px,${s.y}px,0) rotate(${s.r}deg)`, transition: `${s.t}, opacity .3s`, transformOrigin: '50% 100%' }}
//     >
//       {s.line && (
//         // Kept upright when he leans; at the left edge it starts at his shoulder instead of centring, so it stays on screen
//         <div className={cn('absolute bottom-full mb-1', s.x < 20 ? 'left-[60%]' : 'left-1/2')} style={{ transform: `rotate(${-s.r}deg)` }}>
//           <p aria-live="polite" className={cn('absolute bottom-0 left-0', s.x < 20 ? 'mascot-bubble-start' : 'mascot-bubble', ' m-0 rounded-xl border bg-surface-raised px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap text-heading shadow-[0_10px_24px_-12px_rgba(3,2,47,.45)] after:absolute after:top-full after:-ml-1.5 after:border-[6px] after:border-transparent after:border-t-surface-raised', s.x < 20 ? 'after:left-4' : 'after:left-1/2')}>
//             {s.line}
//           </p>
//         </div>
//       )}
//       <button
//         type="button"
//         onClick={() => window.dispatchEvent(new Event('faradigm:open-chat'))}
//         aria-label="Chat with FaraDigm"
//         className="block cursor-pointer border-0 bg-transparent p-0 pb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan"
//       >
//         <span className="mascot-figure flex flex-col items-center drop-shadow-[0_6px_6px_rgba(3,2,47,.25)]" style={{ width: W }}>
//           {/* His face, made a little cartoon-like (flat colours and ink lines, 21 Nov 2026); the plain cut-out is ceo-head.webp */}
//           <img src="/mascot/ceo-head-toon.webp" alt="" width="54" height="73" loading="lazy" decoding="async" className="mascot-head relative z-10 block h-[73px] w-[54px] origin-bottom" />
//           <Body />
//         </span>
//       </button>
//     </div>
//   );
// }




import { useEffect, useState } from 'react';
import { cn, prefersReducedMotion } from '../lib/env.js';
import './mascot.css';

/**
 * The CEO (21 Nov 2026, on request; changed 23 Nov 2026 so that he no longer walks): a small figure with the CEO's own
 * face (public/mascot/ceo-head-toon.webp) on a drawn body. He leans in from the bottom left corner, waves with a short
 * speech bubble, and slips out again; then the same from the bottom right corner, left and right in turn. Clicking him
 * opens the chat (components/ChatBot.jsx, 'faradigm:open-chat'); he hides while the chat is open. With reduced motion
 * he peeks in from the left corner once and says hello.
 */

const W = 60; // the figure's width in px
const SHOW = 30; // how much of him stays on screen while he peeks in from an edge, px
const LEAN = 16; // how far he leans in toward the screen, degrees
const LINES = ['Hi! 👋', 'Hello there!', 'Need help? Click me!', 'Click me to chat'];

const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
let last = '';
/** A line, never the same one twice in a row. */
const pickLine = () => { const rest = LINES.filter((l) => l !== last); last = rest[Math.floor(Math.random() * rest.length)]; return last; };
/**
 * The body under the head (21 Nov 2026, on request): a slim, jointed action figure, after a toy-figure reference but
 * in his own clothes, nothing from a known character. A fitted cyan collared shirt with buttons, a "DC" badge on the
 * chest, a brown belt with a gold buckle, slim navy trousers and brown boots, all shaded like moulded plastic. Arms bend at the elbow and legs
 * at the knee (each joint is its own group, turning about its own point: transform-origin in the 60 × 130 grid), so
 * walking and waving move like a real figure (mascot.css). Yellow sparks pop at his hand while he waves.
 */
const J = (x, y) => ({ transformBox: 'view-box', transformOrigin: `${x}px ${y}px` }); // a joint at x, y on the grid

function Arm({ side }) {
  const x = side === 'l' ? 8.5 : 43.5; // the sleeve's left edge
  const c = x + 4; // its centre line
  const thumb = side === 'l' ? c + 4 : c - 4;
  return (
    <g className={`mascot-arm mascot-arm-${side}`} style={J(c, 8)}>
      <rect x={x} y="6" width="8" height="23" rx="4" fill="url(#msc-shirt)" />
      <g className="mascot-fore" style={J(c, 28)}>
        <rect x={x + 0.3} y="26.5" width="7.4" height="20" rx="3.6" fill="url(#msc-shirt)" />
        <rect x={x + 0.1} y="44" width="7.8" height="3" rx="1.2" fill="#E9F6FD" />
        <circle cx={c} cy="51" r="4.8" fill="url(#msc-skin)" />
        <ellipse cx={thumb} cy="48.6" rx="1.6" ry="2.2" fill="url(#msc-skin)" />
        {/* Sparks at the hand while waving; the left hand's are the right hand's, mirrored */}
        <g className="mascot-sparks" fill="#FFD23F" stroke="#E0A800" strokeWidth=".4" strokeLinejoin="round" transform={side === 'l' ? 'translate(60 0) scale(-1 1)' : undefined}>
          <path className="mascot-spark" d="M53 50.5l-2.4 3.4h2l-.8 2.8 2.8-3.8h-2z" />
          <path className="mascot-spark" d="M50 57l-2 2.8h1.6l-.6 2.2 2.2-3h-1.6z" />
          <path className="mascot-spark" d="M55.5 44.5l-1.8 2.6h1.5l-.5 2 2-2.8h-1.5z" />
        </g>
      </g>
    </g>
  );
}

function Leg({ side }) {
  const x = side === 'l' ? 19 : 30.5; // the trouser leg's left edge
  const c = x + 5.25;
  return (
    <g className={`mascot-leg mascot-leg-${side}`} style={J(c, 53)}>
      <rect x={x} y="51" width="10.5" height="36" rx="4.5" fill="url(#msc-jeans)" />
      {/* Front pocket and the outside seam */}
      <path d={side === 'l' ? `M${x + 1.5} 55q3 5 8 4` : `M${x + 9} 55q-3 5-8 4`} stroke="#0B1450" strokeWidth=".7" fill="none" opacity=".8" />
      <path d={`M${side === 'l' ? x + 1.6 : x + 8.9} 60v25`} stroke="#4C63C9" strokeWidth=".6" opacity=".55" />
      <g className="mascot-shin" style={J(c, 86)}>
        <rect x={x + 0.3} y="84" width="9.9" height="27" rx="4.2" fill="url(#msc-jeans)" />
        {/* Boot: the shaft, its turned-down top and the sole */}
        <rect x={x - 0.6} y="107" width="11.7" height="17" rx="3.2" fill="url(#msc-boot)" />
        <rect x={x - 1} y="106" width="12.5" height="3.4" rx="1.4" fill="#7A4C2E" />
        <rect x={x - 1.6} y="122.4" width="13.7" height="3.6" rx="1.6" fill="#2A1A10" />
        <ellipse cx={x + 2.4} cy="112" rx="1.2" ry="3" fill="#fff" opacity=".22" />
      </g>
    </g>
  );
}

function Body() {
  return (
    <svg viewBox="0 0 60 130" width="60" height="130" aria-hidden="true" className="relative z-0 -mt-2 block overflow-visible">
      <defs>
        <linearGradient id="msc-shirt" x1="0" x2="1"><stop offset="0" stopColor="#006A9E" /><stop offset=".45" stopColor="#22B4F2" /><stop offset="1" stopColor="#00679A" /></linearGradient>
        <linearGradient id="msc-jeans" x1="0" x2="1"><stop offset="0" stopColor="#132066" /><stop offset=".5" stopColor="#2B3FA6" /><stop offset="1" stopColor="#111C5C" /></linearGradient>
        <linearGradient id="msc-boot" x1="0" x2="1"><stop offset="0" stopColor="#4A2E1C" /><stop offset=".45" stopColor="#8A5A38" /><stop offset="1" stopColor="#4A2E1C" /></linearGradient>
        <radialGradient id="msc-skin" cx=".38" cy=".35" r=".75"><stop offset="0" stopColor="#F0C29E" /><stop offset=".7" stopColor="#D49A72" /><stop offset="1" stopColor="#A86E4C" /></radialGradient>
        <linearGradient id="msc-gold" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFE58A" /><stop offset=".5" stopColor="#E8B530" /><stop offset="1" stopColor="#A87A12" /></linearGradient>
      </defs>

      {/* The far arm and leg first, then the body, then the near ones */}
      <Leg side="l" />
      <Leg side="r" />
      <Arm side="l" />

      {/* Neck, then the fitted shirt with a shine, its collar, the button line and buttons */}
      <rect x="26.5" y="-1" width="7" height="7" rx="2" fill="url(#msc-skin)" />
      <path d="M15.5 11.5c0-5.5 3.5-8 8.5-8h12c5 0 8.5 2.5 8.5 8l-1.8 38.5H17.3z" fill="url(#msc-shirt)" />
      <path d="M19.5 9.5c.6-2.6 2.2-4 4.4-4.4" stroke="#fff" strokeOpacity=".4" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M30 6v42" stroke="#00598A" strokeWidth=".8" opacity=".7" />
      {[28, 36, 43].map((y) => <circle key={y} cx="30" cy={y} r=".95" fill="#E9F6FD" />)}
      <path d="M30 6.5 24 3.5l-2.2 6.5zM30 6.5l6-3 2.2 6.5z" fill="#F2FAFF" stroke="#9CCFE8" strokeWidth=".4" strokeLinejoin="round" />

      {/* Belt and its gold buckle */}
      <rect x="17" y="47.5" width="26" height="5.5" rx="1.2" fill="#3E2616" />
      <rect x="25.5" y="46.2" width="9" height="8" rx="1.8" fill="url(#msc-gold)" stroke="#8A6410" strokeWidth=".6" />
      <rect x="27.6" y="48.3" width="4.8" height="3.8" rx=".8" fill="#3E2616" />

      {/* The DC badge on his chest (21 Nov 2026, on request): navy with a cyan edge, a bolt and "DC" */}
      <g>
        <rect x="20" y="12.5" width="20" height="11" rx="2.4" fill="#060448" stroke="#5CC4F4" strokeWidth=".9" />
        <path d="M24.6 14.2 22.4 18.4h2.3l-.7 3.4 2.8-4.4h-2.3z" fill="#FFD23F" />
        <text x="33.2" y="21.4" textAnchor="middle" fontSize="8" fontWeight="800" fontStyle="italic" fill="#fff" style={{ fontFamily: 'var(--font-display, system-ui, sans-serif)', letterSpacing: '.02em' }}>DC</text>
      </g>

      <Arm side="r" />
    </svg>
  );
}

export default function Mascot() {
  const [chatOpen, setChatOpen] = useState(false);
  // side: the edge he peeks in from; x, y: where he stands; r: lean in degrees; t: the CSS transition
  const [s, setS] = useState({ side: 'left', x: -110, y: 0, r: 0, t: 'transform 0s', mode: 'idle', line: '' });

  useEffect(() => {
    const onState = (e) => setChatOpen(Boolean(e.detail?.open));
    window.addEventListener('faradigm:chat-state', onState);
    return () => window.removeEventListener('faradigm:chat-state', onState);
  }, []);

  useEffect(() => {
    let alive = true;
    const set = (v) => { if (alive) setS((p) => ({ ...p, ...v })); };
    // x is measured from the edge he is anchored to (left-0 or right-0 below), not from the left of the screen, so the
    // right corner stays right whatever the window width does (a resize, devtools, a scrollbar)
    const hideX = (side) => (side === 'left' ? -110 : 110); // out of sight past that edge
    const peekX = (side) => (side === 'left' ? -SHOW : SHOW); // only SHOW px of him on screen

    if (prefersReducedMotion) {
      // Peeking in from the bottom left corner, saying hello once
      set({ side: 'left', x: -SHOW, r: LEAN, mode: 'idle', line: 'Hi! Click me to chat' });
      const t = setTimeout(() => set({ line: '' }), 6000);
      return () => { alive = false; clearTimeout(t); };
    }

    (async () => {
      await sleep(4500); // after the intro
      // He no longer walks: he leans in from the bottom left corner, waves with a line, slips out again; then the same
      // from the bottom right corner, and so on, left and right in turn
      for (let i = 0; alive; i += 1) {
        const side = i % 2 === 0 ? 'left' : 'right';
        set({ side, x: hideX(side), y: 0, r: 0, t: 'transform 0s', mode: 'idle', line: '' });
        await sleep(80);
        set({ x: peekX(side), r: (side === 'left' ? 1 : -1) * LEAN, t: 'transform .6s cubic-bezier(.2,.8,.3,1)' });
        await sleep(650);
        set({ mode: 'waving', line: pickLine() });
        await sleep(3600);
        set({ mode: 'idle', line: '' });
        set({ x: hideX(side), r: 0, t: 'transform .5s ease-in' });
        await sleep(500 + 5000 + Math.random() * 4000); // out of sight for a while before the other corner
      }
    })();
    return () => { alive = false; };
  }, []);

  const right = s.side === 'right';
  return (
    <div
      className={cn('mascot fixed bottom-0 z-40 scale-[.8] max-sm:scale-[.66]', `is-${s.mode}`, `is-side-${s.side}`, right ? 'right-0' : 'left-0', chatOpen && 'pointer-events-none opacity-0')}
      style={{ transform: `translate3d(${s.x}px,${s.y}px,0) rotate(${s.r}deg)`, transition: `${s.t}, opacity .3s`, transformOrigin: '50% 100%' }}
    >
      {s.line && (
        // Kept upright when he leans. Beside his shoulder, on the screen side of him: to his right at the left corner, to his left at the right one
        <div className={cn('absolute bottom-full mb-1', right ? 'right-[60%]' : 'left-[60%]')} style={{ transform: `rotate(${-s.r}deg)` }}>
          <p
            aria-live="polite"
            className={cn(
              'absolute bottom-0 m-0 rounded-xl border bg-surface-raised px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap text-heading shadow-[0_10px_24px_-12px_rgba(3,2,47,.45)] after:absolute after:top-full after:border-[6px] after:border-transparent after:border-t-surface-raised',
              right ? 'right-0 mascot-bubble-end after:right-4 after:-mr-1.5' : 'left-0 mascot-bubble-start after:left-4 after:-ml-1.5',
            )}
          >
            {s.line}
          </p>
        </div>
      )}
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event('faradigm:open-chat'))}
        aria-label="Chat with FaraDigm"
        className="block cursor-pointer border-0 bg-transparent p-0 pb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan"
      >
        <span className="mascot-figure flex flex-col items-center drop-shadow-[0_6px_6px_rgba(3,2,47,.25)]" style={{ width: W }}>
          {/* His face, made a little cartoon-like (flat colours and ink lines, 21 Nov 2026); the plain cut-out is ceo-head.webp */}
          <img src="/mascot/ceo-head-toon.webp" alt="" width="54" height="73" loading="lazy" decoding="async" className="mascot-head relative z-10 block h-[73px] w-[54px] origin-bottom" />
          <Body />
        </span>
      </button>
    </div>
  );
}