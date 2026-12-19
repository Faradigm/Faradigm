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
export function breaksHold(box) {
  return Array.from(box.querySelectorAll('[data-fill="breaks"]')).every((p) => {
    const n = p.querySelectorAll('br').length;
    return !n || lastLine(p).lines === n + 1;
  });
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
  return () => { gone = true; clearTimeout(t); stop(); io?.disconnect(); ro?.disconnect(); window.removeEventListener('resize', onResize); };
}
