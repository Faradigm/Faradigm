import { memo, useEffect, useRef, useState } from 'react';
import { cn, prefersReducedMotion } from '../lib/env.js';
import { introOut, onIntroOut } from '../lib/intro.js';
import { pastFold } from './ScrollWidgets.jsx';
import { uiScale } from '../lib/uiScale.js';
import './ceo-chibi.css';

/**
 * The CEO as a mini (chibi) character (3 Dec 2026, on request). A big head (his face as a cute 3D animated-film
 * character, made with Canva's AI image tool from his photo) on a short body shaded like a 3D render in his own
 * outfit (grey blazer, navy shirt; rounded volumes, glossy shoes, a contact shadow). No known character's look.
 * He moves like a real person, feet always on the floor (the bottom of the screen, or since 10 Dec 2026 the height a
 * visitor last dragged him to; he walks on from wherever he was let go). He walks in from past an edge
 * with a little waddle, all the way on to a spot a little in from the edge (5 Dec 2026; until then he only peeked
 * round the edge, leaning out), stands upright, waves and says a line, stays a few seconds, then walks back out and
 * stays out of sight a few seconds. Left and right in turn; at the right, once Back to top shows, he stands clear to
 * its left.
 * Clicking him opens the chat (ChatBot.jsx, 'faradigm:open-chat'): he walks off, and ChatChibi (below) steps out beside
 * the open panel. When the chat closes ('faradigm:chat-state') he walks in again and carries on (31 Dec 2026, "the
 * animation shouldn't stop when he is clicked"; he used to freeze and fade).
 * Phones and tablets: he walks in and out there too (31 Dec 2026, on request; from 24 Dec he walked in once and stayed).
 * He is the only way into the chat, so he keeps to one side and is out of sight for half a second only. He stands on top
 * of the Home enquiry bar instead of hiding from it.
 * With reduced motion he stands at the left and says hello once. Mascot.jsx / Mascot3D.jsx are kept, off.
 */

// "Drag me anywhere" is off (5 Dec 2026, team review: "remove this statement, not required"); he can still be dragged
const LINES = ['Hi! 👋', 'Hello there!', 'Need help? Click me!', 'Click me to chat', 'Talk DC with us!'];
let last = '';
/** A line, never the same one twice in a row. */
const pickLine = () => { const rest = LINES.filter((l) => l !== last); last = rest[Math.floor(Math.random() * rest.length)]; return last; };
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });

// x is measured from the edge he is anchored to (left-0 or right-0), so the right edge stays right on any width.
// Times uiScale(): above 1240px the whole layout (him included) grows with the screen. On phones he is scaled to .68
// about that corner, which scales these offsets with him.
const phone = () => window.innerWidth <= 600; // max-sm, where he is scaled
const stays = () => window.innerWidth <= 1080; // max-lg: he keeps to one side and is back at once
// The Home enquiry bar's height while it is up (StickyEnquiry.jsx h-16; ceo-chibi.css lifts him by the same 64px)
const barHeight = () => (phone() && document.documentElement.classList.contains('enquiry-bar') ? 64 : 0);
const W = 72; // his width, px
const hideX = (side) => (side === 'left' ? -1 : 1) * (W + 20) * uiScale(); // out of sight past that edge
// Until 5 Dec 2026 he only peeked: 64 of his 72px on screen (his far shoulder past the edge; at the right, his arm
// behind Back to top), leaning 10° out round the edge. Since then, on request ("come more in front, a little more
// toward the centre"), he walks all the way on and stands upright IN px in from the edge. At the right, once Back to
// top shows (scrolled past 700px), he stands clear to its left (the button is 48px at 22px from the edge; on phones
// at 16px, and he is scaled .68 there, hence the larger figure).
// 28px: fully on screen but still in the page margin, so he never covers the Home banner's ‹ arrow (at 72px he did)
const IN = 28;
const standX = (side) => {
  if (side === 'left') return IN * uiScale();
  return -(pastFold() ? (phone() ? 112 : 96) : IN) * uiScale();
};
const WALK = 1000; // ms: ChatChibi's walk out from behind the panel
const scaleK = () => (typeof window !== 'undefined' && phone() ? 0.68 : 1); // his phone scale: on-screen px = his own px × this (read while drawing him, so it must also work in the pre-render)
const hdrBottom = () => document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
// The highest he can be raised (screen px): his top and his bubble stay clear of the header
const maxLift = (h) => Math.max(0, window.innerHeight - h - hdrBottom() - 44);
// Where he stands at a side when dragged there: IN from the edge; on the floor at the right, clear of Back to top
const parkX = (side, lift) => (side === 'right' && lift > 90 ? -IN * uiScale() : standX(side));
// The roaming walk takes as long as its distance needs, at an easy pace (about 120 px a second, as the old peek walk)
const walkMs = (from, to) => Math.round(Math.abs(to - from) / uiScale() / 0.12);
// 5 Dec 2026, on request ("stay for some time on the screen, then walk away"; the visit was 2.7 s and he was back
// about 1 s later, so he never seemed to settle): he now stays out about 6 s, waving and saying his line, then standing
// with the line still up, and once he has walked away he stays out of sight about 4 s before the next visit
const WAVE = 2200; // ms of waving, with his line
const HOLD = 2800; // ms more standing there (a gentle bob), the line still up
const AWAY = 4000; // ms out of sight between visits (give or take half a second)
const REST = 3000; // phones and tablets: ms more standing there, without the line
const TURN = 500; // phones and tablets: ms out of sight before he is back
const LEAVE = 600; // ms to walk off when he is clicked, as the chat opens
const HELD = 4000; // the longest he waits for a pointer resting on him before he walks on

/**
 * One layer of the body, all on the same 64 × 72 grid and stacked in order. `at`: the point a moving part turns about (an
 * arm its shoulder, a leg its hip). Each is a drawing of its own (17 Dec 2026, lag on phones): as parts of one drawing,
 * every step and wave made the browser draw the whole of him, and lay him out, again on every frame; a separate layer
 * is just moved by the graphics chip.
 */
function Part({ name, at, children }) {
  return (
    <svg
      viewBox="0 0 64 72"
      className={cn(name, 'absolute inset-0 block size-full max-w-none overflow-visible')}
      style={at && { transformOrigin: `${(at[0] / 64) * 100}% ${(at[1] / 72) * 100}%` }}
    >
      {children}
    </svg>
  );
}

/**
 * One arm: a tapered sleeve hanging a little away from the body (the inner rotate), the navy shirt cuff, and a round
 * mitten hand with its thumb toward the body. The outer group is the one that swings and waves (ceo-chibi.css).
 */
function Arm({ side }) {
  const near = side === 'r';
  const sx = near ? 50 : 14; // the shoulder
  const flip = near ? -1 : 1;
  return (
    <Part name={`cc-arm-${side}`} at={[sx, 9]}>
      <g transform={`rotate(${8 * flip} ${sx} 9)`}>
        <path d={`M${sx - 4.6} 8.5c0-3 2-4.6 4.6-4.6s4.6 1.6 4.6 4.6l-.8 24.6h-7.6z`} fill="url(#cc-sleeve)" />
        <rect x={sx - 4} y="31" width="8" height="3.2" rx="1.4" fill="url(#cc-shirt)" />
        <circle cx={sx} cy="37.6" r="5" fill="url(#cc-skin)" />
        <ellipse cx={sx + 3.6 * flip} cy="35.6" rx="1.8" ry="2.5" fill="url(#cc-skin)" />
        <circle cx={sx - 1.6} cy="36" r="1.5" fill="#fff" opacity=".45" />
      </g>
    </Part>
  );
}

/**
 * The body under the head, in cute-chibi proportions (3 Dec 2026, "more accurate"): the head is a little over half of
 * him. A hip-length blazer (rounded shoulders, a slight waist, a cutaway front) over the navy shirt, arms whose hands
 * rest at the hips, short legs and big rounded shoes. A 64 × 72 grid, lit from the top left like a 3D render.
 */
function Body() {
  return (
    <span aria-hidden="true" className="relative z-0 -mt-2.5 block h-[72px] w-[64px]">
      <Part>
      <defs>
        {/* His own outfit, as in the 3D head render: a charcoal-grey blazer over a navy shirt */}
        <radialGradient id="cc-suit" cx=".32" cy=".2" r=".95"><stop offset="0" stopColor="#9EA2AC" /><stop offset=".35" stopColor="#6A6E78" /><stop offset=".75" stopColor="#44474F" /><stop offset="1" stopColor="#2A2C32" /></radialGradient>
        <linearGradient id="cc-sleeve" x1="0" x2="1"><stop offset="0" stopColor="#2C2E35" /><stop offset=".38" stopColor="#868A94" /><stop offset=".62" stopColor="#575A63" /><stop offset="1" stopColor="#2A2C32" /></linearGradient>
        <radialGradient id="cc-skin" cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#FFE3CB" /><stop offset=".45" stopColor="#E7B089" /><stop offset="1" stopColor="#A06440" /></radialGradient>
        <linearGradient id="cc-shirt" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#34477A" /><stop offset="1" stopColor="#18213F" /></linearGradient>
        <linearGradient id="cc-pant" x1="0" x2="1"><stop offset="0" stopColor="#0C0B22" /><stop offset=".42" stopColor="#3A3866" /><stop offset="1" stopColor="#09081C" /></linearGradient>
        <radialGradient id="cc-shoe" cx=".35" cy=".25" r=".8"><stop offset="0" stopColor="#6A6A76" /><stop offset=".45" stopColor="#202028" /><stop offset="1" stopColor="#050507" /></radialGradient>
        <radialGradient id="cc-ground"><stop offset="0" stopColor="#03022F" stopOpacity=".5" /><stop offset="1" stopColor="#03022F" stopOpacity="0" /></radialGradient>
        <radialGradient id="cc-btn" cx=".35" cy=".3" r=".7"><stop offset="0" stopColor="#8A8E98" /><stop offset="1" stopColor="#1E2026" /></radialGradient>
      </defs>

      {/* Contact shadow on the ground */}
      <ellipse cx="32" cy="69.6" rx="23" ry="3.2" fill="url(#cc-ground)" />
      </Part>

      {/* Legs and big rounded shoes: each leg steps on its own as he walks */}
      <Part name="cc-leg-l" at={[26.25, 43]}>
        <rect x="21.5" y="43" width="9.5" height="21" rx="4.2" fill="url(#cc-pant)" />
        <ellipse cx="25" cy="65.4" rx="8" ry="4.4" fill="url(#cc-shoe)" />
        <ellipse cx="22.6" cy="63.6" rx="2.8" ry="1" fill="#fff" opacity=".4" />
      </Part>
      <Part name="cc-leg-r" at={[37.75, 43]}>
        <rect x="33" y="43" width="9.5" height="21" rx="4.2" fill="url(#cc-pant)" />
        <ellipse cx="39" cy="65.4" rx="8" ry="4.4" fill="url(#cc-shoe)" />
        <ellipse cx="36.6" cy="63.6" rx="2.8" ry="1" fill="#fff" opacity=".4" />
      </Part>

      {/* Far arm (waves at the right edge) */}
      <Arm side="l" />

      <Part name="cc-torso">
      {/* Neck with the shade under his chin */}
      <rect x="27.5" y="-3" width="9" height="8" rx="3" fill="url(#cc-skin)" />
      <ellipse cx="32" cy="3.2" rx="7.5" ry="2.4" fill="#2A1508" opacity=".3" />

      {/* The blazer: rounded shoulders, a slight waist, a flared hem; a cyan rim light on its edge, a sheen on the
          shoulder */}
      <path d="M21 3.5C15 3.5 12 6.5 12 11.5l1.6 17.5c-1.1 5-1.3 9-1.3 14 0 3 1.6 4.5 4.4 4.5h30.6c2.8 0 4.4-1.5 4.4-4.5 0-5-.2-9-1.3-14L52 11.5c0-5-3-8-9-8z" fill="url(#cc-suit)" stroke="#5CC4F4" strokeOpacity=".25" strokeWidth=".7" />
      <ellipse cx="20" cy="8.5" rx="6" ry="2.5" transform="rotate(-15 20 8.5)" fill="#fff" opacity=".22" />
      {/* Navy shirt in the V, its collar points and buttons, then the lapels */}
      <path d="M25 3.5 32 27l7-23.5z" fill="url(#cc-shirt)" />
      <path d="M25.6 3.2 32 7.4l-2.8 3.8zM38.4 3.2 32 7.4l2.8 3.8z" fill="#26345E" stroke="#4A5D94" strokeWidth=".35" strokeLinejoin="round" />
      <circle cx="32" cy="13" r=".75" fill="#9FB1DA" opacity=".8" />
      <circle cx="32" cy="18" r=".75" fill="#9FB1DA" opacity=".8" />
      <path d="M25 3.5 32 27 21.2 14.2zM39 3.5 32 27l10.8-12.8z" fill="#3E4149" stroke="#fff" strokeOpacity=".18" strokeWidth=".5" strokeLinejoin="round" />
      {/* The front edge, parting into the cutaway at the hem; two buttons; pocket flaps */}
      <path d="M32 27v12.5M32 39.5q-1.6 4.5-4.6 8M32 39.5q1.6 4.5 4.6 8" stroke="#26282E" strokeWidth=".8" fill="none" />
      <circle cx="32" cy="30.5" r="1.3" fill="url(#cc-btn)" />
      <circle cx="32" cy="36.5" r="1.3" fill="url(#cc-btn)" />
      <rect x="16.5" y="37" width="9" height="2" rx=".8" fill="#4E515A" stroke="#2A2C32" strokeWidth=".3" />
      <rect x="38.5" y="37" width="9" height="2" rx=".8" fill="#4E515A" stroke="#2A2C32" strokeWidth=".3" />
      {/* A small lightning pin on his lapel: the DC specialist */}
      <path d="M44 12.6 41.6 17h2.1l-.7 3.2 2.9-4.6h-2.1z" fill="#FFD23F" stroke="#B88600" strokeWidth=".35" strokeLinejoin="round" />

      </Part>

      {/* Near arm (waves at the left edge) */}
      <Arm side="r" />
    </span>
  );
}

/** Him, head on body: the part that bobs, waddles and waves (ceo-chibi.css). memo: the same drawing every time, so it
 * isn't built again each time he changes what he is doing (17 Dec 2026). */
const Figure = memo(function Figure() {
  return (
    <span className="cc-figure flex w-[72px] origin-bottom flex-col items-center">
      {/* His face as a 3D animated-film character (3 Dec 2026: made with Canva's AI image tool from his photo,
          cut out along the jaw, so his beard sits on the drawn collar; public/mascot/ceo-head-3d.webp). Already lit,
          so no lighting overlays */}
      <span className="cc-head relative z-10 block h-[81px] w-[70px] origin-bottom">
        <img src="/mascot/ceo-head-3d.webp" alt="" width="176" height="204" decoding="async" draggable="false" className="block size-full" />
      </span>
      <Body />
    </span>
  );
});

/**
 * He stands beside the open chat (4 Dec 2026, on request): ChatBot.jsx places this against the panel's left side
 * (on phones, where the panel fills the width, on its top edge at the left). As the chat opens he steps out from
 * behind the panel, stands upright beside it and keeps waving with the arm on its side (short pauses between) until the chat
 * closes. Only a picture (the panel is the dialog), so screen readers and clicks pass him by.
 */
export function ChatChibi({ open }) {
  // x: px to the right of where he stands (positive = still behind the panel); r: lean; t: the CSS transition
  const [st, setSt] = useState({ x: W + 28, r: 0, t: 'transform 0s', mode: 'idle' });

  useEffect(() => {
    if (!open) {
      setSt({ x: W + 28, r: 0, t: 'transform .25s ease-in', mode: 'idle' });
      return undefined;
    }
    if (prefersReducedMotion) {
      setSt({ x: 0, r: 0, t: 'transform 0s', mode: 'peek' });
      return undefined;
    }
    let alive = true;
    const set = (v) => { if (alive) setSt((p) => ({ ...p, ...v })); };
    (async () => {
      // Out from behind the panel, as the panel fades in
      set({ x: W + 28, r: 0, t: 'transform 0s', mode: 'walking' });
      await sleep(LEAVE); // once he has walked off the page's edge, so there is one of him
      set({ x: 0, t: 'transform .7s linear' });
      await sleep(700);
      // Stands up straight beside it (4 Dec 2026: no lean here, it looked out of line next to the panel) and waves
      set({ mode: 'peek' });
      await sleep(250);
      // Keeps waving while the chat is open (4 Dec 2026: "not just standing"): about 2.4 s of waving, a short
      // breath, and again
      while (alive) {
        set({ mode: 'waving' });
        await sleep(2400);
        set({ mode: 'peek' });
        await sleep(700);
      }
    })();
    return () => { alive = false; };
  }, [open]);

  return (
    <div
      aria-hidden="true"
      className={cn('ceo-chibi cc-chat pointer-events-none is-side-left', `is-${st.mode}`, !open && 'is-away')}
      style={{ transform: `translate3d(${st.x}px,0,0)`, transition: `${st.t}, opacity .25s` }}
    >
      <span className="block pb-1" style={{ transform: `rotate(${st.r}deg)`, transformOrigin: '60% 100%', transition: 'transform .4s cubic-bezier(.3,.8,.3,1.2)' }}>
        <Figure />
      </span>
    </div>
  );
}

export default function CeoChibi() {
  const [ready, setReady] = useState(false); // the intro has lifted
  const [chatOpen, setChatOpen] = useState(false);
  // side: the edge; x: offset from that edge; r: lean; t: the CSS transition; mode: idle | walking | peek | waving;
  // line: the bubble
  // y: px he is raised off the floor (0 = standing on the bottom of the screen; set when he has been dragged up)
  const [s, setS] = useState({ side: 'left', x: -(W + 20), y: 0, r: 0, t: 'transform 0s', mode: 'idle', line: '' });
  // The pointer is on him, or he has keyboard focus: he doesn't walk away until it leaves, so a visitor about to click
  // him never sees him go
  const held = useRef(false);
  // Dragging (5 Dec 2026, on request: "if someone doesn't like that place, they can drag him anywhere, from both
  // sides"). A press that moves 6px or more becomes a drag (a shorter one is still a click, which opens the chat). He
  // follows the pointer anywhere on screen (kept below the header). What happens when he is let go: see resume below
  // (until 10 Dec 2026 he stayed put there for the visit, saved in sessionStorage; that code is gone).
  const wrap = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false); // the press was a drag: swallow the click that follows it
  const [dragging, setDragging] = useState(false);
  // 10 Dec 2026, on request ("draggable at any place in this area, and wherever it is left it starts walking from
  // there"): let go anywhere on screen (below the header), he stays at that spot, waves and says his line, then walks
  // out past the nearer edge at that height and carries on his routine at that height (his new floor) until dragged
  // again. resume: where he was let go ({ side, x }), for the routine to start from; lift: that height, his own px
  const resume = useRef(null);
  const lift = useRef(0);
  // Where he last stood ({ side, x }): when the chat closes he walks in again at that side
  const spot = useRef(null);
  const wasOpen = useRef(false); // the chat was open until now
  const leftAt = useRef(0); // when he will have walked off after a click
  const [gone, setGone] = useState(false); // hidden while the chat is open, once he has walked off
  // His height for a walk in: the one he was left at, kept clear of the header if the window got shorter since
  const liftNow = () => {
    const h = wrap.current?.getBoundingClientRect().height ?? 0;
    return Math.min(lift.current, maxLift(h) / scaleK());
  };

  useEffect(() => {
    if (introOut()) { setReady(true); return undefined; }
    return onIntroOut(() => setReady(true));
  }, []);

  useEffect(() => {
    const onState = (e) => setChatOpen(Boolean(e.detail?.open));
    window.addEventListener('faradigm:chat-state', onState);
    return () => window.removeEventListener('faradigm:chat-state', onState);
  }, []);

  useEffect(() => {
    if (!ready || dragging) return undefined; // not while he is being dragged
    // Clicked, the chat is open: he walks off past his edge, and ChatChibi stands beside the panel in his place. Left far
    // from an edge (dragged), or with reduced motion, he fades instead
    if (chatOpen) {
      wasOpen.current = true;
      held.current = false;
      const { side, x } = spot.current ?? { side: 'left', x: standX('left') };
      const off = hideX(side);
      if (prefersReducedMotion || Math.abs(off - x) > 260 * uiScale()) {
        leftAt.current = 0;
        setS((p) => ({ ...p, line: '' }));
        setGone(true);
        return undefined;
      }
      leftAt.current = Date.now() + LEAVE;
      setS((p) => ({ ...p, side, x: off, t: `transform ${LEAVE}ms linear`, mode: 'walking', line: '' }));
      const t = setTimeout(() => setGone(true), LEAVE);
      return () => clearTimeout(t);
    }
    let alive = true;
    const set = (v) => { if (alive) setS((p) => ({ ...p, ...v })); };

    const reopened = wasOpen.current; // the chat has just closed
    wasOpen.current = false;
    if (reopened) {
      setGone(false);
      if (prefersReducedMotion) return () => { alive = false; }; // still where he stood
      // Out of sight, ready to walk in (if the chat closed at once he is still walking off: let him)
      if (Date.now() >= leftAt.current) set({ x: hideX(spot.current?.side ?? 'left'), t: 'transform 0s', mode: 'idle', line: '' });
    }

    if (prefersReducedMotion) {
      // Left somewhere after a drag: he stays there (no walking with reduced motion)
      if (resume.current) { resume.current = null; return () => { alive = false; }; }
      set({ side: 'left', x: standX('left'), r: 0, mode: 'peek', line: 'Hi! Click me to chat' });
      const t = setTimeout(() => set({ line: '' }), 6000);
      return () => { alive = false; clearTimeout(t); };
    }

    // Waves and says a line, then stands there with the line still up
    const greet = async () => {
      set({ mode: 'peek' });
      await sleep(250);
      set({ mode: 'waving', line: pickLine() });
      await sleep(WAVE);
      set({ mode: 'peek' });
      await sleep(HOLD);
    };
    (async () => {
      // he comes in almost straight away (3 Dec 2026: "too late, make it faster")
      await sleep(Math.max(300, reopened ? leftAt.current - Date.now() : 0));
      if (!alive) return;
      const back = resume.current; // just let go after a drag: already standing where he was left
      resume.current = null;
      let side = back?.side ?? (reopened ? spot.current?.side : null) ?? 'left';
      for (let i = 0; alive; i += 1) {
        if (i && !stays()) side = side === 'left' ? 'right' : 'left'; // in turn; phones and tablets: the same side
        const dropped = i === 0 && back;
        // Out of sight past this edge, then he walks all the way on, to his spot a little in from the edge, at the
        // height he was last left at (the floor until he is dragged)
        const from = hideX(side);
        const y = dropped ? null : liftNow();
        const to = dropped ? back.x : y > 0 ? parkX(side, y * scaleK()) : standX(side);
        const walk = walkMs(from, to);
        if (alive) spot.current = { side, x: to };
        if (!dropped) {
          set({ side, x: from, y, r: 0, t: 'transform 0s', mode: 'walking', line: '' });
          await sleep(80);
          set({ x: to, t: `transform ${walk}ms linear` });
          await sleep(walk);
        }
        // Stays about 6 s (WAVE + HOLD), standing upright: waves and says a line, then stands there with the line
        // still up (it was about 2.7 s until 5 Dec 2026)
        await greet();
        if (stays()) {
          set({ line: '' });
          await sleep(REST);
        }
        // Not while someone is pointing at him, but a pointer left lying there doesn't stop him for good
        for (let w = 0; alive && held.current && w < HELD; w += 200) await sleep(200);
        set({ line: '' });
        await sleep(250);
        // Walks back out past the same edge, stays out of sight a few seconds, then comes in at the other one
        set({ mode: 'walking', x: from, t: `transform ${walk}ms linear` });
        await sleep(walk);
        set({ mode: 'idle' });
        await sleep(stays() ? TURN : AWAY - 500 + Math.random() * 1000);
      }
    })();
    return () => { alive = false; };
  }, [ready, dragging, chatOpen]);

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const r = wrap.current.getBoundingClientRect();
    drag.current = { id: e.pointerId, px: e.clientX, py: e.clientY, left: r.left, lift: window.innerHeight - r.bottom, w: r.width, h: r.height, moved: false };
    dragged.current = false;
    // From the press on, so a quick flick that leaves him at once still drags him
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.px;
    const dy = e.clientY - d.py;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      d.moved = true;
      dragged.current = true;
      setDragging(true);
    }
    // While dragged he hangs from the left edge (whichever side he was at), and follows the pointer, kept on screen
    const k = scaleK();
    const left = Math.min(Math.max(d.left + dx, 0), window.innerWidth - d.w);
    const lift = Math.min(Math.max(d.lift - dy, 0), maxLift(d.h));
    setS((p) => ({ ...p, side: 'left', x: left / k, y: lift / k, r: 0, t: 'transform 0s', mode: 'peek', line: '' }));
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (!d.moved) return;
    // Let go: he stays exactly there, anchored to the nearer side (which way he waves, shows his bubble and walks out).
    // 10 Dec 2026, on request: his routine carries on from this spot and at this height (resume, lift), no more
    // gliding back down to a bottom corner
    const k = scaleK();
    const r = wrap.current.getBoundingClientRect();
    const side = r.left + r.width / 2 < window.innerWidth / 2 ? 'left' : 'right';
    let x = side === 'left' ? r.left / k : -(window.innerWidth - r.right) / k;
    const up = Math.max(window.innerHeight - r.bottom, 0);
    const y = up <= barHeight() + 2 ? 0 : up / k; // on the enquiry bar counts as the floor: he comes down with it
    // Where he stays put, not in the corner Back to top shows up in, which would cover him
    const clear = stays() && side === 'right' && up < 130;
    if (clear) x = Math.min(x, -(phone() ? 112 : 96));
    setS((p) => ({ ...p, side, x, y, t: clear ? 'transform .25s ease-out' : 'transform 0s', mode: 'peek' }));
    lift.current = y;
    resume.current = { side, x };
    setDragging(false);
  };

  const right = s.side === 'right';
  return (
    <div
      ref={wrap}
      className={cn(
        'ceo-chibi fixed bottom-0 z-40 select-none max-sm:scale-[.68]',
        dragging && 'is-dragging',
        // At the right he stands behind the chat button (z-50), which covers part of him
        right ? 'right-0 origin-bottom-right' : 'left-0 origin-bottom-left',
        `is-side-${s.side}`,
        `is-${s.mode}`,
        (!ready || gone) && 'is-away',
        chatOpen && 'pointer-events-none',
      )}
      // --up: how high he already is on screen, so the enquiry bar lifts him only as far as he needs (ceo-chibi.css)
      style={{ '--up': `${s.y * scaleK()}px`, transform: `translate3d(${s.x}px,${-s.y}px,0)`, transition: `${s.t}, opacity .3s${dragging ? '' : ', translate .3s'}` }}
    >
      {s.line && (
        // Above his head, on the screen side of him
        <p
          aria-live="polite"
          className={cn(
            'cc-bubble absolute bottom-full m-0 mb-1.5 rounded-xl border bg-surface-raised px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap text-heading shadow-[0_10px_24px_-12px_rgba(3,2,47,.45)] after:absolute after:top-full after:border-[6px] after:border-transparent after:border-t-surface-raised',
            right ? 'right-[40%] origin-bottom-right after:right-3' : 'left-[50%] origin-bottom-left after:left-3',
          )}
        >
          {s.line}
        </p>
      )}
      <button
        type="button"
        onClick={() => {
          if (dragged.current) { dragged.current = false; return; } // the end of a drag, not a click
          window.dispatchEvent(new Event('faradigm:open-chat'));
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerEnter={() => { held.current = true; }}
        onPointerLeave={() => { held.current = false; }}
        // Reached with the keyboard only. Not the focus the closing chat hands back to him (it comes while chatOpen is still
        // true), nor a mouse click's: that focus stays on him, so he would never walk again
        onFocus={(e) => { if (!chatOpen && e.currentTarget.matches(':focus-visible')) held.current = true; }}
        onBlur={() => { held.current = false; }}
        aria-label="Chat with FaraDigm"
        title="Click to chat"
        tabIndex={ready && !chatOpen ? 0 : -1}
        // touch-none: on a touch screen a drag on him moves him instead of scrolling the page
        className={cn(
          'block touch-none border-0 bg-transparent p-0 pb-1 transition-transform duration-400 ease-[cubic-bezier(.3,.8,.3,1.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan',
          dragging ? 'cursor-grabbing' : 'cursor-grab',
        )}
        // The lean (none since 5 Dec 2026: r stays 0, he stands upright): about the foot nearest the screen (the right foot at the left edge, the left one at the right), so
        // that foot stays planted on the floor and the other lifts a little, as a person leaning round a corner does
        style={{ transform: `rotate(${s.r}deg)`, transformOrigin: right ? '40% 100%' : '60% 100%' }}
      >
        <Figure />
      </button>
    </div>
  );
}
