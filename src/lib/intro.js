// The opening intro (components/Intro.jsx) says when it starts uncovering the page, so the home film can hold
// its first scene until visitors can actually see it.
const EVENT = 'faradigm:intro-out';
let out = false;

/** True once the page is visible: the intro is leaving, finished, was skipped, or never played. */
export const introOut = () => out;

export function markIntroOut() {
  if (out) return;
  out = true;
  window.dispatchEvent(new Event(EVENT));
}

/** Calls `fn` once the intro starts uncovering the page; returns the unsubscribe. */
export function onIntroOut(fn) {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}

// The home page holds its hero back after the intro: the particle field (components/next/HomeParticles.jsx) fills
// the screen alone until the first scroll, then gives way to the hero. Other pages never wait on this.
const REVEAL = 'faradigm:hero-reveal';
let revealed = false;

/** True once the home hero may show (the particle showcase has handed over, or was skipped). */
export const heroRevealed = () => revealed;

export function markHeroRevealed() {
  if (revealed) return;
  revealed = true;
  window.dispatchEvent(new Event(REVEAL));
}

/** Calls `fn` once the home hero may show; returns the unsubscribe. */
export function onHeroRevealed(fn) {
  window.addEventListener(REVEAL, fn);
  return () => window.removeEventListener(REVEAL, fn);
}
