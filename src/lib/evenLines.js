// Every line of a group of justified blocks from edge to edge, their last lines too (9 Dec 2026, on request: "the last
// line also needs to follow the left and right alignment ... if needed increase the line"). Justifying alone leaves each
// last line short, and stretching a short last line opens holes. So the blocks are nudged until their words happen to
// wrap with a (nearly) full last line, and then that line is justified as well. Whole words only, no hyphens.
//   The group's width: narrowed 2 px at a time (at most 35 %: one paragraph's last line may need a narrower column
//   while another's needs a wider one, so the small range found nothing), the same for every block, so all keep one
//   pair of edges; paragraphs may gain lines.
//   data-fill="tracking" (paragraphs): letter spacing within ±0.03 em, so the type size never changes. (Home "Why
//   Faradigm?", 9 Dec 2026: at 1536 px that settles near 630 of 880 px, every last line 94 % full or more; the user
//   chose this narrower column over rewording.)
//   data-fill="size" (a short lead line): its font size within 60–150 %; it may be a single full line.
//   data-fill="lines" (a headline, 10 Dec 2026: the Industries openings): letter spacing within ±0.03 em of its own,
//   and EVERY line must come out at least LINES_MIN full, not just the last, since a headline has few, long words and
//   a short middle line opens holes. No width gets big headlines past about 0.9, so the rest of each line is spread
//   between its letters (the element carries text-justify: inter-character), not between its few words.
// The narrowest change that works is kept; if none does, everything is left as it was. Blocks that are not justified
// (phones, where the site keeps text left-aligned) are left alone.
//
// Speed (10 Dec 2026: going back to Home froze the page for about a second, right as the hero headline spun in; on a
// slower laptop it read as lag). The search makes thousands of tries, and it used to make them one by one on the page
// itself, all in one go: each try was a fresh layout (about 0.5 ms). Now:
//   - each paragraph gets a hidden copy of the block holding one version of it per letter spacing, so a width is
//     judged with one layout for all of them (about 0.1 ms a try); the copies are boxed off (contain: strict) and out
//     of the page's flow, so the page itself is never laid out again while it searches;
//   - it runs in short slices while the browser is idle, so animations and clicks never wait for it;
//   - the page changes once, when the answer is in, and the answer is remembered for the session (by text, width and
//     type size), so coming back to the page is instant.
// The answer is the same as before: the same tries, judged the same way, the first that works in the same order.

/** How full the block's last line is (0–1 of the block's width) and how many lines it has. */
function lastLine(el) {
  const r = document.createRange();
  r.selectNodeContents(el);
  const rects = Array.from(r.getClientRects()).filter((x) => x.width > 0);
  if (!rects.length) return { fill: 1, lines: 0 };
  const tops = [];
  rects.forEach((x) => { if (!tops.some((t) => Math.abs(t - x.top) < x.height / 2)) tops.push(x.top); });
  const lastTop = Math.max(...tops);
  const last = rects.filter((x) => Math.abs(x.top - lastTop) < x.height / 2);
  return { fill: (Math.max(...last.map((x) => x.right)) - Math.min(...last.map((x) => x.left))) / el.getBoundingClientRect().width, lines: tops.length };
}

/** How full each line of the block is (0–1 of its width), top to bottom. Measure it left-aligned. */
function lineFills(el) {
  const r = document.createRange();
  r.selectNodeContents(el);
  const rects = Array.from(r.getClientRects()).filter((x) => x.width > 0);
  const tops = [];
  rects.forEach((x) => { if (!tops.some((t) => Math.abs(t - x.top) < x.height / 2)) tops.push(x.top); });
  const w = el.getBoundingClientRect().width;
  return tops.sort((a, b) => a - b).map((t) => {
    const line = rects.filter((x) => Math.abs(x.top - t) < x.height / 2);
    return (Math.max(...line.map((x) => x.right)) - Math.min(...line.map((x) => x.left))) / w;
  });
}

// Tried in order, nearest to "unchanged" first
const near = (from, step, n) => [from, ...Array.from({ length: n }, (_, i) => [from - (i + 1) * step, from + (i + 1) * step]).flat()];
const TRACK = near(0, 0.003, 10); // letter spacing, em
const SIZE = near(1, 0.01, 50).filter((k) => k >= 0.6 && k <= 1.5); // font size, x its own
const MIN = 0.9; // a paragraph's last line at least this full is justified
const LEAD_MIN = 0.985; // a lead line is sized until it is this full, so its word gaps barely stretch
const LINES_MIN = 0.86; // every line of a headline (data-fill="lines") at least this full

const fillOf = (box) => ({
  paras: Array.from(box.querySelectorAll('[data-fill="tracking"], [data-fill="lines"]')),
  leads: Array.from(box.querySelectorAll('[data-fill="size"]')),
});

function reset(el) {
  el.style.letterSpacing = '';
  el.style.fontSize = '';
  el.style.textAlignLast = '';
}

/** A hidden copy of box next to it (so it takes the same styles), out of the page's flow and boxed off. */
function copyOf(box, width) {
  const c = box.cloneNode(true);
  c.setAttribute('aria-hidden', 'true');
  c.setAttribute('inert', '');
  c.removeAttribute('id');
  c.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  Object.assign(c.style, { position: 'absolute', top: '0px', left: '0px', width, maxWidth: 'none', height: '0px', margin: '0px', visibility: 'hidden', pointerEvents: 'none', contain: 'strict', transform: 'none' });
  const { paras, leads } = fillOf(c);
  [...paras, ...leads].forEach(reset);
  box.parentNode.insertBefore(c, box.nextSibling);
  return c;
}

/** el followed by copies of itself, one per value (el takes the first), each with its value set. */
function versions(el, values, prop, css) {
  const list = [el];
  for (let i = 1; i < values.length; i++) list.push(el.cloneNode(true));
  list.slice(1).reverse().forEach((x) => el.after(x));
  list.forEach((x, i) => { x.style[prop] = css(values[i]); });
  return list;
}

/** The widest gap between two words on any line of the block, in ems of its type size, as it is laid out now. */
function widestGap(el) {
  const fs = parseFloat(getComputedStyle(el).fontSize);
  const words = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    for (const m of n.data.matchAll(/\S+/g)) {
      const r = document.createRange();
      r.setStart(n, m.index);
      r.setEnd(n, m.index + m[0].length);
      Array.from(r.getClientRects()).filter((x) => x.width > 0).forEach((x) => words.push(x));
    }
  }
  const rows = [];
  words.forEach((x) => {
    let row = rows.find((y) => Math.abs(y.top - x.top) < x.height / 2);
    if (!row) { row = { top: x.top, w: [] }; rows.push(row); }
    row.w.push(x);
  });
  let worst = 0;
  rows.forEach((row) => {
    row.w.sort((a, b) => a.left - b.left);
    for (let i = 1; i < row.w.length; i++) worst = Math.max(worst, (row.w[i].left - row.w[i - 1].right) / fs);
  });
  return worst;
}

/** The CSS value of the first version with a full last line (and at least `lines` lines), or null. */
function first(list, prop, lines, min) {
  for (const x of list) {
    const m = lastLine(x);
    if (m.lines >= lines && m.fill >= min && m.fill <= 1.001) return x.style[prop];
  }
  return null;
}

/**
 * Of the versions whose every line is at least `min` full (2 lines or more), the one whose least full line is fullest:
 * { value (its letter spacing), fill (that line's fill) }, or null.
 */
function bestAll(list, min) {
  let best = null;
  for (const x of list) {
    const f = lineFills(x);
    if (!f.length || f.some((v) => v > 1.001)) continue;
    const m = Math.min(...f);
    // One line (10 Dec 2026: "Stability stored in motion.", short box lines): only when nearly full already, so
    // stretching it to the edge barely shows
    if (f.length === 1 && m < Math.max(min, 0.93)) continue;
    if (m >= min && (!best || m > best.fill)) best = { value: x.style.letterSpacing, fill: m };
  }
  return best;
}

/**
 * The search: returns { width, paras, leads } (CSS values; '' / null: leave as it is). A generator that pauses after
 * every layout, so the work can be spread over idle moments.
 */
function* search(box, n, w0, min, linesMin, gaps, narrow, { track = 0.03, widen = 1, weigh = 0.1 / 0.35, pull = 0.1, spread = 0, maxGap = Infinity } = {}) {
  const T = TRACK.filter((v) => Math.abs(v) <= track + 1e-9);
  const copies = [];
  try {
    const sizeLeads = function* (width) {
      const out = [];
      for (let j = 0; j < n.leads; j++) {
        const c = copyOf(box, width);
        copies.push(c);
        const l = fillOf(c).leads[j];
        const base = parseFloat(getComputedStyle(l).fontSize);
        out.push(first(versions(l, SIZE, 'fontSize', (k) => `${(base * k).toFixed(2)}px`), 'fontSize', 1, LEAD_MIN));
        c.remove();
        yield;
      }
      return out;
    };
    // Lines only (no paragraph to set the width, e.g. the About promise panel): each fills the box as it is
    if (!n.paras) return { width: '', paras: [], leads: yield* sizeLeads(`${w0}px`) };
    // One copy per paragraph, holding a version of it for every letter spacing
    const tries = [];
    for (let i = 0; i < n.paras; i++) {
      const c = copyOf(box, `${w0}px`);
      copies.push(c);
      const el = fillOf(c).paras[i];
      const all = el.dataset.fill === 'lines';
      // A headline keeps its own letter spacing (e.g. -0.02em) as the base; its versions are measured left-aligned
      const cs = getComputedStyle(el);
      const base = all ? (parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize)) || 0 : 0;
      const list = versions(el, T, 'letterSpacing', (v) => `${(base + v).toFixed(4)}em`);
      if (all) list.forEach((x) => { x.style.textAlign = 'left'; });
      tries.push({ c, list, all });
    }
    yield;
    // Every paragraph must work at the same width, and each one's answer at a width doesn't depend on the others, so
    // the one that failed last is tried first: a width that won't work is dropped sooner, and the answer is the same
    const order = tries.map((_, i) => i);
    // With a headline in the group (data-fill="lines") every width is tried and the best kept: the one whose least full
    // headline line is fullest, less a little for each step narrower (0.1 at the full 35 %), so it doesn't shrink the
    // column for a hair's gain. Otherwise the first width that works, as before.
    const scored = tries.some((x) => x.all);
    // One pass over the widths with headline lines at least `lm` full. Returns { first } (no headline: the first width
    // that works) or { best } (or null)
    const pass = function* (lm) {
      let best = null;
      for (let w = Math.floor(w0 * widen); w >= w0 * narrow; w -= 2) {
        const got = [];
        let ok = true;
        let score = 1;
        for (const i of order) {
          tries[i].c.style.width = `${w}px`;
          if (tries[i].all) {
            const b = bestAll(tries[i].list, lm);
            got[i] = b ? b.value : null;
            if (b) score = Math.min(score, b.fill);
          } else {
            got[i] = first(tries[i].list, 'letterSpacing', 2, min);
            // gaps (12 Dec 2026): a paragraph may also come out as one line, if it is nearly full already
            if (got[i] === null && gaps) got[i] = first(tries[i].list, 'letterSpacing', 1, 0.97);
          }
          yield;
          if (got[i] === null) { ok = false; order.unshift(...order.splice(order.indexOf(i), 1)); break; }
        }
        // gaps (12 Dec 2026, Defence Home): of the widths that work, the one whose widest word gap, once every line is
        // justified, is narrowest, less a little for each step narrower (0.1 em at the full 35 %; `weigh` em for the
        // whole width, either way, when it may also widen). The first width that works can leave a line with gaps
        // nearly three spaces wide where a few px narrower has none
        if (ok && !scored && gaps) {
          let g = 0;
          for (const i of order) {
            const x = tries[i].list.find((v) => v.style.letterSpacing === got[i]);
            x.style.textAlign = 'justify';
            x.style.textAlignLast = 'justify';
            g = Math.max(g, widestGap(x));
            x.style.textAlign = '';
            x.style.textAlignLast = '';
            yield;
          }
          // maxGap: a width whose widest word gap is wider than this (em) is never taken
          if (g > maxGap) continue;
          // spread: the paragraphs' letter spacing costs too (em of word gap per em of spacing)
          const ls = spread ? Math.max(0, ...order.filter((i) => !tries[i].all).map((i) => Math.abs(parseFloat(got[i]) || 0))) : 0;
          const sc = -g - (widen > 1 ? weigh * (Math.abs(w0 - w) / w0) : pull * ((w0 - w) / (w0 * (1 - narrow)))) - spread * ls;
          if (!best || sc > best.s) best = { s: sc, w, got: [...got] };
          continue;
        }
        if (ok && !scored) return { first: { w, got } };
        if (ok) {
          const sc = score - 0.1 * ((w0 - w) / (w0 * 0.35));
          if (!best || sc > best.s) best = { s: sc, w, got };
        }
      }
      return { best };
    };
    let r = yield* pass(linesMin);
    // 10 Dec 2026: a headline whose lines can't all reach linesMin at any width (the Data Centers and Mobility
    // openings, C&I on tablets) still comes out even: the width where its least full line is fullest, so long as every
    // line is at least 75 % full. Below that (a two-line headline with a short second line, "Stability stored / in
    // motion.") the letters would fly apart, so it is left as it was.
    if (scored && !r.best) r = yield* pass(0.75);
    const found = r.first || r.best;
    if (found) {
      copies.forEach((c) => c.remove());
      return { width: `${found.w}px`, wide: found.w > w0, paras: found.got, leads: yield* sizeLeads(`${found.w}px`) };
    }
    return { width: '', paras: [], leads: [] };
  } finally {
    copies.forEach((c) => c.remove());
  }
}

function apply(box, res) {
  const { paras, leads } = fillOf(box);
  box.style.width = res.width;
  // wider than the box's own cap (widen): the cap gives way
  box.style.maxWidth = res.wide ? 'none' : '';
  paras.forEach((p, i) => { reset(p); if (res.paras[i]) { p.style.letterSpacing = res.paras[i]; p.style.textAlignLast = 'justify'; } });
  leads.forEach((l, i) => { reset(l); if (res.leads[i]) { l.style.fontSize = res.leads[i]; l.style.textAlignLast = 'justify'; } });
}

// Answers by text, width and type sizes: for this visit (memo), and kept in the browser (localStorage, 10 Dec 2026)
// so a returning visitor gets them at once, with no plain-then-even jump. A kept answer is checked before it is
// trusted (fonts or styles may have changed since), and the store keeps the newest 150.
const memo = new Map();
const STORE = 'faradigm:even-lines:v3'; // v2 (10 Dec 2026): headlines' best-width answers; v3 (12 Dec 2026): drops answers kept while the Defence fills changed
let kept = null;
const store = () => {
  if (!kept) { try { kept = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch { kept = {}; } }
  return kept;
};
function remember(key, res) {
  memo.set(key, res);
  // 12 Dec 2026: "nothing fits" is kept for this visit only, so a block is never left uneven for good by an answer from
  // an older version of the page
  if (res.none || (!res.width && !(res.paras || []).some(Boolean) && !(res.leads || []).some(Boolean) && !(res.ws || []).some(Boolean))) return;
  const all = store();
  delete all[key];
  all[key] = res;
  const keys = Object.keys(all);
  keys.slice(0, Math.max(0, keys.length - 150)).forEach((k) => { delete all[k]; });
  try { localStorage.setItem(STORE, JSON.stringify(all)); } catch { /* storage full or blocked */ }
}
/** Applies a kept answer if it still holds: each paragraph's last line (measured before it is justified) full enough. */
function applyKept(box, res, min, linesMin) {
  apply(box, res);
  const ok = fillOf(box).paras.every((p, i) => {
    if (!res.paras[i]) return true;
    const all = p.dataset.fill === 'lines';
    p.style.textAlignLast = '';
    if (all) p.style.textAlign = 'left';
    const fills = all ? lineFills(p) : [lastLine(p).fill];
    p.style.textAlign = '';
    p.style.textAlignLast = 'justify';
    // A headline's kept answer may be a best effort below linesMin (the search's second pass): it only has to still fit
    const at = all ? 0.75 : min;
    return fills.every((f) => f >= at - 0.005 && f <= 1.001);
  });
  if (!ok) apply(box, { width: '', paras: [], leads: [] });
  return ok;
}
const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };

// ── No plain-then-even jump on a page change (29 Dec 2026, "when I go from C&I to EV the text is out of order and in
// seconds it becomes correct") ──
// Moving to another page drew its text plain, and the fitted lines came in 0.3–1.5 s later, in view. Now a block that is
// on screen when its page opens is filled before the page is first drawn if its answer is known; else it is kept unseen
// (data-even-wait, index.css), its room held, until its search is done, WAIT_MS at most. (For part of that day the
// search also began before the first draw, up to 110 ms: the first measurement lays out the whole new page, which held
// a tap on a menu link still for up to 300 ms on a slow laptop.) Only on a page change inside the site: the first page comes ready-drawn from the server, so hiding its text
// would make it blink (there the intro covers the fitting).
const WAIT_MS = 1400; // 700 until 29 Dec 2026: on a slow laptop it ran out just before the answer, and the text moved in view
const WAIT_SLICE = 16;
let moved = 0; // when the page last changed (0: still the first page)
/** Told by components/PhoneEven.jsx on every page change after the first. */
export function pageMoved() { moved = performance.now(); }
/** Whether the page has just changed (or, with ever, has changed at all since the visit began). */
export const justMoved = (ever = false) => moved > 0 && (ever || performance.now() - moved < 4000);
const waiting = new Map(); // block → its searches still running
let filling = null; // the block fillAll is filling now
const timers = new WeakMap(); // block → its WAIT_MS timer (one each: from product to product the block is the same
// element, and the last product's timer showed the next one's text before it was filled)
/** Keeps a block unseen until show(), or WAIT_MS at most. */
export function hide(el) {
  clearTimeout(timers.get(el));
  timers.set(el, setTimeout(() => show(el), WAIT_MS));
  el.setAttribute('data-even-wait', '');
}
export function show(el) {
  clearTimeout(timers.get(el));
  el.removeAttribute('data-even-wait');
}
/** On or near the first screen: where the reader is now, or the top of the page just opened (it is about to scroll there). */
export function inSight(el) {
  const r = el.getBoundingClientRect();
  if (r.bottom > -40 && r.top < window.innerHeight * 1.2) return true;
  const top = document.getElementById('main')?.getBoundingClientRect().top ?? 0;
  return r.top - top < window.innerHeight * 1.3;
}

/**
 * Runs `gen` in slices while the browser is idle, then done(result). Returns a cancel function.
 * 10 Dec 2026: on a busy page (the hero film, the walking CEO) a slower laptop is rarely idle, and with a slice forced
 * only once a second the search took up to 6 s, so visitors saw the plain text first. A slice is now forced after
 * 120 ms without an idle moment, or 32 ms while the text is on screen (urgent()), so what the visitor is looking at
 * comes out even first; 8 ms long: under half a frame, so animations still don't stutter.
 */
export function slices(gen, done0, urgent = () => false) {
  let stopped = false;
  let id;
  // The block this search is for (fillAll below): it is shown again once its last search is done
  const owner = filling;
  if (owner) waiting.set(owner, (waiting.get(owner) || 0) + 1);
  const over = () => {
    if (!owner) return;
    waiting.set(owner, waiting.get(owner) - 1);
    if (!waiting.get(owner)) show(owner);
  };
  const done = (res) => { const was = filling; filling = owner; try { done0(res); } finally { filling = was; over(); } };
  const idle = typeof window.requestIdleCallback === 'function';
  // 29 Dec 2026: while its block is kept unseen on a page just opened, the search hurries (WAIT_SLICE at a time, hardly a
  // pause between): at 8 ms every 32 ms a product's description needed more than WAIT_MS, so it showed plain, then moved
  const unseen = () => Boolean(owner?.hasAttribute('data-even-wait'));
  const next = () => { id = idle ? window.requestIdleCallback(run, { timeout: unseen() ? 4 : urgent() ? 32 : 120 }) : setTimeout(run, 16); };
  function run(deadline) {
    if (stopped) return;
    // The idle moment's own length (up to 50 ms when nothing else is going on); 8 ms when it had to be forced
    const least = unseen() ? WAIT_SLICE : 0;
    const until = performance.now() + Math.max(least, deadline && !deadline.didTimeout ? Math.max(1, deadline.timeRemaining() - 1) : 8);
    let r;
    do r = gen.next(); while (!r.done && performance.now() < until);
    if (r.done) { gone = true; done(r.value); } else next();
  }
  let gone = false;
  next();
  return () => {
    if (!stopped && !gone) over();
    stopped = true;
    if (idle) window.cancelIdleCallback(id); else clearTimeout(id);
    gen.return(); // removes the hidden copies
  };
}

/**
 * Fills box's lines: at once if the answer is known, otherwise once the search is done. Returns a cancel function.
 * min: how full a paragraph's last line must be to count (MIN). The footer addresses (10 Dec 2026) use a little less:
 * they are short, with long words, and no width gets both to 90 % within the letter-spacing range.
 * gaps: of the widths that work, take the one with the narrowest word gaps rather than the first (see search).
 * narrow: how far the box may narrow, a fraction of its width (0.65: by up to 35 %).
 */
/**
 * zoom (12 Dec 2026, Defence "Who we solve it for": "too much white space"): the box keeps its full width and its text
 * is set larger instead, by the width it would have narrowed to (text at k x the size in the full width wraps as text at
 * its own size in 1/k of it), so no room is left beside it.
 */
function zoomed(box, res, zoom, w0) {
  if (!zoom || !res.width) return;
  const k = w0 / parseFloat(res.width);
  box.style.width = '';
  fillOf(box).paras.forEach((p) => { p.style.fontSize = `${(parseFloat(getComputedStyle(p).fontSize) * k).toFixed(2)}px`; });
}

/**
 * pull (12 Dec 2026, Defence small cards: "uneven indent", the text centred in a box narrowed for it): with gaps, what
 * narrowing the box all the way (by 1 - narrow) costs, in em of word gap (default 0.1). Higher keeps the box near its
 * own width, so the text ends close to the card's right edge. spread: with gaps, what letter spacing costs, em of word
 * gap per em of spacing (default 0): without it a one-line text took the widest width it could fill, its letters
 * spread by 0.03 em, airier than the cards beside it.
 * track (12 Dec 2026, Defence solution openings): letter spacing only within ±track em (default 0.03).
 * widen: the box may also grow, up to widen x its width (its max-width gives way); its parent must make room (the
 * openings' column is sized to its content). weigh: with widen, how much a width away from the box's own costs, em of
 * word gap for the whole width.
 */
export function fillGroup(box, { min = MIN, linesMin = LINES_MIN, gaps = false, narrow = 0.65, zoom = false, track = 0.03, widen = 1, weigh = 0.1 / 0.35, pull = 0.1, spread = 0, maxGap = Infinity } = {}) {
  const { paras, leads } = fillOf(box);
  const lead = paras[0] || leads[0];
  if (!lead) return () => {};
  if (getComputedStyle(lead).textAlign !== 'justify') {
    apply(box, { width: '', paras: [], leads: [] });
    return () => {};
  }
  // The box's own width and type sizes (without what an earlier run set)
  // 12 Dec 2026: its letter spacing too, so a box whose parent is as wide as its text (Defence "Proven") measures the
  // same width every time; with the spacing left in, each run measured a narrower one and the page never settled
  const all = [...paras, ...leads];
  const keep = [box.style.width, box.style.maxWidth, all.map((el) => [el.style.fontSize, el.style.letterSpacing])];
  box.style.width = '';
  box.style.maxWidth = '';
  all.forEach((el) => { el.style.fontSize = ''; el.style.letterSpacing = ''; });
  const w0 = box.getBoundingClientRect().width;
  const sizes = all.map((el) => getComputedStyle(el).fontSize).join(',');
  box.style.width = keep[0];
  box.style.maxWidth = keep[1];
  all.forEach((el, i) => { [el.style.fontSize, el.style.letterSpacing] = keep[2][i]; });
  const key = `${hash(box.textContent)}|${w0}|${sizes}|${min}|${linesMin}${gaps ? '|g' : ''}${narrow !== 0.65 ? `|n${narrow}` : ''}${zoom ? '|z' : ''}${track !== 0.03 ? `|t${track}` : ''}${widen !== 1 ? `|w${widen},${weigh}` : ''}${pull !== 0.1 ? `|p${pull}` : ''}${spread ? `|s${spread}` : ''}${maxGap !== Infinity ? `|m${maxGap}` : ''}`;
  if (memo.has(key)) {
    apply(box, memo.get(key));
    zoomed(box, memo.get(key), zoom, w0);
    return () => {};
  }
  const saved = store()[key];
  if (saved && applyKept(box, saved, min, linesMin)) {
    memo.set(key, saved);
    return () => {};
  }
  const onScreen = () => { const r = box.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };
  return slices(search(box, { paras: paras.length, leads: leads.length }, w0, min, linesMin, gaps, narrow, { track, widen, weigh, pull, spread, maxGap }), (res) => {
    remember(key, res);
    apply(box, res);
    zoomed(box, res, zoom, w0);
  }, onScreen);
}

// ── A card that takes the width its words fill (12 Dec 2026, Defence "Who we solve it for") ──
// Asked for: every line even, the last ones too, at the page's own type size and letter spacing (larger type was
// turned down: "the font looks different"), and no empty strip beside the text ("a lot of white space"). Inside a card
// of a fixed width that can't be had: at 636 px "A family of devices…" runs 2.2 lines. So the card itself takes the
// width its words fill, and its neighbour in the row (a list of short bullets, with room to spare) takes the rest.
// Every width from 60 to 130 % of an even split is tried: the paragraph and the note under it each with letter spacing
// within ±0.012 em, and the note's side padding within 12–28 px (so its text gets a width of its own inside the shared
// right edge). Kept: the width whose widest word gap is narrowest, less a little for each step away from the even
// split. One column (tablets), or no width that works: as before (fillGroup, the block narrowing in its card).
// The box: [data-even="card"], directly in the card, the card directly in the two-column grid; in the box an optional
// paragraph ([data-fill]) and an optional bordered note ([data-note], its paragraph [data-fill]).
const CARD_TRACK = near(0, 0.003, 4); // letter spacing, em
const CARD_PAD = [12, 28]; // the note's side padding, px
const CARD_RANGE = [0.6, 1.3]; // the card's text width, x an even split's

/** A hidden, boxed-off holder next to `beside`, holding a copy of el per letter spacing. */
function holder(el, beside) {
  const c = document.createElement('div');
  c.setAttribute('aria-hidden', 'true');
  c.setAttribute('inert', '');
  Object.assign(c.style, { position: 'absolute', top: '0px', left: '0px', height: '0px', margin: '0px', visibility: 'hidden', pointerEvents: 'none', contain: 'strict' });
  const p = el.cloneNode(true);
  p.removeAttribute('id');
  reset(p);
  c.appendChild(p);
  beside.parentNode.insertBefore(c, beside.nextSibling);
  return { c, list: versions(p, CARD_TRACK, 'letterSpacing', (v) => `${v.toFixed(4)}em`) };
}

/** For every width lo–hi (px): the letter spacing that fills el's last line (min, 2 lines or more) with the narrowest
 * widest word gap (at most maxGap em), as a Map width → { ls, gap }. A generator that pauses after every width. */
function* widthTable(el, beside, lo, hi, min = MIN, maxGap = Infinity) {
  const { c, list } = holder(el, beside);
  const out = new Map();
  try {
    for (let w = lo; w <= hi; w++) {
      c.style.width = `${w}px`;
      let best = null;
      for (const x of list) {
        const m = lastLine(x);
        if (m.lines < 2 || m.fill < min || m.fill > 1.001) continue;
        x.style.textAlignLast = 'justify';
        const g = widestGap(x);
        x.style.textAlignLast = '';
        if (g > maxGap) continue;
        if (!best || g < best.gap - 0.005) best = { ls: x.style.letterSpacing, gap: g };
      }
      if (best) out.set(w, best);
      yield;
    }
    return out;
  } finally {
    c.remove();
  }
}

/** The search: { w (text width, px), ls, pad (the note's side padding), nls } or null. nb: the note's borders, px. */
function* cardSearch(para, noteP, beside, H, nb, pad0) {
  const lo = Math.ceil(H * CARD_RANGE[0]);
  const hi = Math.floor(H * CARD_RANGE[1]);
  const tp = para ? yield* widthTable(para, beside, lo, hi) : null;
  const tn = noteP ? yield* widthTable(noteP, beside, lo - nb - 2 * CARD_PAD[1], hi - nb - 2 * CARD_PAD[0]) : null;
  let best = null;
  for (let w = lo; w <= hi; w++) {
    const a = tp ? tp.get(w) : { ls: '', gap: 0 };
    if (!a) continue;
    let n = null;
    if (tn) {
      for (let x = w - nb - 2 * CARD_PAD[1]; x <= w - nb - 2 * CARD_PAD[0]; x++) {
        const t = tn.get(x);
        if (!t) continue;
        const pad = (w - nb - x) / 2;
        if (!n || t.gap < n.gap - 0.005 || (t.gap < n.gap + 0.005 && Math.abs(pad - pad0) < Math.abs(n.pad - pad0))) n = { ...t, pad };
      }
      if (!n) continue;
    }
    const s = Math.max(a.gap, n ? n.gap : 0) + 0.5 * Math.abs(w / H - 1);
    if (!best || s < best.s) best = { s, w, ls: a.ls, pad: n ? n.pad : null, nls: n ? n.ls : '' };
  }
  return best;
}

/** Fills a card's lines by giving the card the width they need (see above). opts: fillGroup's, for the fallback. */
export function fillCard(box, opts = {}) {
  const card = box.parentElement;
  const grid = card.parentElement;
  const para = box.querySelector(':scope > [data-fill]');
  const note = box.querySelector(':scope > [data-note]');
  const noteP = note ? note.querySelector('[data-fill]') : null;
  const lead = para || noteP;
  if (!lead) return () => {};
  const undo = () => {
    grid.style.gridTemplateColumns = '';
    if (note) { note.style.paddingLeft = ''; note.style.paddingRight = ''; }
    [para, noteP].forEach((p) => p && reset(p));
    box.style.width = '';
  };
  let stop = () => {};
  const fallback = () => { undo(); stop = fillGroup(box, opts); };
  if (getComputedStyle(lead).textAlign !== 'justify') { undo(); return () => {}; }
  // Two columns as laid out without our width (one on tablets)
  const inline = grid.style.gridTemplateColumns;
  grid.style.gridTemplateColumns = '';
  const gs = getComputedStyle(grid);
  const cols = gs.gridTemplateColumns.split(' ').length;
  // opts.around 'own' (18 Dec 2026, the product page's photo and facts): widths are tried, and weighed, around the
  // card's width as the page's CSS lays it out (there 0.85 of 2 parts), rather than around an even split
  const ownW = card.getBoundingClientRect().width;
  grid.style.gridTemplateColumns = inline;
  if (cols !== 2) { fallback(); return () => stop(); }
  const cs = getComputedStyle(card);
  const extra = ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((s, k) => s + (parseFloat(cs[k]) || 0), 0);
  const H = opts.around === 'own' ? ownW - extra : (grid.clientWidth - parseFloat(gs.paddingLeft) - parseFloat(gs.paddingRight) - (parseFloat(gs.columnGap) || 0)) / 2 - extra;
  let nb = 0;
  let pad0 = 0;
  if (note) {
    const keep = [note.style.paddingLeft, note.style.paddingRight];
    note.style.paddingLeft = '';
    note.style.paddingRight = '';
    const ns = getComputedStyle(note);
    nb = parseFloat(ns.borderLeftWidth) + parseFloat(ns.borderRightWidth);
    pad0 = parseFloat(ns.paddingLeft);
    [note.style.paddingLeft, note.style.paddingRight] = keep;
  }
  const show = (res) => {
    box.style.width = '';
    grid.style.gridTemplateColumns = grid.firstElementChild === card ? `${res.w + extra}px minmax(0, 1fr)` : `minmax(0, 1fr) ${res.w + extra}px`;
    if (para) { reset(para); para.style.letterSpacing = res.ls; para.style.textAlignLast = 'justify'; }
    if (note) {
      note.style.paddingLeft = `${res.pad}px`;
      note.style.paddingRight = `${res.pad}px`;
      reset(noteP);
      noteP.style.letterSpacing = res.nls;
      noteP.style.textAlignLast = 'justify';
    }
  };
  // Still holds: each last line (measured before it is justified) full enough
  const holds = () => [para, noteP].every((p) => {
    if (!p) return true;
    p.style.textAlignLast = '';
    const m = lastLine(p);
    p.style.textAlignLast = 'justify';
    return m.lines >= 2 && m.fill >= MIN - 0.005 && m.fill <= 1.001;
  });
  const sizes = [para, noteP].map((p) => (p ? getComputedStyle(p).fontSize : '-')).join(',');
  const key = `card|${hash(box.textContent)}|${H.toFixed(1)}|${extra.toFixed(1)}|${sizes}`;
  const known = memo.has(key) ? memo.get(key) : store()[key];
  if (known) {
    if (known.none) { fallback(); return () => stop(); }
    show(known);
    if (holds()) { memo.set(key, known); return () => {}; }
    undo();
  }
  const onScreen = () => { const r = box.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };
  stop = slices(cardSearch(para, noteP, box, H, nb, pad0), (res) => {
    remember(key, res || { none: true });
    if (res) show(res); else fallback();
  }, onScreen);
  return () => stop();
}

// ── A row of cards whose widths follow their words (14 Dec 2026, Defence Offerings: "make the defence offerings cards
// text even") ──
// Four cards side by side, each with a short paragraph. At one width for all four no width ends every text evenly: at
// about the even share the Jump Start Device text ends evenly in 3 lines, the KranKing text only at about 1.2 x it (2
// lines), the backup unit's at about 0.78 x (3 lines). Narrowing each text inside its card instead left empty strips
// beside it (12 Dec). So, as fillCard does for two cards, every card takes the width its words fill and the line's
// width is shared out between them: each text at the page's own type size, letter spacing within ±0.012 em, its last
// line at least ROW_MIN full, no word gap over ROW_GAP em, and the card's other lines (title, label, link) never
// wrapping. Kept: the widths whose widest word gap is narrowest, plus a little for each card away from the even share.
// The row: [data-even-row], a wrapping flex row whose children are the cards (equal shares by its own CSS, which this
// overrides with each card's flex-basis), each with one [data-even] box holding one paragraph [data-fill]. Each line
// of cards (two on tablets) gets its own widths. A line with no such widths, or one card to a line: each box as
// before (fillGroup with opts).
const ROW_RANGE = [0.6, 1.6]; // a card's text width, x the even share's
const ROW_MIN = 0.88; // how full a last line must be (MIN is 0.9; at 0.9 no width ends the Jump Start text evenly)
const ROW_GAP = 0.75; // the widest word gap a width may open, em

/** The width el takes on one line (its max-content width), measured on a hidden copy. */
function oneLine(el) {
  const c = el.cloneNode(true);
  c.removeAttribute('id');
  Object.assign(c.style, { position: 'absolute', top: '0px', left: '0px', width: 'max-content', maxWidth: 'none', whiteSpace: 'nowrap', visibility: 'hidden', pointerEvents: 'none' });
  el.parentNode.appendChild(c);
  const w = c.getBoundingClientRect().width;
  c.remove();
  return w;
}

/**
 * The widths for one line of cards: tabs[i] the [width, gap] pairs card i may take (ascending), H the even share, S the
 * most the widths may add up to (they add up to its whole px). { ws, s } or null. Pauses after each first width.
 */
function* rowSolve(tabs, H, S) {
  const n = tabs.length;
  const last = new Map(tabs[n - 1]);
  let best = null;
  const score = (g, dev) => g + (0.5 * dev) / n;
  const rest = (k, sum, g, dev, ws) => {
    if (k === n - 1) {
      const w = Math.floor(S - sum);
      const t = last.get(w);
      if (t === undefined) return;
      const s = score(Math.max(g, t), dev + Math.abs(w / H - 1));
      if (!best || s < best.s) best = { s, ws: [...ws, w] };
      return;
    }
    for (const [w, t] of tabs[k]) {
      if (sum + w > S) break;
      const G = Math.max(g, t);
      const D = dev + Math.abs(w / H - 1);
      if (best && score(G, D) >= best.s) continue;
      ws.push(w);
      rest(k + 1, sum + w, G, D, ws);
      ws.pop();
    }
  };
  if (n === 1) { rest(0, 0, 0, 0, []); return best; }
  for (const [w, t] of tabs[0]) {
    if (w > S) break;
    rest(1, w, t, Math.abs(w / H - 1), [w]);
    yield;
  }
  return best;
}

/**
 * The search for every line: per card { ws, ls, grow } (w 0: no widths found for its line, fall back). The widths add up
 * to a whole px under the line's width; the rest (under 1.1 px) goes to one card (grow) whose text wraps the same up to
 * 2 px wider (14 Dec 2026: shared out between all of them, 1 px more moved a word on tablets and left a short last line).
 */
function* rowSearch(items, lines, H, row) {
  const ws = items.map(() => 0);
  const ls = items.map(() => '');
  const grow = items.map(() => false);
  for (const line of lines) {
    if (line.length < 2) continue;
    const tabs = [];
    for (const i of line) {
      const x = items[i];
      const lo = Math.max(Math.ceil(H * ROW_RANGE[0]), Math.ceil(x.minW));
      const t = yield* widthTable(x.para, x.box, lo, Math.floor(H * ROW_RANGE[1]), ROW_MIN, ROW_GAP);
      tabs.push(t);
    }
    const S = row.width - row.gap * (line.length - 1) - line.reduce((s, i) => s + items[i].extra, 0) - 0.05;
    const best = yield* rowSolve(tabs.map((t) => Array.from(t, ([w, v]) => [w, v.gap]).sort((a, b) => a[0] - b[0])), H, S);
    if (!best) continue;
    line.forEach((i, j) => { ws[i] = best.ws[j]; ls[i] = tabs[j].get(best.ws[j]).ls; });
    const j = line.findIndex((i, k) => [1, 2].every((d) => tabs[k].get(ws[i] + d)?.ls === ls[i]));
    if (j >= 0) grow[line[j]] = true;
  }
  return { ws, ls, grow };
}

/** Fills a row of cards' lines by giving each card the width its text needs (see above). opts: fillGroup's. */
export function fillRow(row, opts = {}) {
  const items = Array.from(row.children).map((card) => {
    const box = card.querySelector('[data-even]');
    return { card, box, para: box && box.querySelector('[data-fill]') };
  }).filter((x) => x.para);
  if (!items.length) return () => {};
  let fallbacks = [];
  let cancel = () => {};
  const stop = () => { cancel(); fallbacks.forEach((f) => f()); fallbacks = []; };
  const plain = ({ card, box, para }) => { card.style.flexBasis = ''; card.style.flexGrow = ''; box.style.width = ''; box.style.maxWidth = ''; reset(para); };
  const show = (res) => {
    stop();
    items.forEach((x, i) => {
      plain(x);
      if (res.ws[i]) {
        x.card.style.flexBasis = `${(res.ws[i] + x.extra).toFixed(3)}px`;
        x.card.style.flexGrow = res.grow[i] ? '1' : '0';
        x.para.style.letterSpacing = res.ls[i];
        x.para.style.textAlignLast = 'justify';
      }
    });
    items.forEach((x, i) => { if (!res.ws[i]) fallbacks.push(fillGroup(x.box, opts)); });
  };
  // Phones keep text left-aligned: nothing to do
  if (getComputedStyle(items[0].para).textAlign !== 'justify') { items.forEach(plain); return () => {}; }
  // The row as its own CSS lays it out (equal shares). Our widths stay off until an answer is in: kept from a narrower
  // or wider row, they could add up to more than it and push a card onto a line of its own
  stop();
  items.forEach(plain);
  const rs = getComputedStyle(row);
  const geo = { width: row.getBoundingClientRect().width - ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((s, k) => s + (parseFloat(rs[k]) || 0), 0), gap: parseFloat(rs.columnGap) || 0 };
  const lines = [];
  items.forEach((x, i) => {
    // offsetTop: the cards' entrance (a slide up) doesn't move it
    const line = lines.find((l) => Math.abs(items[l[0]].card.offsetTop - x.card.offsetTop) < 2);
    if (line) line.push(i); else lines.push([i]);
    x.extra = x.card.getBoundingClientRect().width - x.para.getBoundingClientRect().width;
    x.minW = Math.max(0, ...Array.from(x.card.querySelectorAll('h1, h2, h3, h4, p, a')).filter((e) => !x.box.contains(e) && !e.closest('[aria-hidden="true"]')).map(oneLine)) + 1;
  });
  const H = items[0].para.getBoundingClientRect().width;
  const sizes = items.map((x) => getComputedStyle(x.para).fontSize).join(',');
  const key = `row|${hash(row.textContent)}|${geo.width.toFixed(1)}|${geo.gap.toFixed(1)}|${lines.map((l) => l.length).join('.')}|${items.map((x) => `${x.extra.toFixed(1)}/${Math.ceil(x.minW)}`).join(',')}|${sizes}`;
  // Still holds: each filled card's last line (measured before it is justified) full enough
  const holds = (res) => items.every((x, i) => {
    if (!res.ws[i]) return true;
    x.para.style.textAlignLast = '';
    const m = lastLine(x.para);
    x.para.style.textAlignLast = 'justify';
    return m.lines >= 2 && m.fill >= ROW_MIN - 0.005 && m.fill <= 1.001;
  });
  const known = memo.has(key) ? memo.get(key) : store()[key];
  if (known && known.ws && known.grow) {
    show(known);
    if (holds(known)) { memo.set(key, known); return stop; }
  }
  const onScreen = () => { const r = row.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };
  cancel = slices(rowSearch(items, lines, H, geo), (res) => {
    cancel = () => {};
    remember(key, res);
    show(res);
  }, onScreen);
  return stop;
}

// ── A list whose items take the widths their words fill, a few to a line (18 Dec 2026, the product pages: "make the
// alignment even properly") ──
// The product pages' advantage cards and feature points are short (40–170 characters), so in two equal columns most
// ended with a short last line (8–45 % full at 1536 px). As fillRow does for the Defence Offerings, every item takes
// the width its words fill and a line's items share out its whole width; here how many go on each line (1 to `most`,
// in order) is chosen too: the two columns that suit a 114- and a 164-character text (most products) can't end five
// 80-character texts evenly, three to a line can. A text may also come out as a single line, if that line is (nearly)
// full. Each text at the page's own type size, letter spacing within ±0.012 em, its last line at least FLOW_MIN full,
// no word gap over FLOW_GAP em, other lines in the item (a title) that fit on one line as laid out still on one line.
// Kept: the lines whose widest word gap is narrowest, plus a little for each item away from an even share and for a
// line holding a different number than the page's columns. No answer (or phones, which keep text left-aligned): as the
// CSS lays them out.
// The row: [data-even-flow="<most>"], a wrapping flex row whose children are the items (equal shares by its own CSS),
// each with one [data-even] box holding one paragraph [data-fill]. At most one more to a line than the CSS shows.
const FLOW_MIN = 0.88; // how full a last line must be (as ROW_MIN)
const FLOW_GAP = 0.75; // the widest word gap a width may open, em (as ROW_GAP)
const FLOW_OFF = 0.04; // em of score for a line holding a different number than the page's columns
const FLOW_LO = 0.4; // an item's narrowest text width, x the page's own share

/**
 * As widthTable, but only at the widths where el could end in n full lines (bands around its one-line width / n), and
 * one line too when one (nearly) fills the width. Map width → { ls, gap, lines }.
 */
function* bandTable(el, beside, lo, hi, min = FLOW_MIN, maxGap = FLOW_GAP) {
  const { c, list } = holder(el, beside);
  const out = new Map();
  try {
    // Its one-line width at each letter spacing
    c.style.width = '100000px';
    const nats = list.map((x) => { const r = document.createRange(); r.selectNodeContents(x); return r.getBoundingClientRect().width; });
    const ws = new Set();
    for (const nat of nats) {
      for (let n = 1; nat / n >= lo - 3; n++) {
        // n lines, the last at least min full: the others are full to within a word (taken as 15 % at most)
        const a = Math.max(lo, Math.floor(nat / n) - 3);
        const b = Math.min(hi, Math.ceil(nat / ((n - 1) * 0.85 + min)) + 3);
        for (let w = a; w <= b; w++) ws.add(w);
      }
    }
    yield;
    for (const w of Array.from(ws).sort((x, y) => x - y)) {
      c.style.width = `${w}px`;
      let best = null;
      for (const x of list) {
        const m = lastLine(x);
        if (m.fill < min || m.fill > 1.001) continue;
        x.style.textAlignLast = 'justify';
        const g = widestGap(x);
        x.style.textAlignLast = '';
        if (g > maxGap) continue;
        if (!best || g < best.gap - 0.005) best = { ls: x.style.letterSpacing, gap: g, lines: m.lines };
      }
      if (best) out.set(w, best);
      yield;
    }
    return out;
  } finally {
    c.remove();
  }
}

/**
 * The lines: how many items on each (1 to most, in order) and every item's width. tabs[i]: item i's widths (Map),
 * extras[i]: what its card adds to them, geo: the row's width and gap, cols: the page's own columns. { ws, ls, lines,
 * grow } or null.
 */
function* flowSearch(tabs, extras, geo, most, cols) {
  const n = tabs.length;
  const arr = tabs.map((t) => Array.from(t, ([w, v]) => [w, v.gap]).sort((a, b) => a[0] - b[0]));
  // best[i]: the best way to set the first i items, { s (its score), sum, lines: [[first, count, ws]] }
  const best = new Array(n + 1).fill(null);
  best[0] = { s: 0, sum: 0, lines: [] };
  for (let i = 1; i <= n; i++) {
    for (let k = 1; k <= Math.min(most, i); k++) {
      const j = i - k;
      if (!best[j]) continue;
      let ex = 0;
      for (let t = j; t < i; t++) ex += extras[t];
      const S = geo.width - geo.gap * (k - 1) - ex - 0.05;
      const r = yield* rowSolve(arr.slice(j, i), S / k, S);
      if (!r) continue;
      const ls = r.s + (k === cols ? 0 : FLOW_OFF);
      // The worst line counts; the others' sum (a little) settles ties
      const s = Math.max(best[j].s, ls);
      const sum = best[j].sum + ls;
      if (!best[i] || s < best[i].s - 1e-6 || (s < best[i].s + 1e-6 && sum < best[i].sum)) best[i] = { s, sum, lines: [...best[j].lines, [j, k, r.ws]] };
    }
  }
  const done = best[n];
  if (!done) return null;
  const ws = new Array(n).fill(0);
  const ls = new Array(n).fill('');
  const lines = new Array(n).fill(0);
  const grow = new Array(n).fill(false);
  for (const [j, k, w] of done.lines) {
    w.forEach((x, d) => { const v = tabs[j + d].get(x); ws[j + d] = x; ls[j + d] = v.ls; lines[j + d] = v.lines; });
    // The rest of the line (under 1.1 px) to one item whose text wraps the same up to 2 px wider (as rowSearch)
    const g = w.findIndex((x, d) => [1, 2].every((e) => { const v = tabs[j + d].get(x + e); return v && v.ls === ls[j + d] && v.lines === lines[j + d]; }));
    if (g >= 0) grow[j + g] = true;
  }
  return { ws, ls, lines, grow };
}

/** Fills a list's lines by giving each item the width its text needs and choosing how many go on a line (see above). */
export function fillFlow(row) {
  const items = Array.from(row.children).map((card) => {
    const box = card.querySelector('[data-even]');
    return { card, box, para: box && box.querySelector('[data-fill]') };
  });
  // Every item needs its paragraph (a title-only card can't follow its words)
  if (!items.length || items.some((x) => !x.para)) return () => {};
  const plain = ({ card, para }) => { card.style.flexBasis = ''; card.style.flexGrow = ''; card.style.flexShrink = ''; reset(para); };
  items.forEach(plain);
  // Phones keep text left-aligned: nothing to do
  if (getComputedStyle(items[0].para).textAlign !== 'justify') return () => {};
  // The row as its own CSS lays it out (equal shares)
  const rs = getComputedStyle(row);
  const geo = { width: row.getBoundingClientRect().width - ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((s, k) => s + (parseFloat(rs[k]) || 0), 0), gap: parseFloat(rs.columnGap) || 0 };
  // offsetTop: the items' entrance (a slide up) doesn't move it
  const cols = items.filter((x) => Math.abs(x.card.offsetTop - items[0].card.offsetTop) < 2).length;
  const most = Math.min(parseInt(row.dataset.evenFlow, 10) || 3, cols + 1);
  if (most < 2) return () => {};
  items.forEach((x) => {
    const pw = x.para.getBoundingClientRect().width;
    x.extra = x.card.getBoundingClientRect().width - pw;
    x.own = pw;
    // A title that fits on one line as laid out stays on one line
    x.minW = Math.max(0, ...Array.from(x.card.querySelectorAll('h1, h2, h3, h4, p, a')).filter((e) => !x.box.contains(e) && !e.closest('[aria-hidden="true"]')).map(oneLine).filter((w) => w <= pw + 0.5)) + 1;
  });
  const sizes = items.map((x) => getComputedStyle(x.para).fontSize).join(',');
  const key = `flow|${hash(row.textContent)}|${geo.width.toFixed(1)}|${geo.gap.toFixed(1)}|${cols}|${most}|${items.map((x) => `${x.extra.toFixed(1)}/${Math.ceil(x.minW)}`).join(',')}|${sizes}`;
  const show = (res) => {
    items.forEach((x, i) => {
      plain(x);
      x.card.style.flexBasis = `${(res.ws[i] + x.extra).toFixed(3)}px`;
      x.card.style.flexGrow = res.grow[i] ? '1' : '0';
      x.card.style.flexShrink = '0';
      x.para.style.letterSpacing = res.ls[i];
      x.para.style.textAlignLast = 'justify';
    });
  };
  // Still holds: every text in as many lines as found, its last line (measured before it is justified) full enough
  const holds = (res) => items.every((x, i) => {
    x.para.style.textAlignLast = '';
    const m = lastLine(x.para);
    x.para.style.textAlignLast = 'justify';
    return m.lines === res.lines[i] && m.fill >= FLOW_MIN - 0.005 && m.fill <= 1.001;
  });
  const known = memo.has(key) ? memo.get(key) : store()[key];
  if (known) {
    if (known.none) return () => {};
    show(known);
    if (holds(known)) { memo.set(key, known); return () => {}; }
    items.forEach(plain);
  }
  const share = items[0].own;
  const lo = Math.ceil(share * FLOW_LO);
  const onScreen = () => { const r = row.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };
  const search = function* () {
    const tabs = [];
    for (const x of items) tabs.push(yield* bandTable(x.para, x.box, Math.max(lo, Math.ceil(x.minW)), Math.floor(geo.width - x.extra)));
    return yield* flowSearch(tabs, items.map((x) => x.extra), geo, most, cols);
  };
  return slices(search(), (res) => {
    remember(key, res || { none: true });
    if (!res) return;
    show(res);
    if (!holds(res)) items.forEach(plain);
  }, onScreen);
}

// ── A story whose line breaks are chosen (14 Dec 2026, Defence "Our Engineer Sahab": "make this text even") ──
// Thirteen paragraphs in one column, several too short for any width to end them evenly ("Ask around, and you will hear
// the same name every time." is one line about half the column wide). The user chose, from test renders: each section's
// paragraphs joined into one (same words; done where they are drawn), the column a little narrower, and the line breaks
// chosen rather than left to the browser. The browser fills each line as far as it goes and leaves the last one short;
// here every way of breaking each paragraph is weighed (word widths measured on a canvas in its own font) and the one
// whose widest word gap, once every line, the last too, is justified, is narrowest is kept. One width for the whole
// column (80–100 % of its own, never so narrow a heading wraps), letter spacing within ±0.012 em per paragraph.
// The box's paragraphs: [data-fill="breaks"], their words in data-text. The answer goes to onFit (null: as they are),
// as { w (the column's width, px), paras: [{ ls, lines }] }, for the page to draw each line followed by a <br>.
const BREAK_TRACK = near(0, 0.003, 4); // letter spacing, em
const BREAK_NARROW = 0.8; // the narrowest column, x its own width
const BREAK_GAP = 0.9; // no answer with word gaps wider than this, em
const BREAK_MARGIN = 1.5; // px left free at the end of every line (canvas and page may measure a hair apart)

/** The best breaks of one paragraph at width W: { g (widest gap, em), from } (from[j]: where the line ending at j starts). */
function breaksAt(ws, sp, fs, W) {
  const m = ws.length;
  const g = new Array(m + 1).fill(Infinity);
  const from = new Array(m + 1).fill(-1);
  g[0] = 0;
  for (let j = 1; j <= m; j++) {
    let nat = -sp;
    for (let i = j - 1; i >= 0; i--) {
      nat += ws[i] + sp;
      if (nat > W - BREAK_MARGIN) break;
      const gaps = j - 1 - i;
      // A one-word line only when it is (nearly) full already
      const v = Math.max(g[i], gaps ? (sp + (W - nat) / gaps) / fs : (W - nat < 2 * BREAK_MARGIN ? 0 : Infinity));
      if (v < g[j]) { g[j] = v; from[j] = i; }
    }
  }
  return { g: g[m], from };
}

function* breakSearch(paras, W0, lo) {
  const ctx = document.createElement('canvas').getContext('2d');
  const prep = paras.map(({ el, text }) => {
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const words = text.trim().split(/\s+/);
    const v = BREAK_TRACK.map((t) => {
      ctx.letterSpacing = `${t}em`;
      return { t, ws: words.map((x) => ctx.measureText(x).width), sp: ctx.measureText(' ').width };
    });
    ctx.letterSpacing = '0px';
    return { words, fs: parseFloat(cs.fontSize), v };
  });
  yield;
  let best = null;
  // Its own width first, then each whole px below it
  const widths = [W0];
  for (let w = Math.ceil(W0) - 1; w >= lo; w--) widths.push(w);
  for (const W of widths) {
    let g = 0;
    for (const p of prep) {
      g = Math.max(g, Math.min(...p.v.map((x) => breaksAt(x.ws, x.sp, p.fs, W).g)));
      if (best && g >= best.s) break;
    }
    // A little for each px narrower (0.05 em at the full 20 %), so it doesn't shrink the column for a hair's gain
    const s = g + (0.05 * (W0 - W)) / (W0 * (1 - BREAK_NARROW));
    if (!best || s < best.s) best = { s, g, W };
    yield;
  }
  if (!best || best.g > BREAK_GAP) return null;
  return {
    w: best.W,
    paras: prep.map((p) => {
      let pick = null;
      for (const x of p.v) { const r = breaksAt(x.ws, x.sp, p.fs, best.W); if (!pick || r.g < pick.r.g) pick = { x, r }; }
      const lines = [];
      for (let j = p.words.length; j > 0; j = pick.r.from[j]) lines.unshift(p.words.slice(pick.r.from[j], j).join(' '));
      return { ls: `${pick.x.t.toFixed(3)}em`, lines };
    }),
  };
}

/** Chooses box's width and its paragraphs' line breaks (see above); returns a cancel function. opts: { onFit }. */
export function fillBreaks(box, { onFit = () => {} } = {}) {
  const paras = Array.from(box.querySelectorAll('[data-fill="breaks"]'), (el) => ({ el, text: el.dataset.text || el.textContent }));
  if (!paras.length) return () => {};
  // Phones keep text left-aligned
  if (getComputedStyle(paras[0].el).textAlign !== 'justify') { onFit(null); return () => {}; }
  // The column's own width (without the one an earlier answer set), and the headings that must stay on one line
  const keep = box.style.width;
  box.style.width = '';
  const W0 = box.getBoundingClientRect().width;
  const heads = Array.from(box.querySelectorAll('h1, h2, h3')).map(oneLine).filter((w) => w <= W0);
  box.style.width = keep;
  const lo = Math.max(Math.ceil(W0 * BREAK_NARROW), Math.ceil(Math.max(0, ...heads) + 1));
  const sizes = paras.map((p) => getComputedStyle(p.el).fontSize).join(',');
  const key = `breaks|${hash(paras.map((p) => p.text).join('|'))}|${W0.toFixed(1)}|${lo}|${sizes}`;
  if (memo.has(key)) { onFit(memo.get(key)); return () => {}; }
  const onScreen = () => { const r = box.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };
  return slices(breakSearch(paras, W0, lo), (res) => { memo.set(key, res); onFit(res); }, onScreen);
}

/** Whether every paragraph drawn with chosen breaks came out in exactly those lines (no line wrapped on its own). */
export function breaksHold(box, sel = '[data-fill="breaks"]') {
  return Array.from(box.querySelectorAll(sel)).every((p) => {
    const n = p.querySelectorAll('br').length;
    return !n || lastLine(p).lines === n + 1;
  });
}

// ── Phones: chosen line breaks, each line with a spacing of its own (19 Dec 2026, Home "Why we chose DC") ──
// The user's screenshot (a phone about 400 px wide): the browser fills each line as far as it goes, and in a column
// only ~38 characters wide that opened word gaps up to 1.7 em ("conventional    transformers.    Solar") and left the
// last line short. Here every way of breaking a paragraph is weighed (word widths measured on a canvas in its own font,
// as in fillBreaks) and each line gets its own spacing: what it lacks to reach the edge is shared between its word gaps
// (up to SPREAD_GAP em more each) and its letters (up to SPREAD_LS em more), in step, capped at SPREAD_LS_MAX for the
// letters; a line a hair too long closes up a little instead (letters by up to SPREAD_TIGHT em, word gaps by up to
// SPREAD_SHRINK of a space). Of all the ways to break it, the one whose lines stretch least overall (the sum of each
// line's stretch cubed, as in book typesetting) is kept, the last line included, so it too runs edge to edge. One width
// for the box (the paragraph and its closing line share both edges), down to SPREAD_NARROW of its own and centred, a
// little cost for each px narrower. Measured at 320–600 px: widest word gap 0.4–0.7 em (the browser's: 0.8–2.3).
// [data-fill="spread"]: its words in data-text. With data-optional (a short closing line) it is filled only where it
// can be with no line stretched past SPREAD_OPT; elsewhere it keeps its plain wrapping (a short last line) rather than
// holes. The answer goes to onFit (null: as they are): { w, paras: [{ lines: [{ text, ls, ws }] } or null] }; the page
// draws each line in a span with its letter spacing (ls) and word spacing (ws), followed by a <br>.
const SPREAD_LS = 0.025; // letters: em more at a stretch of 1
const SPREAD_LS_MAX = 0.03; // letters never spread more than this (the site's ±0.03 em); past it the rest goes to the word gaps
const SPREAD_GAP = 0.3; // word gaps: em more at a stretch of 1 (about two spaces wide in all)
const SPREAD_TIGHT = 0.012; // letters may close up by this much, em (at 0.015 a squeezed line looked denser than its neighbours)
const SPREAD_SHRINK = 0.15; // word gaps may close up by this share of a space
const SPREAD_NARROW = 0.9; // the narrowest box, x its own width
const SPREAD_PULL = 0.2; // what narrowing all the way costs, in stretch
const SPREAD_OPT = 1.1; // an optional block is filled only if no line of it stretches more than this
const SPREAD_MISS = 0.35; // what leaving an optional block unfilled costs, in stretch
const SPREAD_MAX = 2.5; // past this nothing is changed

/** One line's spacing at width W: { s (its stretch), ls (em), ws (em, word spacing) }, or null if it can't fit. */
function spreadLine(p, i, j, W) {
  // p.lsMax, p.tight: limits of its own (boxLines: closer, so neighbouring lines' letters look alike)
  const LS_MAX = p.lsMax ?? SPREAD_LS_MAX;
  const TIGHT = p.tight ?? SPREAD_TIGHT;
  let nat = -p.sp;
  let C = -1; // characters, spaces included: letter spacing is added after each
  for (let k = i; k < j; k++) { nat += p.ws[k] + p.sp; C += p.cs[k] + 1; }
  const n = j - 1 - i;
  const d = W - BREAK_MARGIN - nat;
  if (d < 0) {
    const room = TIGHT * p.fs * C + SPREAD_SHRINK * p.sp * n;
    if (-d > room) return null;
    const r = -d / room;
    return { s: 0.5 * r, ls: -r * TIGHT, ws: n ? (-r * SPREAD_SHRINK * p.sp) / p.fs : 0 };
  }
  const s = d / (p.fs * (SPREAD_LS * C + SPREAD_GAP * n));
  if (s * SPREAD_LS <= LS_MAX || !n) return { s, ls: s * SPREAD_LS, ws: 0 };
  return { s: (d - LS_MAX * p.fs * C) / (SPREAD_GAP * p.fs * n), ls: LS_MAX, ws: 0 };
}

/** The best breaks of one paragraph at width W: { worst (the most any line stretches), from }. free: the last line is
 * left as it falls (costs nothing if it fits), as in a book. */
function spreadAt(p, W, free = false) {
  const m = p.ws.length;
  const cost = new Array(m + 1).fill(Infinity);
  const worst = new Array(m + 1).fill(Infinity);
  const from = new Array(m + 1).fill(-1);
  cost[0] = 0;
  worst[0] = 0;
  for (let j = 1; j <= m; j++) {
    for (let i = j - 1; i >= 0; i--) {
      let l = spreadLine(p, i, j, W);
      if (!l) break; // longer still with more words
      // A book's last line costs little, but a very short one (a lone "you.") costs more the shorter it is
      if (free && j === m && l.ls >= 0) l = { s: Math.min(l.s * 0.35, 1.5) };
      if (cost[i] === Infinity) continue;
      const v = cost[i] + l.s ** 3;
      if (v < cost[j]) { cost[j] = v; worst[j] = Math.max(worst[i], l.s); from[j] = i; }
    }
  }
  return { worst: worst[m], from };
}

function* spreadSearch(paras, W0) {
  const ctx = document.createElement('canvas').getContext('2d');
  const prep = paras.map(({ el, text, optional }) => {
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const words = text.trim().split(/\s+/);
    return { words, optional, fs: parseFloat(cs.fontSize), sp: ctx.measureText(' ').width, ws: words.map((x) => ctx.measureText(x).width), cs: words.map((x) => [...x].length) };
  });
  yield;
  let best = null;
  for (let W = Math.floor(W0); W >= W0 * SPREAD_NARROW; W--) {
    const rs = prep.map((p) => spreadAt(p, W));
    let s = 0;
    let miss = 0;
    rs.forEach((r, i) => {
      if (prep[i].optional && !(r.worst <= SPREAD_OPT)) { miss += SPREAD_MISS; r.skip = true; } else s = Math.max(s, r.worst);
    });
    const score = s + miss + (SPREAD_PULL * (W0 - W)) / (W0 * (1 - SPREAD_NARROW));
    if (s <= SPREAD_MAX && (!best || score < best.score)) best = { score, W, rs };
    yield;
  }
  if (!best) return null;
  return {
    w: best.W,
    paras: prep.map((p, k) => {
      const r = best.rs[k];
      if (r.skip) return null;
      const lines = [];
      for (let j = p.words.length; j > 0; j = r.from[j]) {
        const i = r.from[j];
        const l = spreadLine(p, i, j, best.W);
        lines.unshift({ text: p.words.slice(i, j).join(' '), ls: `${l.ls.toFixed(4)}em`, ws: l.ws ? `${l.ws.toFixed(4)}em` : undefined });
      }
      return { lines };
    }),
  };
}

/**
 * One paragraph at its own width W, for every other paragraph on phones (19 Dec 2026, "apply the even text on all phone
 * pages too"; components/PhoneEven.jsx). Its width can't change (its edges are its column's), so: every line edge to
 * edge, the last one too, if no line then stretches past SPREAD_FULL; otherwise justified with the last line left as it
 * falls (as in a book), if no line stretches past SPREAD_BOOK; otherwise null (it stays as it is).
 * Returns { lines: [{ text, ls, ws }], full } or null.
 */
const SPREAD_FULL = 1.2;
const SPREAD_BOOK = 2.2;
export function spreadLines(el, text, W, fullOnly = false) {
  const p = measured(el, text);
  const { words } = p;
  const draw = (r, free) => {
    const lines = [];
    for (let j = words.length; j > 0; j = r.from[j]) {
      const i = r.from[j];
      const l0 = spreadLine(p, i, j, W);
      const l = free && j === words.length && l0.ls >= 0 ? { ls: 0, ws: 0 } : l0;
      lines.unshift({ text: words.slice(i, j).join(' '), ls: l.ls ? `${l.ls.toFixed(4)}em` : undefined, ws: l.ws ? `${l.ws.toFixed(4)}em` : undefined });
    }
    return lines;
  };
  const full = spreadAt(p, W);
  if (full.worst <= (typeof fullOnly === 'number' ? fullOnly : SPREAD_FULL)) return { lines: draw(full, false), full: true, worst: full.worst };
  if (fullOnly) return null; // fullOnly: every line edge to edge or nothing (a group searching for its width)
  const book = spreadAt(p, W, true);
  if (book.worst <= SPREAD_BOOK) return { lines: draw(book, true), full: false, worst: book.worst };
  return null;
}

/**
 * A text's words measured on a canvas in el's font, at font size fs (px; el's own if left out), for spreadLine. Its own
 * letter spacing is measured in (21 Dec 2026: the spaced-out mono taglines, .14 em, measured without it, came out ~20 %
 * too narrow), scaled with the size as the site's spacing is set in em. A no-break space stays inside its word.
 */
function measured(el, text, fs) {
  const cs = getComputedStyle(el);
  const own = parseFloat(cs.fontSize);
  const size = fs || own;
  const ctx = (spreadLines.ctx ||= document.createElement('canvas').getContext('2d'));
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
  const t = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing) || 0;
  ctx.letterSpacing = `${(t * size) / own}px`;
  const words = text.trim().split(/[ \t\n\r]+/);
  return { words, fs: size, sp: ctx.measureText(' ').width, ws: words.map((x) => ctx.measureText(x).width), cs: words.map((x) => [...x].length) };
}

const em = (v) => (v ? `${v.toFixed(4)}em` : undefined);

/**
 * A short lead on phones, fitted by its type size (21 Dec 2026, Home "Why Faradigm?" lead, from the user's 320 px
 * screenshot: "make this text alignment properly in even way"). Its words can't make three even lines at its own size,
 * but they split into two lines of almost the same length, so, like the lead's desktop fill (data-fill="size"), its
 * type size is chosen within lo–hi of its own (fs0, px) so that every line, the last one too, runs edge to edge at width
 * W: the size nearest its own, unless one a little further off stretches the lines clearly less.
 * Returns { k (x its own size), lines: [{ text, ls, ws }], full: true } or null.
 */
const SIZE_FULL = 0.6; // the most any line may stretch (as spreadLine counts it)
const SIZE_COST = 4; // what a size away from its own costs, in stretch, per unit of |ln k|
/** The best size k (lo–hi, in steps of step) for measured words p0 at width W, every line full: { k, p, r, worst, kc
 * (what the size costs) } or null if no line set stretches at most `most`. */
function sizeAt(p0, W, lo, hi, most, step = 0.005, free = false) {
  let best = null;
  for (let k = lo; k <= hi + 1e-9; k += step) {
    const p = k === 1 ? p0 : { ...p0, fs: p0.fs * k, sp: p0.sp * k, ws: p0.ws.map((w) => w * k) };
    const r = spreadAt(p, W, free);
    if (!(r.worst <= most)) continue;
    if (free) { // a book's last line, but never a short one (the user's "in your favour." alone on its line)
      const m = p.words.length;
      const i = r.from[m];
      let nat = -p.sp;
      for (let q = i; q < m; q++) nat += p.ws[q] + p.sp;
      if (nat < BOOK_LAST * W) continue;
    }
    const kc = SIZE_COST * Math.abs(Math.log(k));
    if (!best || r.worst + kc < best.worst + best.kc) best = { k, p, r, worst: r.worst, kc, free };
  }
  return best;
}

/** The lines (text and spacing) of a sizeAt answer at width W; with free, the last line as it falls (a book's). */
function linesOf({ p, r, free }, W) {
  const lines = [];
  for (let j = p.words.length; j > 0; j = r.from[j]) {
    const i = r.from[j];
    const l0 = spreadLine(p, i, j, W);
    const l = free && j === p.words.length && l0.ls >= 0 ? { ls: 0, ws: 0 } : l0;
    lines.unshift({ text: p.words.slice(i, j).join(' '), ls: em(l.ls), ws: em(l.ws) });
  }
  return lines;
}

export function sizeLines(el, text, W, fs0, lo = 0.8, hi = 1.2, most = SIZE_FULL) {
  const best = sizeAt(measured(el, text, fs0), W, lo, hi, most);
  return best && { k: best.k, lines: linesOf(best, W), full: true, worst: best.worst };
}

/**
 * Texts that share one box (phones, components/PhoneEven.jsx data-phone-box: the Industries opening's headline and
 * paragraph, each value box's line, the Features note). One width for the box, down to `narrow` of W0, and for each text
 * a size of its own within its lo–hi (x its own) and a letter spacing of its own, at which every line, the last one
 * too, runs edge to edge.
 * 21 Dec 2026 this was a stretch fit (spreadLine) with letters held within −0.01…+0.02 em: in a ~250 px column the long
 * words ("warehouses,", "peak-tariff", "Time-of-Use") left no width where that filled every line, so last lines were
 * left 70–76 % full, and what a stretched line still lacked went between its letters (the value boxes justify
 * inter-character), which showed as spaced-out lines. 22 Dec 2026 (the user's 320 px screenshots of the C&I opening and
 * "Store low-cost / green energy": "make this text even in alignment properly"), so now:
 * - each text gets one letter spacing for all its lines (BOX_BASE, on top of its own CSS): a hair tighter or looser
 *   moves where its lines break, and at 320–600 px some spacing in that range lets every line fill;
 * - each line takes what it lacks (or has too much) in its letters first, within ±BOX_T of that spacing, then in its
 *   word gaps (closing them by at most BOX_SHRINK of a space); PhoneEven justifies the lines inter-word;
 * - of all the ways to break a text, the one whose widest word gap is narrowest is kept (then the one whose gaps and
 *   letters stay nearest their own);
 * - the box's answer is the width, sizes and spacings whose widest gap, plus a little for each % narrower and each
 *   step off its own size and spacing, is least; a gap wider than BOX_GAP beyond a space is never chosen. Where every
 *   line full can't be had, the last line may be left as it falls (at least BOOK_LAST full), at a cost (BOX_BOOK).
 * A headline (items[i].letters) puts what a line lacks in its letters only, as before.
 * items: [{ el, text, fs0, lo, hi, letters }]. Returns { w, res: [{ k, lines, full }] } or null.
 */
const BOOK_LAST = 0.6; // a last line left as it falls is at least this full
const BOX_T = 0.025; // a line's letters within ± this of its text's own spacing, em
const BOX_BASE = [0, -0.005, 0.005, -0.01, 0.01, 0.015, 0.02]; // a text's own letter spacing on phones, em
const BOX_LS = [-0.02, 0.035]; // no line's letters past these, em (tighter showed as a dense line, looser as spaced out)
const BOX_HEAD_LS = 0.05; // a headline line's letters at most this much looser than its own spacing, em
const BOX_SHRINK = 0.15; // word gaps close up by at most this share of a space
const BOX_LETTER = 5; // a line's letters 0.01 em off its text's own spacing look as far off as its gaps 0.05 em
const BOX_GAP = 0.62; // the furthest any line may be from its text's own texture with every line full (as boxAt counts
// it: em of gap opened or closed, plus BOX_LETTER x em of letters; a space is ~0.24 em)
const BOX_BOOK_GAP = 0.3; // ... and with the last line left as it falls
const BOX_BOOK = 0.5; // what a last line left as it falls costs, em of gap (BOX_GAP: every line full always wins)
const BOX_PULL = 0.04; // what narrowing by 10 % costs, em of gap
const BOX_SIZE = 2; // what a size off its own costs, em of gap per unit of |ln k|
const BOX_TRACK = 1; // what a letter spacing off its own costs, em of gap per em

/** Line i..j of measured words p (with prefix sums pw, pc) at width W, size k (x its own), letter spacing b (em):
 * { gap (em beyond a space), ls (em), ws (em, only to close gaps) }, null if it's too long (and so are longer ones),
 * false if it can't be filled (one word) or, as a last line left as it falls (free), is too short. */
function boxLine(p, i, j, W, k, b, free) {
  const fs = p.fs * k;
  const sp = p.sp * k;
  const n = j - 1 - i;
  const C = p.pc[j] - p.pc[i] + n; // characters, spaces included: letter spacing is added after each
  const d = W - BREAK_MARGIN - (k * (p.pw[j] - p.pw[i]) + n * sp + b * fs * C);
  if (free && d >= 0) return W - d >= BOOK_LAST * W ? { gap: 0, ls: b, ws: 0 } : false;
  if (d >= 0) {
    // A headline (p.letters) takes it in its letters, up to BOX_HEAD_LS: in its big type two gaps opened wide ("when
    // it  fails.") showed far more than letters a little looser, as it was set before
    const ls = Math.min(d / (fs * C), p.letters ? BOX_HEAD_LS : Math.min(BOX_T, (p.lsHi ?? BOX_LS[1]) - b));
    const rest = d - ls * fs * C;
    if (!n) return rest > 0.5 ? false : { gap: 0, ls: b + ls, ws: 0 };
    return { gap: rest / n / fs, ls: b + ls, ws: 0 };
  }
  const ls = Math.max(d / (fs * C), -BOX_T, (p.lsLo ?? BOX_LS[0]) - b);
  const rest = -d + ls * fs * C; // px still to close
  if (rest <= 0.01) return { gap: 0, ls: b + ls, ws: 0 };
  if (!n || rest > BOX_SHRINK * sp * n) return null;
  return { gap: -rest / n / fs, ls: b + ls, ws: -rest / n / fs };
}

/** How far line i..j is from its text's own texture (boxLine's |gap| + BOX_LETTER x |letters off|), without making an
 * object (boxAt asks this some 10⁵ times a box): -1 if it's too long (and so are longer ones), Infinity if it can't be. */
function boxBad(p, i, j, W, k, b, free) {
  const fs = p.fs * k;
  const sp = p.sp * k;
  const n = j - 1 - i;
  const C = p.pc[j] - p.pc[i] + n;
  const d = W - BREAK_MARGIN - (k * (p.pw[j] - p.pw[i]) + n * sp + b * fs * C);
  if (free && d >= 0) return W - d >= BOOK_LAST * W ? 0 : Infinity;
  if (d >= 0) {
    const ls = Math.min(d / (fs * C), p.letters ? BOX_HEAD_LS : Math.min(BOX_T, (p.lsHi ?? BOX_LS[1]) - b));
    const rest = d - ls * fs * C;
    if (!n) return rest > 0.5 ? Infinity : BOX_LETTER * ls;
    return rest / n / fs + BOX_LETTER * ls;
  }
  const ls = Math.max(d / (fs * C), -BOX_T, (p.lsLo ?? BOX_LS[0]) - b);
  const rest = -d + ls * fs * C;
  if (rest <= 0.01) return -BOX_LETTER * ls;
  if (!n || rest > BOX_SHRINK * sp * n) return -1;
  return rest / n / fs - BOX_LETTER * ls;
}

/** The best breaks of measured words p at width W, size k, letter spacing b: { worst (as boxBad counts it: the line
 * furthest from its text's own texture), from } or null. free: the last line as it falls. Lines further off than
 * `limit` are never used (they couldn't beat an answer already found). */
function boxAt(p, W, k, b, free, limit) {
  const m = p.ws.length;
  const worst = (p.dpW ||= new Float64Array(m + 1));
  const sum = (p.dpS ||= new Float64Array(m + 1));
  const from = (p.dpF ||= new Int16Array(m + 1));
  worst.fill(Infinity);
  sum.fill(Infinity);
  worst[0] = 0;
  sum[0] = 0;
  for (let j = 1; j <= m; j++) {
    for (let i = j - 1; i >= 0; i--) {
      const bad = boxBad(p, i, j, W, k, b, free && j === m);
      if (bad === -1) break;
      if (worst[i] === Infinity || bad > limit) continue;
      const wv = Math.max(worst[i], bad);
      const sv = sum[i] + bad * bad;
      if (wv < worst[j] - 1e-9 || (wv < worst[j] + 1e-9 && sv < sum[j])) { worst[j] = wv; sum[j] = sv; from[j] = i; }
    }
  }
  return worst[m] < Infinity ? { worst: worst[m], from: Array.from(from) } : null;
}

// Phone answers, by words, type and width, for this visit (29 Dec 2026): a page opened again is set at once
const fits = new Map();
const fitKey = (items, ...rest) => `${items.map((it) => { const cs = getComputedStyle(it.el); return `${it.text}|${it.fs0}|${it.lo}|${it.hi}|${cs.fontWeight}${cs.fontStyle}${cs.letterSpacing}${cs.fontFamily}`; }).join('||')}|${rest.join()}`;

export function boxLines(items, W0, narrow = 0.8) {
  const key = fitKey(items, 'box', W0, narrow);
  if (!fits.has(key)) fits.set(key, boxSearch(items, W0, narrow));
  return fits.get(key);
}

function boxSearch(items, W0, narrow) {
  const preps = items.map((it) => {
    const p = measured(it.el, it.text, it.fs0);
    const pw = [0];
    const pc = [0];
    p.ws.forEach((w, q) => { pw.push(pw[q] + w); pc.push(pc[q] + p.cs[q]); });
    // Its sizes nearest its own first, so a good answer comes early and the rest can be cut short
    const ks = [];
    for (let q = Math.round(it.lo * 100); q <= Math.round(it.hi * 100); q++) ks.push(q / 100);
    ks.sort((a, c) => Math.abs(Math.log(a)) - Math.abs(Math.log(c)));
    return { ...p, pw, pc, ks, letters: Boolean(it.letters) };
  });
  // One text's best at width x: { score (how far its furthest line is, plus its costs), worst, k, b, r, free } or
  // null; none scoring `cap` or more (it couldn't beat the box's answer so far)
  const bestAt = (p, x, free, cap = Infinity, use = () => true) => {
    let best = null;
    let bound = cap;
    for (const k of p.ks) {
      if (!use(k)) continue;
      const kc = BOX_SIZE * Math.abs(Math.log(k)) + (free ? BOX_BOOK : 0);
      if (kc >= bound) break; // the sizes and spacings further on cost more still
      for (const b of BOX_BASE) {
        const c = kc + BOX_TRACK * Math.abs(b);
        if (c >= bound) break;
        const r = boxAt(p, x, k, b, free, Math.min(free ? BOX_BOOK_GAP : BOX_GAP, bound - c));
        if (!r || r.worst + c >= bound) continue;
        best = { score: r.worst + c, worst: r.worst, k, b, r, free };
        bound = best.score;
      }
    }
    return best;
  };
  // A text alone in its box breaks at size k and width x as it does at its own size and width x / k (everything in it
  // scales with its size), and narrowing costs less than resizing: so it tries other sizes only at the box's widest
  // (smaller type: room it can't get by widening) and narrowest width (larger type), and its own size in between.
  // (22 Dec 2026: on a phone-speed CPU the full search took up to 300 ms a box, this ~10 ms.)
  const xs = [];
  for (let x = Math.floor(W0); x >= W0 * narrow; x -= 2) xs.push(x);
  const solo = items.length === 1;
  const own = preps[0].ks[0]; // the size nearest its own (ks is sorted that way)
  let best = null;
  for (let n = 0; n < xs.length; n++) {
    const x = xs[n];
    const pull = (BOX_PULL * (W0 - x)) / (W0 * 0.1);
    if (best && pull >= best.score) break; // only grows from here
    const cap = best ? best.score - pull : Infinity;
    const first = n === 0;
    const last = n === xs.length - 1;
    const use = !solo || (first && last) ? undefined : first ? (k) => k <= own : last ? (k) => k >= own : (k) => k === own;
    const got = [];
    for (let i = 0; i < items.length; i++) {
      const full = bestAt(preps[i], x, false, cap, use);
      const book = !full || full.score > BOX_BOOK ? bestAt(preps[i], x, true, Math.min(cap, full ? full.score : Infinity), use) : null;
      const r = book || full;
      if (!r) break;
      got.push(r);
    }
    if (got.length < items.length) continue;
    const score = Math.max(...got.map((r) => r.worst)) + got.reduce((a, r) => a + r.score - r.worst, 0) + pull;
    if (!best || score < best.score) best = { score, x, got };
  }
  if (!best) return null;
  return {
    w: best.x,
    res: best.got.map((g, n) => {
      const p = preps[n];
      const lines = [];
      for (let j = p.words.length; j > 0; j = g.r.from[j]) {
        const i = g.r.from[j];
        const l = boxLine(p, i, j, best.x, g.k, g.b, g.free && j === p.words.length) || { ls: g.b, ws: 0 };
        lines.unshift({ text: p.words.slice(i, j).join(' '), ls: em(l.ls), ws: em(l.ws) });
      }
      return { k: g.k, lines, full: !g.free };
    }),
  };
}

/**
 * A list of cards on phones (29 Dec 2026, the Industries value boxes, from the user's screenshots: "make the text look
 * even properly"). Fitted one by one (boxLines), each card came out at a width of its own, so their words started
 * 43–66 px in at 320 px, and the narrowest had word gaps of 0.7 em beside lines at 0.26. Here all the cards' texts share
 * one width (W0 down to `narrow` of it), each at a size (lo–hi, x its own) and a letter spacing of its own, every line
 * edge to edge, the last one too. The answer weighs the widest gap against how far the sizes are apart (CARD_SPREAD),
 * how far off their own they are and how much narrower the width is. No one size for all fills every last line; the sizes
 * come out within about 1 px of each other (13–15.6 px).
 * items: [{ el, text, fs0 }]. A generator (it pauses after each text at each width, so a phone's scrolling never waits); its return
 * value is { w, worst, res: [{ k, lines, full }] } or null.
 */
const CARD_GAP = 0.56; // the furthest any line may be from its text's own texture (as boxBad counts it)
// A card's own letter spacing, em, and no line's letters past CARD_LS: a hair tighter than the single boxes allow
// (BOX_BASE, BOX_LS), without which two lines at 320 px kept gaps of 0.7 em
const CARD_BASE = [0, -0.005, 0.005, -0.01, 0.01, -0.015, 0.015, -0.02, 0.02, 0.03];
const CARD_LS = [-0.035, 0.04];
const CARD_SPREAD = 2; // what sizes apart cost, em of gap per unit of ln(largest / smallest)
const CARD_SIZE = 0.4; // what sizes off their own cost, em of gap per unit of |ln k| (the middle of them)
export function* cardLines(items, W0, opts = {}) {
  const key = fitKey(items, 'cards', W0, opts.narrow);
  if (!fits.has(key)) fits.set(key, yield* cardSearchAll(items, W0, opts));
  return fits.get(key);
}

function* cardSearchAll(items, W0, { lo = 0.86, hi = 1.04, narrow = 0.8 } = {}) {
  const preps = items.map((it) => {
    const p = measured(it.el, it.text, it.fs0);
    const pw = [0];
    const pc = [0];
    p.ws.forEach((w, q) => { pw.push(pw[q] + w); pc.push(pc[q] + p.cs[q]); });
    return { ...p, pw, pc, lsLo: CARD_LS[0], lsHi: CARD_LS[1], at: new Map() };
  });
  const ks = [];
  for (let q = Math.round(lo * 100); q <= Math.round(hi * 100); q++) ks.push(q / 100);
  let best = null;
  for (let x = Math.floor(W0); x >= W0 * narrow; x -= 2) {
    const pull = (BOX_PULL * (W0 - x)) / (W0 * 0.1);
    if (best && pull >= best.score) break; // only grows from here
    // Each text's best letter spacing at each size
    const table = [];
    for (const p of preps) {
      const row = ks.map((k) => {
        // At size k and width x a text breaks as at its own size and width x / k, so each such width (to half a px) is
        // searched once for all the sizes and widths that share it (29 Dec 2026: about a third of the work)
        const eff = Math.floor((2 * x) / k) / 2;
        if (p.at.has(eff)) { const o = p.at.get(eff); return o && { ...o, k }; }
        let own = null;
        for (const b of CARD_BASE) {
          const cost = BOX_TRACK * Math.abs(b);
          const cap = (own ? own.v : CARD_GAP) - cost;
          if (cap <= 0) break;
          const r = boxAt(p, eff, 1, b, false, cap);
          if (r && (!own || r.worst + cost < own.v)) own = { v: r.worst + cost, worst: r.worst, k, b, r };
        }
        p.at.set(eff, own);
        return own;
      });
      if (!row.some(Boolean)) break; // no size fills this text at this width
      table.push(row);
      yield;
    }
    if (table.length === preps.length) {
      // Every range of sizes, smallest i to largest j: each text takes its best in it
      for (let i = 0; i < ks.length; i++) {
        for (let j = i; j < ks.length; j++) {
          const base = pull + CARD_SPREAD * Math.log(ks[j] / ks[i]) + CARD_SIZE * Math.abs(Math.log(ks[i] * ks[j]) / 2);
          if (best && base >= best.score) break;
          const got = table.map((row) => row.slice(i, j + 1).reduce((a, g) => (g && (!a || g.v < a.v) ? g : a), null));
          if (got.some((g) => !g)) continue;
          const score = base + Math.max(...got.map((g) => g.v));
          if (!best || score < best.score) best = { score, x, got };
        }
      }
    }
    yield;
  }
  if (!best) return null;
  return {
    w: best.x,
    worst: Math.max(...best.got.map((g) => g.worst)),
    res: best.got.map(({ k, b, r }, n) => {
      const p = preps[n];
      const lines = [];
      for (let j = p.words.length; j > 0; j = r.from[j]) {
        const i = r.from[j];
        const l = boxLine(p, i, j, best.x, k, b, false) || { ls: b, ws: 0 };
        lines.unshift({ text: p.words.slice(i, j).join(' '), ls: em(l.ls), ws: em(l.ws) });
      }
      return { k, lines, full: true };
    }),
  };
}

/** How wide a text is on one line at its own size, px. */
export function lineWidth(el, text) {
  const p = measured(el, text);
  return p.ws.reduce((a, b) => a + b, 0) + p.sp * (p.ws.length - 1);
}

/**
 * A centred tagline on phones, one sentence a line (21 Dec 2026, Home "One domain. End-to-End expertise. Limitless
 * possibilities."). No way of breaking its words gives lines of one length (the best two-line split: 218 and 296 px),
 * so it breaks where it reads, after each sentence. The lines nearly as long as the longest (at least PHRASE_NEAR of
 * it) run edge to edge at one width; a shorter one ("One domain.") is set as the text is aligned (centred, or at the
 * left), as stretching it would open wide gaps. Also the Industries heading's line and short slogans ("Spend less.
 * Waste less. Never stop.", 21 Dec 2026). Returns { w (the block's width, px), lines: [{ text, ls, ws, short }],
 * full: true }, or null if the longest sentence doesn't fit in W.
 */
const PHRASE_NEAR = 0.9;
const PHRASE_LS = 0.08; // em
export function phraseLines(el, text, W, near = PHRASE_NEAR) {
  const parts = text.trim().split(/(?<=[.!?])\s+/);
  if (parts.length < 2) return null;
  const ps = parts.map((t) => measured(el, t));
  const nat = ps.map((p) => p.ws.reduce((a, b) => a + b, 0) + p.sp * (p.ws.length - 1));
  const max = Math.max(...nat);
  const w = Math.ceil(max + BREAK_MARGIN + 0.5);
  if (w > W) return null;
  const lines = parts.map((t, k) => {
    if (nat[k] < near * max) return { text: t, short: true };
    // The few px a line lacks go to its letters while that stays within SPREAD_LS_MAX: with only one word gap
    // ("End-to-End expertise."), sharing them with the gap left it visibly wider than the next line's
    const C = ps[k].cs.reduce((a, b) => a + b, 0) + ps[k].words.length - 2;
    const ls = (w - BREAK_MARGIN - nat[k]) / (ps[k].fs * C);
    // near given (29 Dec 2026, a heading of two sentences): the letters may take it all, up to PHRASE_LS
    if (ls >= 0 && ls <= (near < PHRASE_NEAR ? PHRASE_LS : SPREAD_LS_MAX)) return { text: t, ls: em(ls) };
    const l = spreadLine(ps[k], 0, ps[k].words.length, w);
    return l ? { text: t, ls: em(l.ls), ws: em(l.ws) } : { text: t, short: true };
  });
  return { w, lines, full: true };
}

/**
 * Chooses box's width and its [data-fill="spread"] paragraphs' lines (see above); returns a cancel function.
 * always: fill them even while they are set left-aligned (the page justifies them once the answer is in, so until then
 * they read as plain left-aligned text, not justified text with wide gaps); otherwise only justified ones.
 */
export function fillSpread(box, { onFit = () => {}, always = false } = {}) {
  const paras = Array.from(box.querySelectorAll('[data-fill="spread"]'), (el) => ({ el, text: el.dataset.text || el.textContent, optional: el.hasAttribute('data-optional') }));
  const lead = paras.find((p) => !p.optional);
  if (!lead) return () => {};
  if (!always && getComputedStyle(lead.el).textAlign !== 'justify') { onFit(null); return () => {}; }
  // The box's own width, without the one an earlier answer set
  const keep = box.style.width;
  box.style.width = '';
  const W0 = box.getBoundingClientRect().width;
  box.style.width = keep;
  const sizes = paras.map((p) => getComputedStyle(p.el).fontSize).join(',');
  const key = `spread|${hash(paras.map((p) => p.text).join('|'))}|${W0.toFixed(1)}|${sizes}`;
  if (memo.has(key)) { onFit(memo.get(key)); return () => {}; }
  const onScreen = () => { const r = box.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };
  return slices(spreadSearch(paras, W0), (res) => { memo.set(key, res); onFit(res); }, onScreen);
}

/** Takes back everything a fill set on box (its width, letter spacing, sizes), e.g. before new words go in. */
export function clearFill(box) {
  apply(box, { width: '', paras: [], leads: [] });
}

/**
 * Runs fill (fillGroup, or fillCard) on root (with opts) once it is within a few screens (fonts in) and again on resize; returns the
 * cleanup. (Until 10 Dec 2026 within one screen, which left too little time on a slow laptop.)
 */
export function fillAll(root, opts, fill = fillGroup) {
  let t;
  let started = false;
  let gone = false;
  let stop = () => {};
  const run = () => {
    stop();
    if (gone) return;
    if (justMoved() && inSight(root)) hide(root);
    const was = filling;
    filling = root;
    waiting.delete(root);
    try { stop = fill(root, opts); } finally { filling = was; }
    if (!waiting.get(root)) show(root); // filled at once (or nothing to fill)
  };
  const start = () => { if (started) return; started = true; (document.fonts?.ready || Promise.resolve()).then(run); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => { if (e.isIntersecting) { start(); io.disconnect(); } }, { rootMargin: '300% 0px' }) : null;
  // On screen in a page just opened: now, before it is drawn (the callers run this in a layout effect)
  const opening = justMoved() && inSight(root);
  if (opening && document.fonts?.status !== 'loading') { started = true; io?.disconnect(); run(); }
  else if (opening) { hide(root); io?.disconnect(); start(); } // its typeface is still on its way: unseen until it is in
  else if (io) io.observe(root);
  else start();
  const refit = () => { if (!started) return; clearTimeout(t); t = setTimeout(run, 150); };
  // Only when the width changes (17 Dec 2026): on phones the address bar showing and hiding changes the window's height
  // at every turn of the scroll, and each time every paragraph was measured again in the middle of it
  let vw = window.innerWidth;
  const onResize = () => { if (window.innerWidth === vw) return; vw = window.innerWidth; refit(); };
  window.addEventListener('resize', onResize);
  // 12 Dec 2026: also when the space it sits in changes width without a resize (the Defence "Proven" cards narrow once
  // the paragraph above them has been filled), so it never keeps a width measured too early
  // A guard: at most 3 such refits in any 3 s, so a parent that follows the box's own width can never loop
  let lastW = null;
  let refits = [];
  const ro = 'ResizeObserver' in window && root.parentElement ? new ResizeObserver(([e]) => {
    const w = Math.round(e.contentRect.width);
    const now = performance.now();
    refits = refits.filter((x) => now - x < 3000);
    if (lastW !== null && w !== lastW && refits.length < 3) { refits.push(now); refit(); }
    lastW = w;
  }) : null;
  ro?.observe(root.parentElement);
  return () => { gone = true; clearTimeout(t); stop(); show(root); io?.disconnect(); ro?.disconnect(); window.removeEventListener('resize', onResize); };
}
