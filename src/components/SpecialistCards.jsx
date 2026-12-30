import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { optimize } from '../lib/catalog.js';
import { cn, hasIntersectionObserver, prefersReducedMotion } from '../lib/env.js';
import { uiScale } from '../lib/uiScale.js';
import { cardLines, slices } from '../lib/evenLines.js';

// Our DC Specialists (About, 20 Nov 2026, after the team's reference). 27 Nov 2026: each person is their photo, whole
// and clean in the shape the team's photos are taken in (landscape 3:2, see cardPhoto below), with the name, role and
// bio set straight on the page under it (no card or panel behind them), always on show. No hover effects (the cards
// used to lift, tilt, zoom the photo and open the bio on hover).
//
// While every card fits the width they stand still, centred. Once they do not (more members, or a phone) the row
// becomes an endless loop: it glides from right to left, pauses under the pointer, and can be dragged either way
// (mouse or touch); ‹ › (over the cards at the left and right) move it one card. With reduced motion it does not glide, but can still be dragged.

const SPEED = 36; // px a second
const GAP = 36;

// 27 Nov 2026: the cards take the shape the team's photos are taken in (landscape 3:2), so each photo shows whole.
// Cloudinary sends it at 840 px wide (twice the card, for sharp screens); a photo of another shape is cut to 3:2
// around the face. Bundled photos (the portraits of Amit Raje and Arati Nath) are fitted by object-cover, kept to
// the face.
const cardPhoto = (url) =>
  url && url.startsWith('https://res.cloudinary.com/') ? url.replace('/image/upload/', '/image/upload/f_auto,q_auto,c_fill,g_face,ar_3:2,w_840/') : optimize(url, 840);

// 30 Dec 2026 ("make all the text alignment even of all team members"): on every screen each bio runs edge to edge, as wide
// as its photo, the last line too. All the bios are fitted together (lib/evenLines.js cardLines), so their sizes stay as
// near each other as their words allow; before, laptops showed them ragged, and phones fitted each one on its own.
const BIO_SIZE = { lo: 0.9, hi: 1.12, narrow: 1 }; // x the bio's own size; never narrower than the photo

// The bios come from the admin with line breaks typed into them, one in the middle of a word ("well-" / "engineered")
const tidy = (bio) => (bio || '').replace(/(\S)-[ \t]*\r?\n\s*/g, '$1-').replace(/\s+/g, ' ').trim();

/** All the bios at once; if one of them can't be filled (a very short one, say), each on its own, that one left plain. */
function* fitBios(items, w) {
  const all = yield* cardLines(items, w, BIO_SIZE);
  if (all) return all.res;
  const res = [];
  for (const it of items) res.push((yield* cardLines([it], w, BIO_SIZE))?.res[0] || null);
  return res;
}

/** The fit for every bio in list: { w, bios, by: Map(bio → { k, lines }) }, or null until it is in. */
function useBioFit(list, bios) {
  const [w, setW] = useState(0);
  const [fit, setFit] = useState(null);
  useLayoutEffect(() => {
    const box = list.current?.querySelector('[data-bio]');
    if (!box) return undefined;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(box);
    return () => ro.disconnect();
  }, [list, bios]);
  useEffect(() => {
    if (!w) return undefined;
    let stop = () => {};
    let gone = false;
    (document.fonts?.ready || Promise.resolve()).then(() => {
      if (gone) return;
      const items = Array.from(list.current.querySelectorAll('[data-bio] > p'), (el, i) => ({ el, text: bios[i], fs0: parseFloat(getComputedStyle(el.parentElement).fontSize), lo: BIO_SIZE.lo, hi: BIO_SIZE.hi }));
      stop = slices(fitBios(items, Math.floor(w)), (res) => setFit({ w, bios, by: new Map(bios.map((b, i) => [b, res[i]])) }), () => true);
    });
    return () => { gone = true; stop(); };
  }, [list, bios, w]);
  return fit && fit.w === w && fit.bios === bios ? fit : null;
}

const lineStyle = (l) => ({ display: 'block', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-word', letterSpacing: l.ls, wordSpacing: l.ws });

/** A bio: its fitted lines, one line spacing (px) for all the bios whatever their size; unseen (its room held) for the moment they take; plain if it can't be filled. */
function Bio({ text, fit }) {
  const f = fit?.by.get(text);
  return (
    <div data-bio="" className="mt-3 text-[15.5px] leading-[1.65em]">
      <p data-no-even="" data-even-wait={fit ? undefined : ''} style={f ? { fontSize: `${f.k}em` } : undefined} className="m-0 leading-[inherit] font-medium text-ink hyphens-none! text-left!">
        {f ? f.lines.map((l, i) => <span key={i} data-even-line="" style={lineStyle(l)}>{l.text}{i < f.lines.length - 1 && ' '}</span>) : text}
      </p>
    </div>
  );
}

function Card({ p, copy, fit }) {
  return (
    <li aria-hidden={copy || undefined} className="w-[clamp(280px,28vw,380px)] shrink-0">
      {/* The photo, whole and clean. 8 Dec 2026: a hairline border (the ring it had is a box-shadow, which the site turns
          off), so the white-ground photos keep their edge on the white band */}
      <div className="relative aspect-[3/2] overflow-hidden rounded-md border border-line bg-[#E9EBF1]">
        <img
          src={cardPhoto(p.image)}
          alt={copy ? '' : p.name}
          loading="lazy"
          decoding="async"
          draggable="false"
          width="380"
          height="253"
          className="absolute inset-0 size-full object-cover object-[50%_22%]"
        />
      </div>
      {/* Under it, straight on the page (no box): a short cyan line, the name, the role and the bio, always on show.
          The bio is in the page's main ink colour, not the grey of side notes, so it reads clearly (27 Nov 2026) */}
      <div className="pt-5">
        <span aria-hidden="true" className="block h-[3px] w-10 bg-brand-cyan" />
        <h3 className="mt-3.5 mb-0 font-display text-[1.4rem] leading-tight font-extrabold tracking-[-.01em] text-heading not-italic">{p.name}</h3>
        {/* text-left!: the About page justifies its paragraphs. The cyan is set directly: .text-brand-cyan in
            index.css follows the theme instead */}
        {p.role && <p className="mt-1.5 mb-0 font-mono text-[11.5px] leading-[1.5] font-semibold tracking-[.14em] text-[#0073AE] uppercase text-left!">{p.role}</p>}
        {p.bio && <Bio text={p.bio} fit={fit} />}
      </div>
    </li>
  );
}

export default function SpecialistCards({ team: people }) {
  const team = useMemo(() => people.map((p) => ({ ...p, bio: tidy(p.bio) })), [people]);
  const bios = useMemo(() => team.map((p) => p.bio).filter(Boolean), [team]);
  const viewport = useRef(null);
  const first = useRef(null);
  const track = useRef(null);
  const [loop, setLoop] = useState(false);
  const fit = useBioFit(first, bios);

  // Loop only when one set of cards is wider than the room for it
  useLayoutEffect(() => {
    const vp = viewport.current;
    if (!vp) return undefined;
    const check = () => setLoop(first.current.scrollWidth > vp.clientWidth);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(vp);
    return () => ro.disconnect();
  }, [team.length]);

  // The glide and the drag: one offset x, kept within one set's width so the copy takes over seamlessly
  useEffect(() => {
    if (!loop) return undefined;
    const vp = viewport.current;
    const el = track.current;
    // 17 Dec 2026 (lag on phones): the glide is one browser animation of the track (0 to one set's width to the left, for
    // ever) that runs without any script; the drag and ‹ › just move its clock. It was redrawn by script on every frame.
    let glide = null;
    let raf = 0; // the ‹ › step, while it runs
    let onScreen = !hasIntersectionObserver;
    let hover = false;
    let drag = null; // { id, startX, startOffset, moved }
    // One set's width, measured when it changes: reading it on every frame made the browser redo the layout each time
    let span = 0;
    const wrap = (v) => ((v % span) - span) % span;
    // The offset (px, 0 to -span) is the glide's clock: SPEED px for every second of it
    const getX = () => (glide ? wrap((-(glide.currentTime || 0) / 1000) * SPEED) : 0);
    const setX = (v) => { glide.currentTime = (-wrap(v) / SPEED) * 1000; };
    // The glide runs only while the row is on screen, not under the mouse, in a drag or during a ‹ › step
    const sync = () => { if (onScreen && !hover && !drag && !raf && !prefersReducedMotion) glide.play(); else glide.pause(); };
    const measure = () => {
      const now = first.current.scrollWidth + GAP * uiScale();
      if (glide && Math.abs(now - span) < 0.5) return;
      const x = getX();
      span = now;
      glide?.cancel();
      glide = el.animate([{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${-span}px,0,0)` }], { duration: (span / SPEED) * 1000, iterations: Infinity });
      setX(x);
      sync();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(first.current);
    const io = hasIntersectionObserver ? new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }, { rootMargin: '100px 0px' }) : null;
    io?.observe(vp);

    const down = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      cancelAnimationFrame(raf);
      raf = 0;
      drag = { id: e.pointerId, startX: e.clientX, startOffset: getX(), moved: false };
      sync();
      vp.setPointerCapture?.(e.pointerId);
      vp.dataset.dragging = '';
    };
    const move = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.startX;
      if (Math.abs(dx) > 4) drag.moved = true;
      setX(drag.startOffset + dx);
    };
    const up = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      vp.releasePointerCapture?.(e.pointerId);
      delete vp.dataset.dragging;
      drag = null;
      sync();
    };
    const enter = (e) => { if (e.pointerType === 'mouse') { hover = true; sync(); } };
    const leave = () => { hover = false; sync(); };
    const nudge = (e) => {
      const dir = Number(e.detail);
      const step = first.current.firstElementChild.getBoundingClientRect().width + GAP * uiScale();
      // One card over, in half a second, easing out (a press during a step carries on from where the row is)
      cancelAnimationFrame(raf);
      const from = getX();
      const t0 = performance.now();
      const slide = (now) => {
        const p = prefersReducedMotion ? 1 : Math.min(1, Math.max(0, now - t0) / 500);
        setX(from - dir * step * (1 - (1 - p) ** 3));
        raf = p < 1 ? requestAnimationFrame(slide) : 0;
        if (!raf) sync();
      };
      raf = requestAnimationFrame(slide);
      sync();
    };
    vp.addEventListener('pointerdown', down);
    vp.addEventListener('pointermove', move);
    vp.addEventListener('pointerup', up);
    vp.addEventListener('pointercancel', up);
    vp.addEventListener('pointerenter', enter);
    vp.addEventListener('pointerleave', leave);
    vp.addEventListener('specialists-nudge', nudge);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      ro.disconnect();
      vp.removeEventListener('pointerdown', down);
      vp.removeEventListener('pointermove', move);
      vp.removeEventListener('pointerup', up);
      vp.removeEventListener('pointercancel', up);
      vp.removeEventListener('pointerenter', enter);
      vp.removeEventListener('pointerleave', leave);
      vp.removeEventListener('specialists-nudge', nudge);
      glide?.cancel();
    };
  }, [loop, team.length]);

  const nudge = (dir) => viewport.current?.dispatchEvent(new CustomEvent('specialists-nudge', { detail: dir }));
  // 4 Dec 2026: the arrows sit over the cards at the left and right edges, level with the middle of the photos (the
  // viewport's 8px top padding plus half a photo: a card is clamp(280px,28vw,380px) wide and its photo 3:2), white
  // on the photos; the "Drag or use the arrows" line under the row is gone
  const arrow = 'absolute top-[calc(8px+clamp(280px,28vw,380px)/3)] z-10 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-white pb-0.5 text-[26px] leading-none text-heading transition-colors duration-200 hover:border-brand-navy hover:bg-brand-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan max-sm:size-10';

  return (
    <div className="relative">
      <div
        ref={viewport}
        role="region"
        aria-label="Our DC Specialists"
        className={cn(
          'overflow-hidden py-2',
          // 30 Dec 2026: on phones the row runs to the screen's edges with no fade: the fade lay over the first letters of
          // the card in view, even at rest
          loop && 'max-sm:-mx-[18px] max-sm:[mask-image:none] cursor-grab touch-pan-y select-none data-[dragging]:cursor-grabbing [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]',
        )}
      >
        <div ref={track} className={cn('flex w-max will-change-transform', loop ? 'max-sm:pl-[18px]' : 'mx-auto')} style={{ gap: `${GAP / 15}rem` }}>
          <ul ref={first} className="m-0 flex list-none p-0" style={{ gap: `${GAP / 15}rem` }}>
            {team.map((p) => <Card key={p.id || p.name} p={p} fit={fit} />)}
          </ul>
          {/* The second copy is only there for the loop */}
          {loop && (
            <ul aria-hidden="true" className="m-0 flex list-none p-0" style={{ gap: `${GAP / 15}rem` }}>
              {team.map((p) => <Card key={`${p.id || p.name}-2`} p={p} fit={fit} copy />)}
            </ul>
          )}
        </div>
      </div>
      {loop && (
        <>
          <button type="button" aria-label="Previous specialist" onClick={() => nudge(-1)} className={cn(arrow, 'left-3 max-sm:left-2')}>‹</button>
          <button type="button" aria-label="Next specialist" onClick={() => nudge(1)} className={cn(arrow, 'right-3 max-sm:right-2')}>›</button>
        </>
      )}
    </div>
  );
}
