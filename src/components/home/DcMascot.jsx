import { cn } from '../../lib/env.js';

/**
 * The chatbot character, waist up, arms folded across his chest (10 Dec 2026, on request: the DC mascot beside the
 * Home "Why we chose DC" title; the first try had namaste hands, then the user asked for folded arms, as in a reference
 * photo of a man in a blazer). The same character as the chat opener (CeoChibi.jsx): his 3D animated-film head
 * (public/mascot/ceo-head-3d.webp) on the same grey blazer and navy shirt with the lightning pin, shaded the same way.
 * His left arm (the viewer's right) lies on top, its hand gripping his other arm above the elbow; the other forearm runs
 * underneath, its hand tucked under his left arm, so the forearms cross a little like an X. Cut at the waist, the
 * foot fading out. Proportions as the chibi's: on a 72-unit width the head is 70 × 81 and the body 64 wide, overlapping
 * the head by 10 units; this body starts 4 units higher (its neck), hence the -14 unit (-19.44 %) margin. Only a picture.
 */

// The two arms on the body's 64-unit grid: shoulder, elbow, the forearm's end. The under arm's hand is hidden under
// the top arm's sleeve; the top arm's sleeve ends at f, its navy cuff runs to the wrist w, then the hand.
const UNDER = { s: [14.5, 12], e: [10.5, 29], f: [50.5, 22] };
const TOP = { s: [49.5, 12], e: [53.5, 29.5], f: [22.46, 24.66], w: [19.5, 24.2] };
const seg = (a, b) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
// A sleeve as a shaded tube: the dark edge, the grey cloth, a highlight from the top left. The under arm is a shade
// darker (further back), so the two forearms read apart where they cross.
const UNDER_LAYERS = [['#232429', 10, 1], ['#4E515A', 8.4, 1], ['#8A8E98', 3, 0.4]];
const TOP_LAYERS = [['#2A2C32', 10, 1], ['#686C76', 8.4, 1], ['#A9ADB6', 3, 0.5]];

/**
 * One arm, each layer laid for the whole arm before the next so the elbow has no seam. The upper arm has round ends
 * (shoulder, elbow). A tucked forearm ends round, under the other sleeve; the top one ends flat at the sleeve's
 * opening, with the cuff coming out of it.
 */
function Arm({ a, layers }) {
  return (
    <g fill="none">
      {/* The top forearm's shadow on the arm under it */}
      {a.w && <path d={seg(a.e, a.f)} stroke="#14151A" strokeWidth="9" opacity=".35" transform="translate(0 1.8)" />}
      {a.w && <path d={seg(a.e, a.w)} stroke="url(#nm-shirt)" strokeWidth="6.6" />}
      {layers.map(([color, width, opacity]) => (
        <g key={color} stroke={color} strokeWidth={width} opacity={opacity} transform={opacity < 1 ? 'translate(-1.1 -1.2)' : undefined}>
          <path d={seg(a.s, a.e)} strokeLinecap="round" />
          <path d={seg(a.e, a.f)} strokeLinecap={a.w ? 'butt' : 'round'} />
        </g>
      ))}
    </g>
  );
}

export default function DcMascot({ className }) {
  // The waist fades out (the last few units, below his folded arms and pocket flaps), so he has no hard cut line
  const fade = 'linear-gradient(to bottom, #000 93%, transparent)';
  return (
    <span aria-hidden="true" className={cn('pointer-events-none flex flex-col items-center select-none', className)} style={{ maskImage: fade, WebkitMaskImage: fade }}>
      <img src="/mascot/ceo-head-3d.webp" alt="" width="176" height="204" loading="lazy" decoding="async" draggable="false" className="relative z-10 block h-auto w-[97.2%]" />
      <svg viewBox="0 -4 64 45" className="-mt-[19.44%] block h-auto w-[88.9%]">
        <defs>
          <radialGradient id="nm-suit" cx=".32" cy=".2" r=".95"><stop offset="0" stopColor="#9EA2AC" /><stop offset=".35" stopColor="#6A6E78" /><stop offset=".75" stopColor="#44474F" /><stop offset="1" stopColor="#2A2C32" /></radialGradient>
          <radialGradient id="nm-skin" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FFE3CB" /><stop offset=".45" stopColor="#E7B089" /><stop offset="1" stopColor="#A06440" /></radialGradient>
          <linearGradient id="nm-shirt" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#34477A" /><stop offset="1" stopColor="#18213F" /></linearGradient>
        </defs>

        {/* Neck with the shade under his chin */}
        <rect x="27.5" y="-3" width="9" height="8" rx="3" fill="url(#nm-skin)" />
        <ellipse cx="32" cy="3.2" rx="7.5" ry="2.4" fill="#2A1508" opacity=".3" />

        {/* The blazer (the chibi's own outline, cut at the waist), its cyan rim light and the sheen on the shoulder */}
        <path d="M21 3.5C15 3.5 12 6.5 12 11.5l1.6 17.5c-1.1 5-1.3 9-1.3 14 0 3 1.6 4.5 4.4 4.5h30.6c2.8 0 4.4-1.5 4.4-4.5 0-5-.2-9-1.3-14L52 11.5c0-5-3-8-9-8z" fill="url(#nm-suit)" stroke="#5CC4F4" strokeOpacity=".25" strokeWidth=".7" />
        <ellipse cx="20" cy="8.5" rx="6" ry="2.5" transform="rotate(-15 20 8.5)" fill="#fff" opacity=".22" />
        {/* Navy shirt in the V, its collar points and buttons, then the lapels */}
        <path d="M25 3.5 32 27l7-23.5z" fill="url(#nm-shirt)" />
        <path d="M25.6 3.2 32 7.4l-2.8 3.8zM38.4 3.2 32 7.4l2.8 3.8z" fill="#26345E" stroke="#4A5D94" strokeWidth=".35" strokeLinejoin="round" />
        <circle cx="32" cy="13" r=".75" fill="#9FB1DA" opacity=".8" />
        <circle cx="32" cy="18" r=".75" fill="#9FB1DA" opacity=".8" />
        <path d="M25 3.5 32 27 21.2 14.2zM39 3.5 32 27l10.8-12.8z" fill="#3E4149" stroke="#fff" strokeOpacity=".18" strokeWidth=".5" strokeLinejoin="round" />
        {/* The lightning pin on his lapel (the DC specialist), a little in from the chibi's, clear of his top arm */}
        <path d="M42.5 12.6 40.1 17h2.1l-.7 3.2 2.9-4.6h-2.1z" fill="#FFD23F" stroke="#B88600" strokeWidth=".35" strokeLinejoin="round" />

        {/* The soft shadow his folded arms cast on his front */}
        <ellipse cx="32" cy="32.4" rx="17" ry="2.2" fill="#14151A" opacity=".3" />

        {/* The folded arms: the under arm first, then the top arm across it */}
        <Arm a={UNDER} layers={UNDER_LAYERS} />
        <Arm a={TOP} layers={TOP_LAYERS} />

        {/* The top arm's hand, gripping his other arm above the elbow: a mitten with its thumb on top, the fingers
            wrapping round the arm, the light from the top left */}
        <ellipse cx="15.4" cy="23.2" rx="4.4" ry="4" fill="url(#nm-skin)" />
        <path d="M18.6 21.2q-2.2-1.4-4.4-.6" stroke="#8A5030" strokeWidth=".5" opacity=".55" fill="none" strokeLinecap="round" />
        <path d="M12.4 22.4v2.6M14.1 23v2.8" stroke="#8A5030" strokeWidth=".45" opacity=".45" fill="none" strokeLinecap="round" />
        <ellipse cx="14.6" cy="21.6" rx="1.6" ry=".9" fill="#fff" opacity=".4" />
      </svg>
    </span>
  );
}
