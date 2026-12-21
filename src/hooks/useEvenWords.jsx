import { Fragment, useEffect, useRef, useState } from 'react';
import { breaksHold, fillAll, fillSpread } from '../lib/evenLines.js';

// Even text on phones too (Home Why DC, 18–19 Dec 2026; Why Faradigm, 19 Dec 2026, from the user's phone screenshots:
// "make the text alignment even properly"). From 640 px the blocks fill their lines as before (lib/evenLines.js
// fillAll). On phones the browser's own justifying opened word gaps up to 1.7 em in a column ~38 characters wide, so
// there each paragraph gets chosen line breaks, each line with a spacing of its own (fillSpread): every line edge to
// edge, the last one too, the box at 90–100 % of its width, centred. Until that answer is in (it is set after the page
// is up, as the pre-rendered HTML can't know the screen), or if a line ever wraps on its own, the plain text.

const PHONE = '(max-width: 639px)';

/** Whether the screen is phone-sized (under 640 px); false while pre-rendering and on the first paint. */
export function usePhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(PHONE);
    const on = () => setPhone(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return phone;
}

/**
 * The fill for a box of paragraphs: returns [ref for the box, fit]. fit (phones only, else null): { w, paras } from
 * fillSpread; give the box style={fit ? { width: fit.w } : undefined} and each paragraph evenProps(...).
 */
export function useEvenWords(phone) {
  const box = useRef(null);
  const [fit, setFit] = useState(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    // Whatever the other kind of fill left behind (the screen crossed 640 px)
    el.style.width = '';
    el.style.maxWidth = '';
    el.querySelectorAll('p').forEach((p) => { p.style.letterSpacing = ''; p.style.textAlignLast = ''; p.style.fontSize = ''; });
    if (!phone) { setFit(null); return fillAll(el); }
    return fillAll(el, { onFit: setFit, always: true }, fillSpread);
  }, [phone]);
  useEffect(() => { if (phone && fit && box.current && !breaksHold(box.current, '[data-fill="spread"]')) setFit(null); }, [phone, fit]);
  return [box, phone ? fit : null];
}

/**
 * A paragraph's props. From 640 px: data-fill = wide (the fill it takes there: 'tracking', 'size', or none) and its
 * text. On phones: its words (data-text) and, once fitted, its chosen lines, each in a span with its own letter and word
 * spacing, justified. optional: a short line (a closing line, a lead) that is filled only where it can be without wide
 * gaps; elsewhere it keeps its plain wrapping.
 */
export function evenProps(phone, text, f, wide, optional) {
  if (!phone) return { 'data-fill': wide, children: text };
  // 19 Dec 2026 (user's screenshots: "Because    the    best" and a closing line ending short): a short line is fitted on
  // its own at the box's width by components/PhoneEven.jsx (chosen breaks; every line edge to edge where it can be)
  if (optional) return { 'data-phone-even': '', children: text };
  return {
    'data-fill': 'spread',
    'data-optional': optional ? '' : undefined,
    'data-text': text,
    style: f ? { textAlign: 'justify', textAlignLast: 'justify' } : undefined,
    children: f ? f.lines.map((l, k) => <Fragment key={k}>{k ? <br /> : null}<span style={{ letterSpacing: l.ls, wordSpacing: l.ws }}>{l.text}</span></Fragment>) : text,
  };
}
