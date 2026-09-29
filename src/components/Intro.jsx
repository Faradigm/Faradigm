import { useCallback, useEffect, useState } from 'react';
import { prefersReducedMotion } from '../lib/env.js';
import logo from '../assets/faradigm-logo-colour.webp';

const PLAY_MS = 3900; // the shutter and the logo, then a short fade (see .intro-* in index.css)
const FADE_MS = 450;

// Plays every time the site is opened or refreshed (the layout mounts once per page load, so moving between
// pages inside the site never replays it). Skipped for visitors who ask their device for reduced motion.
const shouldPlay = () => !prefersReducedMotion;

/**
 * Opening intro, "Colour shutter": three solid blocks cut at the logo's italic angle (Navy, Cyan, Red,
 * sized to the brand's colour proportion) sweep across a white screen and uncover the official full-colour
 * logo. Flat, no glows, the artwork itself is never retyped or recoloured (Brand guidelines v1.0).
 * The page loads underneath; "Skip intro", any key, click or tap ends it at once.
 */
export default function Intro() {
  const [phase, setPhase] = useState(() => (shouldPlay() ? 'play' : 'done')); // play -> out -> done

  const finish = useCallback(() => setPhase((p) => (p === 'play' ? 'out' : p)), []);

  useEffect(() => {
    if (phase === 'play') {
      const root = document.documentElement;
      const prev = root.style.overflow;
      root.style.overflow = 'hidden'; // no scrolling the page behind the intro (any key skips it)
      const timer = setTimeout(finish, PLAY_MS);
      const onKey = () => finish();
      window.addEventListener('keydown', onKey);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('keydown', onKey);
        root.style.overflow = prev;
      };
    }
    if (phase === 'out') {
      const timer = setTimeout(() => setPhase('done'), FADE_MS);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [phase, finish]);

  if (phase === 'done') return null;

  return (
    <div
      className={`intro ${phase === 'out' ? 'intro-out' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="FaraDigm intro"
      onPointerDown={finish}
    >
      <div className="intro-center">
        <div className="intro-logo">
          <img src={logo} alt="FaraDigm®" width="1440" height="292" fetchPriority="high" decoding="async" />
        </div>
        {/* Brand line: headline in Archivo 800 italic (each word rises out of a mask), sub-line in Plex Mono */}
        <div className="intro-copy">
          <p className="intro-head" aria-label="Energy, stored fast.">
            {['Energy,', 'stored', 'fast.'].map((w, i) => (
              <span key={w} className="intro-word" aria-hidden="true"><span style={{ animationDelay: `${1.75 + i * 0.14}s` }}>{w}</span></span>
            ))}
          </p>
          <p className="intro-sub">Ultracapacitors · Made in India</p>
        </div>
      </div>
      <div className="intro-block intro-b1" aria-hidden="true" />
      <div className="intro-block intro-b2" aria-hidden="true" />
      <div className="intro-block intro-b3" aria-hidden="true" />
      <button type="button" className="intro-skip" onClick={finish}>Skip intro</button>
      <span className="intro-progress" aria-hidden="true" />
    </div>
  );
}
