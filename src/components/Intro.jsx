import { Fragment, useCallback, useEffect, useState } from 'react';
import { areaNames } from '../data/content.js';
import { prefersReducedMotion } from '../lib/env.js';
import { markIntroOut } from '../lib/intro.js';

const PLAY_MS = 3900; // the shutter and the logo (see .intro-* in index.css)
const OUT_MS = 800; // the dissolve that uncovers the page

// Plays every time the site is opened or refreshed (the layout mounts once per page load, so moving between
// pages inside the site never replays it). Skipped for visitors who ask their device for reduced motion.
// Never part of the pre-rendered HTML (no window at build time): it only plays once the app is running.
const shouldPlay = () => typeof window !== 'undefined' && !prefersReducedMotion;

/**
 * Opening intro, "Colour shutter": three solid blocks cut at the logo's italic angle (Navy, Cyan, Red,
 * sized to the brand's colour proportion) sweep across a white screen and uncover the official full-colour
 * logo. Flat, no glows, the artwork itself is never retyped or recoloured (Brand guidelines v1.0).
 * The page loads underneath; "Skip intro", any key, click or tap jumps straight to the exit: the logo and
 * brand line lift away and the white screen dissolves over the page, which settles gently into place.
 */
export default function Intro() {
  const [phase, setPhase] = useState(() => (shouldPlay() ? 'play' : 'done')); // play -> out -> done

  const finish = useCallback(() => setPhase((p) => (p === 'play' ? 'out' : p)), []);

  // The page is visible from the moment the intro starts leaving (or at once when it doesn't play)
  useEffect(() => {
    if (phase !== 'play') markIntroOut();
  }, [phase]);

  useEffect(() => {
    if (phase === 'play') {
      const root = document.documentElement;
      const prev = root.style.overflow;
      root.style.overflow = 'hidden'; // no scrolling the page behind the intro (any key skips it)
      root.classList.add('intro-playing'); // the page's own animations wait (and cost nothing) until the exit
      const timer = setTimeout(finish, PLAY_MS);
      const onKey = () => finish();
      window.addEventListener('keydown', onKey);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('keydown', onKey);
        root.style.overflow = prev;
        root.classList.remove('intro-playing');
      };
    }
    if (phase === 'out') {
      const root = document.documentElement;
      root.classList.add('intro-leaving'); // the page settles into place as the white screen fades away
      const timer = setTimeout(() => setPhase('done'), OUT_MS);
      return () => {
        clearTimeout(timer);
        root.classList.remove('intro-leaving');
      };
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
          {/* Two sizes in public/brand (preloaded in index.html): 720 w for phones, 1360 w for wide or dense screens */}
          <img
            src="/brand/faradigm-logo-1360.webp"
            srcSet="/brand/faradigm-logo-720.webp 720w, /brand/faradigm-logo-1360.webp 1360w"
            sizes="(max-width: 600px) 78vw, min(54vw, 680px)"
            alt="FaraDigm®"
            width="1360"
            height="276"
            fetchPriority="high"
            decoding="async"
          />
        </div>
        {/* Brand line: headline in Archivo 800 italic (each word rises out of a mask), coloured like the logo:
            navy, with the D and C of Direct Current (DC) in its red and the full stop in its cyan.
            Under it the three areas and Made in India in Plex Mono */}
        <div className="intro-copy">
          <p className="intro-head">
            <span className="sr-only">Direct Current Specialist.</span>
            {[
              <><span className="text-brand-red">D</span>irect</>,
              <><span className="text-brand-red">C</span>urrent</>,
              <>Specialist<span className="text-brand-cyan">.</span></>,
            ].map((w, i) => (
              <span key={i} className="intro-word" aria-hidden="true"><span style={{ animationDelay: `${1.75 + i * 0.14}s` }}>{w}</span></span>
            ))}
          </p>
          {/* The three areas on one line; one per line, without the dots, wherever a single line would not fit */}
          <p className="intro-sub">
            {areaNames.map((name, i) => (
              <Fragment key={name}>
                {i > 0 && <span className="intro-dot" aria-hidden="true"> · </span>}
                <span className="intro-area">{name}</span>
              </Fragment>
            ))}
          </p>
          <p className="intro-sub">Made in India</p>
        </div>
      </div>
      <div className="intro-block intro-b1" aria-hidden="true" />
      <div className="intro-block intro-b2" aria-hidden="true" />
      <div className="intro-block intro-b3" aria-hidden="true" />
      {/* The parent company, top left where the eye starts: drops in once the shutter has passed */}
      <div className="intro-parent">
        {/* "of" on a line of its own, between the words and the logo */}
        <span className="intro-parent-label">100% Subsidiary<br />of</span>
        <img src="/brand/aartech-logo.webp" alt="Aartech Solonics Ltd." width="292" height="120" decoding="async" />
      </div>
      <button type="button" className="intro-skip" onClick={finish}>Skip intro</button>
      <span className="intro-progress" aria-hidden="true" />
    </div>
  );
}
