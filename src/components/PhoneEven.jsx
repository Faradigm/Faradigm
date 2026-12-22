import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { boxLines, phraseLines, sizeLines, spreadLines } from '../lib/evenLines.js';

// Even text on every phone page (19 Dec 2026, "apply the even text on all phone pages too"). Phones kept body text
// left-aligned (index.css: their lines are too short for the browser's own justifying, which opened holes up to ~2 em
// wide). Here each body paragraph in <main> gets chosen line breaks with a spacing of its own per line
// (lib/evenLines.js spreadLines): every line edge to edge, the last one too where that keeps the gaps small, otherwise
// justified with the last line left as it falls; a paragraph that can't come out without holes stays as it is.
// Which paragraphs: plain text only (no links or bold inside), 12 words or more, not centred, at least 220 px wide, and
// not one a block fills itself (data-fill: the Home Why DC / Why Faradigm boxes). Each line becomes a block span with its
// own letter and word spacing (the paragraph keeps its own alignment, so the desktop fills, which look at it, stay
// idle). React sets such a paragraph's text as a whole (textContent), so if it ever changes its words, the lines go
// and the paragraph is fitted again. Runs after each page change, when new content comes in, and when the width
// changes; from 640 px every paragraph gets its own text back.

const PHONE = '(max-width: 639px)';
const SKIP = '[data-fill="spread"], [data-no-even], form, footer, [contenteditable], .ceo-chibi, [inert]'; // [inert]: the fills' hidden measuring copies (the looping rows' aria-hidden copies are on screen, so they are fitted too)
// Safari (iPhones) has no requestIdleCallback
const ric = (cb) => (typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(cb, { timeout: 200 }) : setTimeout(() => cb(null), 16));
const cic = (id) => (typeof window.cancelIdleCallback === 'function' ? window.cancelIdleCallback(id) : clearTimeout(id));
const MIN_WORDS = 12;
const MIN_WIDTH = 220;

const fitted = (p) => p.firstElementChild?.hasAttribute('data-even-line');

function restore(p) {
  if (p.dataset.evenSrc != null && fitted(p)) p.textContent = p.dataset.evenSrc;
  delete p.dataset.evenSrc;
  delete p.dataset.evenW;
  if (p.dataset.phoneEven || p.hasAttribute('data-phone-phrases')) p.style.width = '';
  if (p.hasAttribute('data-phone-size') || p.hasAttribute('data-phone-fit') || p.hasAttribute('data-phone-phrases')) p.style.fontSize = '';
}

/** A data-phone-box back to its own width (and its texts to their own size and wrapping). */
function unbox(box) {
  box.style.width = '';
  box.style.marginLeft = '';
  box.style.marginRight = '';
  delete box.dataset.evenBox;
  delete box.dataset.evenBoxFail;
}

/** Puts the lines in (block spans), then checks none wrapped on its own (canvas and page may measure a hair apart). */
function draw(p, text, res, key, cs) {
  const centred = /center/.test(cs.textAlign);
  // Its own letter spacing (the spaced-out mono lines) stays under each line's own (21 Dec 2026)
  const base = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing) || 0;
  const spans = res.lines.map((l, k) => {
    const s = document.createElement('span');
    s.setAttribute('data-even-line', '');
    const last = k === res.lines.length - 1;
    // short: a line of a tagline set as the text is aligned, not stretched (phraseLines)
    const own = centred ? 'center' : 'left';
    const align = l.short ? own : last && !res.full ? (centred ? 'center' : 'auto') : 'justify';
    const ls = l.ls && base ? `calc(${base}px + ${l.ls})` : l.ls || '';
    Object.assign(s.style, { display: 'block', textAlign: l.short ? own : 'justify', textAlignLast: align, letterSpacing: ls, wordSpacing: l.ws || '' });
    // What a line still lacks goes between its words, never its letters (22 Dec 2026: the value boxes justify
    // inter-character on desktop, which spread the "Store low-cost / green energy" lines out letter by letter)
    s.style.setProperty('text-justify', 'inter-word');
    s.textContent = last ? l.text : `${l.text} `; // the spaces kept, so the paragraph's text reads (and copies) the same
    return s;
  });
  p.replaceChildren(...spans);
  p.dataset.evenSrc = text;
  p.dataset.evenW = key;
  const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.6;
  if (spans.some((s) => s.getBoundingClientRect().height > lh * 1.5)) { restore(p); p.dataset.evenFail = key; return false; }
  return true;
}

/**
 * A named group (data-phone-even="name", the footer's two addresses): short texts that share one width, narrowed (down
 * to 60 % of their column, a little cost for each px) until every line of each, the last one too, runs edge to edge, so
 * no address ends on a lone "India". If no width does it, each is fitted on its own (last line as it falls).
 */
function fitGroup(els) {
  const texts = els.map((el) => (fitted(el) ? el.dataset.evenSrc : el.textContent));
  els.forEach((el) => { el.style.width = ''; });
  const cs = getComputedStyle(els[0]);
  const W0 = Math.floor(els[0].clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
  const key = `g${W0}|${cs.fontSize}`;
  if (els.every((el) => fitted(el) && el.dataset.evenW === key)) { els.forEach((el) => { el.style.width = el.dataset.evenWidth; }); return; }
  let best = null;
  for (let W = W0; W >= W0 * 0.6; W--) {
    const res = els.map((el, i) => spreadLines(el, texts[i], W, 1.8)); // short lines: a little more stretch allowed
    if (res.some((r) => !r)) continue;
    const score = Math.max(...res.map((r) => r.worst)) + (0.3 * (W0 - W)) / (W0 * 0.4);
    if (!best || score < best.score) best = { score, W, res };
  }
  if (!best) { els.forEach((el) => { if (fitted(el)) restore(el); fit(el, true); }); return; }
  els.forEach((el, i) => {
    el.style.width = `${best.W}px`;
    el.dataset.evenWidth = `${best.W}px`;
    if (!draw(el, texts[i], best.res[i], key, getComputedStyle(el))) el.style.width = '';
  });
}

/**
 * data-phone-size (21 Dec 2026, the Home "Why Faradigm?" lead; the Contact card's line under its heading): fitted by its
 * type size (lib/evenLines.js sizeLines), so its lines, the last one too, run edge to edge at its full width, the same
 * as the paragraphs or the divider lines under it. Its value may give the size range, "lo,hi" (x its own; default
 * 0.8,1.2). Where no size in it does, a text that is also in a named group (data-phone-even) is fitted as before
 * (fitGroup: a narrower width at its own size), otherwise it stays as it is.
 */
function fitSize(p) {
  const text = fitted(p) ? p.dataset.evenSrc : p.textContent;
  if (!text?.trim()) return;
  const keep = [p.style.fontSize, p.style.width];
  p.style.fontSize = '';
  p.style.width = '';
  const cs = getComputedStyle(p);
  const fs0 = parseFloat(cs.fontSize);
  const W = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const key = `sz${Math.round(W * 10)}|${fs0}`;
  if (fitted(p) && p.dataset.evenSize === key) { [p.style.fontSize, p.style.width] = keep; return; } // as it was fitted for this width
  p.dataset.evenSize = key;
  const [lo, hi] = (p.dataset.phoneSize || '0.8,1.2').split(',').map(Number);
  const res = W >= 160 && sizeLines(p, text, W, fs0, lo, hi);
  if (res) {
    p.style.fontSize = `${(fs0 * res.k).toFixed(2)}px`;
    if (draw(p, text, res, key, getComputedStyle(p))) return;
  }
  restore(p);
  if (p.dataset.phoneEven) fitGroup([p]);
  // 22 Dec 2026 (Mobility band, "Tell us about your grid…"): a line too long for one size-fitted pair of lines is
  // fitted as a box of its own instead (narrower, at the left, every line edge to edge)
  else if (p.hasAttribute('data-phone-fit')) fitBox(p);
}

/**
 * data-phone-phrases (21 Dec 2026, the Home tagline): one sentence a line, centred; the lines nearly as long as the
 * longest run edge to edge at one width (lib/evenLines.js phraseLines).
 */
function fitPhrases(p) {
  const text = fitted(p) ? p.dataset.evenSrc : p.textContent;
  if (!text?.trim()) return;
  const box = p.parentElement;
  const bs = getComputedStyle(box);
  const W = box.clientWidth - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight);
  const keep = p.style.fontSize;
  p.style.fontSize = '';
  const fs0 = parseFloat(getComputedStyle(p).fontSize);
  const key = `ph${Math.round(W * 10)}|${fs0}`;
  if ((fitted(p) && p.dataset.evenW === key) || p.dataset.evenFail === key) { p.style.fontSize = keep; return; }
  // 22 Dec 2026 (Mobility band, "Respond in milliseconds."): a sentence longer than the column sets the line a
  // little smaller (down to 80 %) so each still gets a line of its own
  let res = null;
  for (let q = 100; q >= 80 && !res; q -= 2) {
    p.style.fontSize = q === 100 ? '' : `${((fs0 * q) / 100).toFixed(2)}px`;
    res = phraseLines(p, text, W);
  }
  if (!res) { restore(p); p.dataset.evenFail = key; return; }
  p.style.width = `${res.w}px`;
  if (!draw(p, text, res, key, getComputedStyle(p))) { p.style.width = ''; p.style.fontSize = ''; }
}

/**
 * data-phone-box (21 Dec 2026, from the user's Industries screenshots: the opening, each value box): the texts in it
 * marked data-phone-fit="lo,hi" share one width, each at a size of its own within lo–hi (x its own) and a letter
 * spacing of its own (since 22 Dec 2026), every line edge to edge, the last one too where that keeps word gaps within
 * about three spaces (lib/evenLines.js boxLines). The box narrows to that width (down to its value, default 0.8,
 * of its own) and is centred, so everything in it keeps one pair of edges; a text marked both fits by itself and stays
 * at the left. Where no width does it, all stay as they are.
 */
function fitBox(box) {
  const self = box.hasAttribute('data-phone-fit');
  const els = self ? [box] : Array.from(box.querySelectorAll('[data-phone-fit]'));
  if (!els.length) return;
  const texts = els.map((el) => (fitted(el) ? el.dataset.evenSrc : el.textContent));
  if (texts.some((t) => !t?.trim())) return;
  const keep = [box.style.width, box.style.marginLeft, box.style.marginRight, els.map((el) => el.style.fontSize)];
  box.style.width = '';
  box.style.marginLeft = '';
  box.style.marginRight = '';
  els.forEach((el) => { el.style.fontSize = ''; });
  const bs = getComputedStyle(box);
  const pad = parseFloat(bs.paddingLeft) + parseFloat(bs.paddingRight);
  const W0 = box.clientWidth - pad;
  const fs = els.map((el) => parseFloat(getComputedStyle(el).fontSize));
  const key = `bx${Math.round(W0 * 10)}|${fs.join(',')}`;
  if (box.dataset.evenBoxFail === key) return; // no width did it at this width (all as they are)
  if (box.dataset.evenBox === key && els.every(fitted)) { // as it was fitted for this width
    [box.style.width, box.style.marginLeft, box.style.marginRight] = keep;
    els.forEach((el, i) => { el.style.fontSize = keep[3][i]; });
    return;
  }
  box.dataset.evenBox = key;
  els.forEach((el) => { if (fitted(el)) restore(el); });
  const items = els.map((el, i) => {
    const [lo, hi] = (el.dataset.phoneFit || '1,1').split(',').map(Number);
    return { el, text: texts[i], fs0: fs[i], lo, hi: hi || lo, letters: /^H[1-6]$/.test(el.tagName) };
  });
  const res = W0 >= 160 && boxLines(items, W0, parseFloat(box.dataset.phoneBox) || 0.8);
  if (!res) { box.dataset.evenBoxFail = key; return; }
  box.style.width = `${res.w + pad}px`;
  if (!self && !/left/.test(box.dataset.phoneBox)) { box.style.marginLeft = 'auto'; box.style.marginRight = 'auto'; } // "0.7 left": kept at the left edge
  const ok = els.every((el, i) => {
    el.style.fontSize = `${(fs[i] * res.res[i].k).toFixed(2)}px`;
    return draw(el, texts[i], res.res[i], key, getComputedStyle(el));
  });
  if (!ok) { els.forEach(restore); unbox(box); box.dataset.evenBoxFail = key; }
}

/** Fits one paragraph if it qualifies (or refits it at a new width). */
function fit(p, alone = false) {
  if (!alone && (p.hasAttribute('data-phone-size') || p.hasAttribute('data-phone-phrases') || p.hasAttribute('data-phone-fit'))) return; // fitted on their own (above)
  // data-phone-even: a short text asked for by name (the footer addresses), wherever it is and however few its words;
  // with a name, it is fitted with its group (fitGroup)
  const named = p.hasAttribute('data-phone-even');
  if (named && p.dataset.phoneEven && !alone) return;
  if (!named && p.closest(SKIP)) return;
  const done = fitted(p);
  if (!done && !Array.from(p.childNodes).every((n) => n.nodeType === 3)) return; // links, bold, icons inside: leave
  const text = done ? p.dataset.evenSrc : p.textContent;
  if (!text || text.trim().split(/\s+/).length < (named ? 4 : MIN_WORDS)) return;
  const cs = getComputedStyle(p);
  if (!/^(left|start|justify|-webkit-left)$/.test(cs.textAlign) && !named) return; // a named centred line stays centred (its last line)
  const W = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  if (W < (named ? 160 : MIN_WIDTH)) return;
  const key = `${Math.round(W * 10)}|${cs.fontSize}`;
  if (done && p.dataset.evenW === key) return;
  if (p.dataset.evenFail === key) return;
  // A short text asked for by name: every line edge to edge if it can be with a little more stretch, else as a book
  const res = (named && spreadLines(p, text, W, 1.8)) || spreadLines(p, text, W);
  if (!res) { restore(p); return; }
  draw(p, text, res, key, cs);
}

export default function PhoneEven() {
  const { pathname } = useLocation();
  useEffect(() => {
    const mq = window.matchMedia(PHONE);
    let timer;
    let idle;
    let stopped = false;
    const all = () => Array.from(document.querySelectorAll('main p, [data-phone-even]'));
    // A few paragraphs per idle moment, so scrolling and animations never wait
    const run = () => {
      clearTimeout(timer);
      if (stopped) return;
      if (!mq.matches) {
        document.querySelectorAll('[data-even-src]').forEach(restore);
        document.querySelectorAll('[data-phone-box]').forEach(unbox);
        return;
      }
      // In this order, a few per idle moment: the boxes (they set the width the texts in them have), the taglines by
      // sentence, the leads by size, then named groups (all at once: they share a width), then every paragraph
      const groups = {};
      document.querySelectorAll('[data-phone-even]:not([data-phone-even=""]):not([data-phone-size])').forEach((el) => { (groups[el.dataset.phoneEven] ||= []).push(el); });
      const queue = [
        ...Array.from(document.querySelectorAll('[data-phone-box]'), (b) => () => fitBox(b)),
        ...Array.from(document.querySelectorAll('[data-phone-phrases]'), (p) => () => fitPhrases(p)),
        ...Array.from(document.querySelectorAll('[data-phone-size]'), (p) => () => fitSize(p)),
        ...Object.values(groups).map((g) => () => fitGroup(g)),
        ...all().map((p) => () => fit(p)),
      ];
      const step = (deadline) => {
        if (stopped) return;
        const until = performance.now() + (deadline && !deadline.didTimeout ? Math.max(2, deadline.timeRemaining() - 1) : 6);
        while (queue.length && performance.now() < until) queue.shift()();
        mo?.takeRecords(); // our own changes are not new content
        if (queue.length) idle = ric(step);
      };
      idle = ric(step);
    };
    const later = (ms) => { clearTimeout(timer); timer = setTimeout(run, ms); };
    // New content (a lazy page, data from the server, a tab switched): fit it once things settle
    const main = document.querySelector('main') || document.body;
    const mo = 'MutationObserver' in window ? new MutationObserver(() => later(250)) : null;
    mo?.observe(main, { childList: true, subtree: true, characterData: true });
    let vw = window.innerWidth;
    const onResize = () => { if (window.innerWidth !== vw) { vw = window.innerWidth; later(200); } };
    window.addEventListener('resize', onResize);
    mq.addEventListener('change', run);
    (document.fonts?.ready || Promise.resolve()).then(() => later(300));
    return () => {
      stopped = true;
      clearTimeout(timer);
      if (idle) cic(idle);
      mo?.disconnect();
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', run);
    };
  }, [pathname]);
  return null;
}
