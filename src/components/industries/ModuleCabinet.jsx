import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import useOverlay from '../../hooks/useOverlay.js';
import Button from '../ui/Button.jsx';
import { Wrap } from '../ui/Layout.jsx';
import { cn, prefersReducedMotion } from '../../lib/env.js';
import { ZOOM_HINT, ZOOM_HINT_MOUSE, ZOOM_HINT_TOUCH, ZOOM_IMG, clickZoom } from '../../lib/hoverZoom.js';
import './moduleCabinet.css';

const photoZoom = clickZoom(2); // click (or tap) the module photo to zoom in on that spot (17 Nov 2026)

// Industries · EV (16 Nov 2026, from the team's reference video "box_zoom_animation"): the four Power Converters
// shown as modules racked inside a charger cabinet, drawn in 3D with CSS (no canvas). Pick one from the list or on the
// cabinet: it slides out of the cabinet, then zooms in with its photo, key figures and a link to the Offering page.
// Esc, the backdrop or "Back in the cabinet" slides it home again. Styles: .mc-* in index.css.
//
// Per the team MOM of 13 Nov 2026 (no Maxwell "MXR" codes on show), modules are named by rating, not model code;
// add each one's FUPL code to `fupl` in data/industries.js when the team supplies it and it shows here.

const PULL_MS = 520; // how long the slide-out takes before the zoom opens

// Bays stacked from the top of the cabinet: the slim 2U units (60 kW) and the taller 3U units (50 kW) at their
// real proportions (front panels cut from each product's photo are 560 × 111 and 560 × 156; drawers are 240 wide).
const BAY_H = { 2: 48, 3: 67 };
const BAY_TOP = 108;
const BAY_GAP = 10;
const bays = (modules) => {
  let y = BAY_TOP;
  return modules.map((m) => {
    const h = BAY_H[m.u] || BAY_H[2];
    const at = { '--y': `${y / 15}rem`, '--h': `${h / 15}rem` };
    y += h + BAY_GAP;
    return at;
  });
};

/** One module drawer racked in the cabinet: its own front panel (from the product photo) and its sides for depth. */
function Drawer({ i, m, at, out, onPick }) {
  return (
    <div
      className={cn('mc-drawer', out && 'is-out')}
      data-slot={i}
      style={at}
      onClick={() => onPick(i)}
      title={m.name}
      aria-hidden="true"
    >
      <span className="mc-d-top" />
      <span className="mc-d-side mc-d-left" />
      <span className="mc-d-side mc-d-right" />
      <span className="mc-d-bottom" />
      <span className="mc-d-front" style={{ backgroundImage: `url(${m.front})` }} />
      <span className="mc-dot">{i + 1}</span>
    </div>
  );
}

/**
 * The zoomed module: photo on white, its rating, four figures, and where to see it in full. Drawn straight into <body>
 * (31 Dec 2026): inside the section, which is a layer of its own, the header and the CEO character lay over it.
 * On phones the photo keeps clear of the × and of the zoom hint, and where the screen is too short for all of it the
 * card scrolls under the ×, which stays put.
 */
function Zoom({ m, n, onClose, cta }) {
  const close = useRef(null);
  useOverlay(true);
  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div className="mc-zoom fixed inset-0 z-[90] grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="mc-zoom-title">
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="mc-backdrop absolute inset-0 cursor-default border-0 bg-brand-navy-deep/80" />
      <div data-theme="dark" className="mc-card relative w-full max-w-[920px] overflow-hidden rounded-[6px] bg-brand-navy text-white shadow-[0_40px_90px_-30px_rgba(0,0,0,.7)] ring-1 ring-white/10">
        <div className="grid max-h-[calc(100dvh-32px)] grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] overflow-y-auto overscroll-contain max-md:grid-cols-1">
        <div {...(m.img ? photoZoom : {})} className={cn('group/zoom relative grid place-items-center overflow-hidden bg-white p-[clamp(20px,3vw,36px)] max-md:px-14 max-md:pt-5 max-md:pb-14', m.img && 'cursor-zoom-in data-[zooming]:cursor-zoom-out')}>
          {m.img
            ? <img src={m.img} alt={`FaraDigm ${m.name} Power Converter module`} width="640" height="360" loading="lazy" decoding="async" className={`w-full max-w-[460px] object-contain mix-blend-multiply ${ZOOM_IMG}`} />
            : <span className="font-mono text-[11px] tracking-[.12em] text-muted uppercase">Photo to come</span>}
          {m.img && <span className={ZOOM_HINT}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-3.5"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5M11 8.5v5M8.5 11h5" /></svg><span className={ZOOM_HINT_MOUSE}>Click to zoom</span><span className={ZOOM_HINT_TOUCH}>Tap to zoom</span></span>}
        </div>
        <div className="grid content-start gap-5 p-[clamp(22px,3vw,36px)]">
          <p className="m-0 font-mono text-[11.5px] tracking-[.14em] text-[#5CC4F4] uppercase">Module {String(n).padStart(2, '0')} · Power Converter</p>
          <h3 id="mc-zoom-title" className="m-0 font-display text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight font-extrabold italic">{m.name}</h3>
          {m.fupl && <p className="-mt-3 mb-0 font-mono text-sm tracking-[.06em] text-white/70">{m.fupl}</p>}
          <dl className="m-0 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] bg-white/10">
            {m.figures.map(([k, v]) => (
              <div key={k} className="bg-brand-navy px-4 py-3 max-sm:px-3">
                <dt className="font-mono text-[10.5px] tracking-[.12em] text-white/60 uppercase max-sm:tracking-[.04em]">{k}</dt>
                <dd className="m-0 mt-1 text-[17px] font-semibold max-sm:text-[15px]">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button to={m.to} variant="accent" arrow className="max-sm:w-full">{cta}</Button>
            <button ref={close} type="button" onClick={onClose} className="min-h-12 cursor-pointer rounded-control border-2 border-white/30 bg-transparent px-5 text-[15px] font-semibold text-white transition-colors duration-200 hover:border-white max-sm:w-full">
              Back in the cabinet
            </button>
          </div>
        </div>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} className="absolute top-3 right-3 grid size-9 cursor-pointer place-items-center rounded-full border-0 bg-brand-navy-deep/70 text-xl leading-none text-white hover:bg-brand-navy-deep">×</button>
      </div>
    </div>,
    document.body,
  );
}

export default function ModuleCabinet({ modules, cta = 'VIEW IN OFFERING' }) {
  const [out, setOut] = useState(null); // the drawer pulled out of the cabinet
  const [zoom, setZoom] = useState(null); // the drawer shown zoomed in
  const timer = useRef(0);
  const back = useRef(null); // focus returns to the list button that opened it
  const at = bays(modules);

  useEffect(() => () => clearTimeout(timer.current), []);

  const pick = (i) => {
    clearTimeout(timer.current);
    back.current = document.querySelector(`[data-mc="${i}"]`);
    setZoom(null);
    setOut(i);
    timer.current = setTimeout(() => setZoom(i), prefersReducedMotion ? 0 : PULL_MS);
  };
  const close = () => {
    setZoom(null);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOut(null), prefersReducedMotion ? 0 : 140);
    back.current?.focus({ preventScroll: true });
  };

  return (
    <section data-theme="dark" aria-labelledby="mc-title" className="relative isolate overflow-hidden border-b border-[rgba(255,255,255,.12)] bg-brand-navy-deep py-[clamp(56px,7vw,96px)] text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(40%_60%_at_75%_50%,rgba(0,152,222,.22),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,32px_32px,32px_32px]" />
      <Wrap className="grid grid-cols-[minmax(0,380px)_minmax(0,1fr)] items-center gap-[clamp(32px,5vw,72px)] max-lg:grid-cols-1">
        <div>
          <p className="m-0 font-mono text-[11.5px] tracking-[.14em] text-[#5CC4F4] uppercase">Inside the charger</p>
          <h2 id="mc-title" className="mt-3 mb-0 font-display text-[clamp(2rem,3.6vw,2.9rem)] leading-[1.05] font-extrabold italic">Pick a module.</h2>
          <p className="mt-3 mb-0 max-w-[340px] text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.6] text-white/70">It slides out of the cabinet and zooms in.</p>
          <ol className="mt-7 mb-0 grid list-none gap-2.5 p-0">
            {modules.map((m, i) => (
              <li key={m.model}>
                <button
                  type="button"
                  data-mc={i}
                  aria-haspopup="dialog"
                  aria-pressed={out === i}
                  onClick={() => pick(i)}
                  onMouseEnter={() => out === null && document.querySelector(`.mc-drawer[data-slot="${i}"]`)?.classList.add('is-peek')}
                  onMouseLeave={() => document.querySelector(`.mc-drawer[data-slot="${i}"]`)?.classList.remove('is-peek')}
                  className={cn(
                    'group flex w-full cursor-pointer items-center gap-4 rounded-[4px] border px-4 py-3.5 text-left transition-colors duration-200',
                    out === i ? 'border-brand-cyan bg-brand-cyan text-white' : 'border-white/12 bg-white/[.04] text-white hover:border-brand-cyan/70 hover:bg-white/[.08]',
                  )}
                >
                  <span className={cn('grid size-7 shrink-0 place-items-center rounded-full font-mono text-xs', out === i ? 'bg-white text-brand-cyan' : 'bg-white/10 text-white')}>{i + 1}</span>
                  <span className="grid gap-0.5">
                    <b className="text-[15.5px] font-semibold">{m.name}</b>
                    <span className={cn('text-[13px]', out === i ? 'text-white/85' : 'text-white/55')}>{m.line}</span>
                  </span>
                  <span aria-hidden="true" className="ml-auto text-lg transition-transform duration-200 group-hover:translate-x-1">→</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* The cabinet, turned a little so its side and top show; the modules sit in its four bays */}
        <div className="mc-stage" aria-hidden="true">
          <div className="mc-turn">
            <div className="mc-cab">
              <span className="mc-face mc-front">
                <span className="mc-panel">
                  <span className="mc-screen"><b>DC OUT</b><i>READY</i></span>
                  <span className="mc-lamps"><b /><b /><b /></span>
                </span>
                {modules.map((m, i) => <span key={m.model} className="mc-bay" style={at[i]} />)}
                <span className="mc-vents" />
              </span>
              <span className="mc-face mc-side-r" />
              <span className="mc-face mc-side-l" />
              <span className="mc-face mc-top" />
              {modules.map((m, i) => <Drawer key={m.model} i={i} m={m} at={at[i]} out={out === i} onPick={pick} />)}
            </div>
            <span className="mc-floor" />
          </div>
        </div>
      </Wrap>

      {zoom !== null && <Zoom m={modules[zoom]} n={zoom + 1} onClose={close} cta={cta} />}
    </section>
  );
}
