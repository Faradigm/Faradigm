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
  if (res.none || (!res.width && !(res.paras || []).some(Boolean) && !(res.leads || []).some(Boolean))) return;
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

/**
 * Runs `gen` in slices while the browser is idle, then done(result). Returns a cancel function.
 * 10 Dec 2026: on a busy page (the hero film, the walking CEO) a slower laptop is rarely idle, and with a slice forced
 * only once a second the search took up to 6 s, so visitors saw the plain text first. A slice is now forced after
 * 120 ms without an idle moment, or 32 ms while the text is on screen (urgent()), so what the visitor is looking at
 * comes out even first; 8 ms long: under half a frame, so animations still don't stutter.
 */
function slices(gen, done, urgent = () => false) {
  let stopped = false;
  let id;
  const idle = typeof window.requestIdleCallback === 'function';
  const next = () => { id = idle ? window.requestIdleCallback(run, { timeout: urgent() ? 32 : 120 }) : setTimeout(run, 16); };
  function run(deadline) {
    if (stopped) return;
    // The idle moment's own length (up to 50 ms when nothing else is going on); 8 ms when it had to be forced
    const until = performance.now() + (deadline && !deadline.didTimeout ? Math.max(1, deadline.timeRemaining() - 1) : 8);
    let r;
    do r = gen.next(); while (!r.done && performance.now() < until);
    if (r.done) done(r.value);
    else next();
  }
  next();
  return () => {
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

/** For every width lo–hi (px): the letter spacing that fills el's last line (MIN, 2 lines or more) with the narrowest
 * widest word gap, as a Map width → { ls, gap }. A generator that pauses after every width. */
function* widthTable(el, beside, lo, hi) {
  const { c, list } = holder(el, beside);
  const out = new Map();
  try {
    for (let w = lo; w <= hi; w++) {
      c.style.width = `${w}px`;
      let best = null;
      for (const x of list) {
        const m = lastLine(x);
        if (m.lines < 2 || m.fill < MIN || m.fill > 1.001) continue;
        x.style.textAlignLast = 'justify';
        const g = widestGap(x);
        x.style.textAlignLast = '';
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
  grid.style.gridTemplateColumns = inline;
  if (cols !== 2) { fallback(); return () => stop(); }
  const cs = getComputedStyle(card);
  const extra = ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((s, k) => s + (parseFloat(cs[k]) || 0), 0);
  const H = (grid.clientWidth - parseFloat(gs.paddingLeft) - parseFloat(gs.paddingRight) - (parseFloat(gs.columnGap) || 0)) / 2 - extra;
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
  const run = () => { stop(); if (!gone) stop = fill(root, opts); };
  const start = () => { if (started) return; started = true; (document.fonts?.ready || Promise.resolve()).then(run); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => { if (e.isIntersecting) { start(); io.disconnect(); } }, { rootMargin: '300% 0px' }) : null;
  if (io) io.observe(root); else start();
  const onResize = () => { if (!started) return; clearTimeout(t); t = setTimeout(run, 150); };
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
    if (lastW !== null && w !== lastW && refits.length < 3) { refits.push(now); onResize(); }
    lastW = w;
  }) : null;
  ro?.observe(root.parentElement);
  return () => { gone = true; clearTimeout(t); stop(); io?.disconnect(); ro?.disconnect(); window.removeEventListener('resize', onResize); };
}
