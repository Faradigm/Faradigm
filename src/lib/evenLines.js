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
// The narrowest change that works is kept; if none does, everything is left as it was. Blocks that are not justified
// (phones, where the site keeps text left-aligned) are left alone.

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

// Tried in order, nearest to "unchanged" first
const near = (from, step, n) => [from, ...Array.from({ length: n }, (_, i) => [from - (i + 1) * step, from + (i + 1) * step]).flat()];
const TRACK = near(0, 0.003, 10); // letter spacing, em
const SIZE = near(1, 0.01, 50).filter((k) => k >= 0.6 && k <= 1.5); // font size, x its own
const MIN = 0.9; // a paragraph's last line at least this full is justified
const LEAD_MIN = 0.985; // a lead line is sized until it is this full, so its word gaps barely stretch

function reset(el) {
  el.style.letterSpacing = '';
  el.style.fontSize = '';
  el.style.textAlignLast = '';
}

/** The first setting that gives el a full last line (and at least `lines` lines), applied; false if none does. */
function settle(el, values, set, lines, min = MIN) {
  for (const v of values) {
    set(v);
    const m = lastLine(el);
    if (m.lines >= lines && m.fill >= min && m.fill <= 1.001) { el.style.textAlignLast = 'justify'; return true; }
  }
  reset(el);
  return false;
}

export function fillGroup(box) {
  const paras = Array.from(box.querySelectorAll('[data-fill="tracking"]'));
  const leads = Array.from(box.querySelectorAll('[data-fill="size"]'));
  box.style.width = '';
  [...paras, ...leads].forEach(reset);
  const first = paras[0] || leads[0];
  if (!first || getComputedStyle(first).textAlign !== 'justify') return;
  // Lines only (no paragraph to set the width, e.g. the About promise panel): each fills the box as it is
  if (!paras.length) {
    leads.forEach((l) => { const base = parseFloat(getComputedStyle(l).fontSize); settle(l, SIZE, (k) => { l.style.fontSize = `${(base * k).toFixed(2)}px`; }, 1, LEAD_MIN); });
    return;
  }
  const w0 = box.getBoundingClientRect().width;
  for (let w = w0; w >= w0 * 0.65; w -= 2) {
    box.style.width = `${w}px`;
    if (paras.every((p) => settle(p, TRACK, (v) => { p.style.letterSpacing = `${v.toFixed(3)}em`; }, 2))) {
      leads.forEach((l) => {
        const base = parseFloat(getComputedStyle(l).fontSize);
        settle(l, SIZE, (k) => { l.style.fontSize = `${(base * k).toFixed(2)}px`; }, 1, LEAD_MIN);
      });
      return;
    }
    paras.forEach(reset);
  }
  box.style.width = '';
}

/** Runs fillGroup on root once it is near the screen (fonts in, when the browser is idle) and again on resize. */
export function fillAll(root) {
  let t;
  let started = false;
  const run = () => fillGroup(root);
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1));
  const start = () => { if (started) return; started = true; (document.fonts?.ready || Promise.resolve()).then(() => idle(run)); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => { if (e.isIntersecting) { start(); io.disconnect(); } }, { rootMargin: '100% 0px' }) : null;
  if (io) io.observe(root); else start();
  const onResize = () => { if (!started) return; clearTimeout(t); t = setTimeout(run, 150); };
  window.addEventListener('resize', onResize);
  return () => { clearTimeout(t); io?.disconnect(); window.removeEventListener('resize', onResize); };
}
