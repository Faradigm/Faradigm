import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import Rail from '../components/ui/Rail.jsx';
import { Section, WideWrap, titleClass } from '../components/ui/Layout.jsx';
import { site } from '../data/content.js';
import useSeo from '../lib/seo.js';
import useOverlay from '../hooks/useOverlay.js';
import { cn } from '../lib/env.js';
import { CARD_W, photoUrl, useCatalog, useCatalogStatus } from '../lib/catalog.js';
import { gsap, useGSAP, MOTION } from '../lib/motion.js';
import { FILTERS, menuPicks } from '../data/offeringFilters.js';
import { track } from '../lib/track.js';
import FlywheelTeaser from '../components/offering/FlywheelTeaser.jsx';
import RangeShowcase from '../components/offering/RangeShowcase.jsx';
import { EVT_CARD } from '../data/evTrolley.js';
import { UC_CARDS, UC_CUSTOM } from '../data/ultracaps.js';
import { uiScale } from '../lib/uiScale.js';

// /products, the Offering page, built from the high-fidelity wireframe (docs/page-wireframes/products.html) with the
// team's product replies of 24 Oct 2026 (docs/products-content-preview):
// 01 hero with two figures, 02 the BESS / Power Converters / Ultracapacitors / Flywheel / EV Trolley tiles (?type=bess|pcs|uc|fw|evt; Flywheel
// is a "coming soon" teaser, components/offering/FlywheelTeaser.jsx, shown in place of 03–06), 03 filters, 04 count + sort + grid / list +
// shortlist + chips, 05 cards (8 a page, then the custom configuration card), 06 pages, 07 closing band.
// ?product=MXR200050B&from=Industries opens on that product: its page turned to and its card outlined.

const enquire = (name) => `/contact?product=${encodeURIComponent(name)}`;

// ---- the products: each card comes from the product's "Offering card" in the admin ---------------------------

const figure = (s) => Number(String(s).match(/[\d.]+/)?.[0]) || 0;

/** A published product with an Offering card -> a card. BESS products have no efficiency bar. */
function toCard(p) {
  const o = p.offering;
  return {
    key: p.slug,
    tab: o.range,
    model: p.model,
    img: p.image ? photoUrl(p, CARD_W) : '',
    badge: o.badge || (o.range === 'bess' ? 'BESS' : ''),
    power: o.power || 0,
    effV: figure(o.efficiency),
    rating: o.rating,
    line: o.line || p.sub,
    bar: o.efficiency ? { label: 'Efficiency', text: o.efficiency, value: figure(o.efficiency) } : null,
    to: `/products/${p.slug}`,
    tags: o.tags || {},
  };
}

// The two product types (the hero tiles), named by product (4 Nov 2026; were C&I and EV, as on the Industries page): BESS and Power
// Converter offerings. Defence Equipment is out. `photo` is a catalogue model whose photo stands for the type.
const TABS = [
  { id: 'bess', name: 'BESS', desc: 'Battery energy storage systems for C&I sites, air and liquid cooled.', img: '/products/card/bess-125kw.webp?v=3' },
  { id: 'pcs', name: 'Power Converters', desc: 'AC-DC, DC-DC and bidirectional modules for EV charging.', photo: 'mxc150050b' },
  // 17 Nov 2026: the third type, from the team's "Offerings · UltraCapacitors" content (the SkelMod 102V 88F datasheet)
  // 21 Nov 2026: the team's six ultracapacitor products (data/ultracaps.js) replace the catalogue's SkelMod card here
  { id: 'uc', name: 'Ultracapacitors', desc: 'Short-duration power for peak support, backup and engine starting, in boxes, bank assemblies, modules and units.', img: '/products/uc/kranking-24dg72-440.webp' },
  // 19 Nov 2026: the fourth type, a teaser with no products yet (`soon`): picking it shows FlywheelTeaser instead of the list
  // The tile is at most 150 px wide, so it gets the 300 px copy (11 KB); the teaser shows the 400 px one
  { id: 'fw', name: 'Flywheel', desc: 'Flywheel energy storage, coming soon.', img: '/range/flywheel-300.webp', soon: true },
  // 21 Nov 2026: the fifth type, the Electric Utility Trolley (data/evTrolley.js; its card is not from the admin)
  // Its render has a pale blue studio backdrop, not white, so on the tile its edges fade into the photo panel (`fade`)
  { id: 'evt', name: 'EV Trolley', desc: 'Battery-operated utility trolleys for moving materials on the shop floor.', img: '/products/ev-trolley/trolley-render-600.webp', fade: true },
];
const SORTS = [['default', 'Default'], ['power', 'Power'], ['eff', 'Eff.'], ['az', 'A–Z']];
// The EV Trolley tab sorts by range instead of power and efficiency (no Load sort: the load figure is off its card)
const SORTS_BY_TAB = {
  evt: [['default', 'Default'], ['range', 'Range'], ['az', 'A–Z']],
  uc: [['default', 'Default'], ['power', 'Voltage'], ['energy', 'Energy'], ['az', 'A–Z']], // power holds the volts for these cards
};
/** Does the card sit under this option? A card's tag may be one value or, for the EV Trolley, several. */
const hasTag = (c, group, label) => [].concat(c.tags[group] ?? []).includes(label);
// 11 products a page; the custom configuration card fills the twelfth cell, so every page ends on "Request a Custom Quote"
// and a full page fills its rows exactly at 6, 4, 3 or 2 cards a row
const PER_PAGE = 11;

// ---- 03–05 The cards ---------------------------------------------------------------------------------------------

/**
 * A product card in the site's card style (a cyan line runs across the top on hover, the photo on white): the type
 * badge and a shortlist heart over the photo, then the model, the headline figure, one line, the efficiency bar (EV),
 * and Details + Enquire. `list` lays it out as a row. `hl` outlines it, tagged with where the visitor came from.
 */
function Card({ c, saved, onSave, list, hl, from }) {
  return (
    <li
      id={hl ? 'offering-hl' : undefined}
      data-m="card"
      className={cn(
        'hl-box group relative flex min-w-0 overflow-hidden border before:absolute before:top-0 before:left-0 before:z-[1] before:h-1 before:w-0 before:bg-brand-cyan before:transition-[width] before:duration-[450ms] before:ease-[cubic-bezier(.2,.7,.2,1)] hover:border-brand-cyan hover:before:w-full',
        list ? 'flex-row max-sm:flex-col' : 'flex-col',
        hl && 'border-brand-cyan outline-3 outline-offset-2 outline-brand-cyan',
      )}
    >
      <span className={cn('relative block shrink-0 overflow-hidden bg-white', list ? 'w-[200px] border-r max-sm:w-full max-sm:border-r-0 max-sm:border-b' : 'border-b')}>
        <span className="absolute top-3 left-3 z-[1] bg-brand-navy px-2 py-1 font-mono text-[10.5px] tracking-[.12em] text-white uppercase">{c.badge}</span>
        {hl && <span className="absolute bottom-3 left-3 z-[1] bg-brand-cyan px-2 py-1 font-mono text-[10.5px] tracking-[.12em] text-white uppercase">From {from}</span>}
        {c.img
          // BESS cabinets are cut-outs (no backdrop): a little more room and a soft shadow under them so the light
          // grey cabinet stands off the white card
          ? <img src={c.img} alt={c.model} width="640" height="360" loading="lazy" decoding="async" className={cn(
              'w-full object-contain',
              // BESS cabinets stand tall, so their photo gets a taller frame than the wide converter photos
              c.tab === 'bess'
                ? cn('drop-shadow-[0_8px_12px_rgba(3,2,47,.18)]', list ? 'h-full max-h-[210px] min-h-[180px] px-4 py-3' : 'aspect-[4/3] px-4 pt-4 pb-3')
                // The trolley render has its own light studio backdrop, so it fills the frame
                : c.tab === 'evt' ? cn('object-cover', list ? 'h-full max-h-[170px] min-h-[150px]' : 'aspect-[4/3]')
                : list ? 'h-full max-h-[160px] min-h-[130px] p-3' : 'aspect-[16/9] p-2',
            )} />
          : <span className={cn('grid w-full place-items-center bg-surface-alt font-mono text-[11px] tracking-[.12em] text-muted uppercase', list ? 'h-full min-h-[150px]' : 'aspect-[16/9]')}>Photo to come</span>}
      </span>
      <div className={cn('flex min-w-0 flex-1 flex-col p-4', list && 'sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-6')}>
        <div className="min-w-0">
          {/* Left-aligned: the card inherits the site's justified text, which stretched two-line names ("Faradigm
              24PP-20 Ultra-...") into wide gaps; headings are never stretched (index.css) */}
          <h3 data-phone-full="" className="m-0 min-w-0 text-left text-[1rem] [overflow-wrap:anywhere]">{c.model}</h3>
          {c.rating && <b className="mt-1.5 block font-display text-[1.25rem] leading-tight font-extrabold text-heading italic">{c.rating}</b>}
          <p className="mt-1 mb-0 text-[13px] leading-[19px] text-muted">{c.line}</p>
          {c.bar && (
            <span className="mt-3 flex items-center gap-3 font-mono text-xs tracking-[.04em] text-muted">
              {c.bar.label}
              <span className="relative h-1 flex-1 overflow-hidden bg-surface-highlight">
                <i data-m="bar" className="absolute inset-y-0 left-0 bg-brand-cyan" style={{ width: `${c.bar.value}%` }} />
              </span>
              <b className="font-medium text-heading">{c.bar.text}</b>
            </span>
          )}
        </div>
        <div className={cn('mt-auto flex items-center gap-5 pt-4 font-mono text-[11px] tracking-[.08em] uppercase', list && 'sm:self-end sm:pt-0')}>
          {c.to && <Link to={c.to} className="font-medium text-link no-underline after:absolute after:inset-0 after:content-[''] hover:underline">Details →</Link>}
          <Link to={enquire(c.model)} className="relative z-[2] text-muted underline underline-offset-[3px] hover:text-accent">Enquire</Link>
        </div>
      </div>
      {/* Shortlist: kept in this browser only */}
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? `Remove ${c.model} from your shortlist` : `Add ${c.model} to your shortlist`}
        onClick={() => onSave(c.key)}
        className={cn('absolute top-3 z-[3] grid size-8 cursor-pointer place-items-center rounded-control border text-[15px] leading-none transition-[background-color,color,border-color] duration-200', list ? 'left-[160px] max-sm:right-3 max-sm:left-auto' : 'right-3', saved ? 'border-brand-red bg-brand-red text-white' : 'bg-surface-raised text-muted hover:border-brand-red hover:text-brand-red')}
      >
        {saved ? '♥' : '♡'}
      </button>
    </li>
  );
}

/**
 * One or two products on show (a filter such as 50 kW, or a short range): each is the main thing on the page (team
 * review, 5 Dec 2026: "if clicking 50 kW, the product should be the main character").
 * Redrawn the same day ("too big, not professional"): a compact horizontal card, about a third of the first one's
 * height. The photo sits in a framed panel on the left; on the right, the model, its headline figure, a small spec
 * table and one clear button. Nothing is said twice: the one-line summary and the spec equal to the headline figure
 * are left out, because the spec table already carries them. `wide` (a single product) lays the details out in two
 * zones, specs on the left and the actions on the right, centred in the card's height, so the full-width card stays low.
 */
function FeatureCard({ c, saved, onSave, hl, from, wide, filtered }) {
  // Its filter values first, in the filter panel's order (Output Power, System Capacity...), then the rest
  const order = (FILTERS[c.tab] || []).map((g) => g.title);
  const rank = (k) => (order.includes(k) ? order.indexOf(k) : order.length);
  const specs = Object.entries(c.tags || {})
    .map(([k, v]) => [k, [].concat(v).filter(Boolean).join(', ')])
    .filter(([, v]) => v && v !== c.rating)
    .sort((a, b) => rank(a[0]) - rank(b[0]));
  const photoH = 'h-[clamp(190px,15vw,230px)]';
  return (
    <li
      id={hl ? 'offering-hl' : undefined}
      data-m="card"
      className={cn(
        'hl-box group relative grid min-w-0 overflow-hidden border before:absolute before:top-0 before:left-0 before:z-[1] before:h-1 before:w-0 before:bg-brand-cyan before:transition-[width] before:duration-[450ms] before:ease-[cubic-bezier(.2,.7,.2,1)] hover:border-brand-cyan hover:before:w-full',
        'sm:grid-cols-[clamp(160px,14vw,210px)_minmax(0,1fr)]',
        hl && 'border-brand-cyan outline-3 outline-offset-2 outline-brand-cyan',
      )}
    >
      <span className="relative grid place-items-center overflow-hidden border-b bg-white sm:border-r sm:border-b-0">
        <span className="absolute top-2.5 left-2.5 z-[1] bg-brand-navy px-1.5 py-0.5 font-mono text-[10px] tracking-[.12em] text-white uppercase">{c.badge}</span>
        {hl && <span className="absolute bottom-2.5 left-2.5 z-[1] bg-brand-cyan px-1.5 py-0.5 font-mono text-[10px] tracking-[.12em] text-white uppercase">From {from}</span>}
        {c.img
          ? <img src={c.img} alt={c.model} width="640" height="360" loading="lazy" decoding="async" className={cn('block w-full', c.tab === 'evt' ? 'h-full min-h-[190px] object-cover' : c.tab === 'bess'
              // 10 Dec 2026, on request ("the product is important, size should be increased"): the BESS cabinets get
              // a taller frame and less padding, so the cabinet fills the card's left side
              ? 'h-[clamp(260px,21vw,330px)] object-contain px-2 pt-8 pb-2'
              : cn(photoH, 'object-contain px-4 pt-9 pb-4'), c.tab === 'bess' && 'drop-shadow-[0_6px_10px_rgba(3,2,47,.16)]')} />
          : <span className={cn('grid w-full place-items-center bg-surface-alt font-mono text-[11px] tracking-[.12em] text-muted uppercase', photoH)}>Photo to come</span>}
      </span>
      <div className={cn('flex min-w-0 flex-col p-[clamp(16px,1.7vw,24px)]', wide && 'lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:content-center lg:items-center lg:gap-x-10')}>
        <div className="min-w-0">
          <div className="pr-10">
            {filtered && <span className="mb-1 block font-mono text-[10.5px] tracking-[.14em] text-link uppercase">Matches your filters</span>}
            <h3 data-phone-full="" className="m-0 min-w-0 text-left text-[1.05rem] leading-snug [overflow-wrap:anywhere]">{c.model}</h3>
          </div>
          {c.rating && <b className="mt-1 block font-display text-[clamp(1.4rem,1.8vw,1.75rem)] leading-tight font-extrabold text-heading italic">{c.rating}</b>}
          {specs.length > 0
            ? (
              <dl className="m-0 mt-3 grid max-w-[620px] grid-cols-[repeat(auto-fill,minmax(118px,1fr))] gap-x-5 gap-y-2.5 border-t pt-3">
                {specs.map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="font-mono text-[10px] tracking-[.1em] text-muted uppercase">{k}</dt>
                    <dd className="m-0 mt-0.5 text-left text-[13.5px] leading-snug font-semibold text-heading">{v}</dd>
                  </div>
                ))}
              </dl>
            )
            : <p className="mt-1.5 mb-0 text-[13.5px] leading-[1.5] text-muted">{c.line}</p>}
          {c.bar && (
            <span className="mt-3 flex max-w-[620px] items-center gap-3 font-mono text-xs tracking-[.04em] text-muted">
              {c.bar.label}
              <span className="relative h-1 flex-1 overflow-hidden bg-surface-highlight">
                <i data-m="bar" className="absolute inset-y-0 left-0 bg-brand-cyan" style={{ width: `${c.bar.value}%` }} />
              </span>
              <b className="font-medium text-heading">{c.bar.text}</b>
            </span>
          )}
        </div>
        <div className={cn('mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-4', wide && 'lg:mt-0 lg:pt-0')}>
          {c.to && <Button to={c.to} variant="primary" arrow className="min-h-10 px-4 text-[14px] max-sm:w-full">View details</Button>}
          <Link to={enquire(c.model)} className="relative z-[2] font-mono text-[11px] tracking-[.08em] text-muted uppercase underline underline-offset-[3px] hover:text-accent">Enquire</Link>
        </div>
      </div>
      {/* Shortlist: kept in this browser only */}
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? `Remove ${c.model} from your shortlist` : `Add ${c.model} to your shortlist`}
        onClick={() => onSave(c.key)}
        className={cn('absolute top-3 right-3 z-[3] grid size-8 cursor-pointer place-items-center rounded-control border text-[15px] leading-none transition-[background-color,color,border-color] duration-200', saved ? 'border-brand-red bg-brand-red text-white' : 'bg-surface-raised text-muted hover:border-brand-red hover:text-brand-red')}
      >
        {saved ? '♥' : '♡'}
      </button>
    </li>
  );
}

/**
 * The custom-quote offer when the products don't fill a page (5 Dec 2026, same review): a quiet strip across the list
 * under them, light with a cyan edge and an outlined button, so it is there to find but never outweighs a product.
 * (It used to be the navy card, widened to fill the rest of the last row: beside one 50 kW product it took three
 * columns and drew the eye away from the product.)
 */
/** One string, so the phone text fit (PhoneEven.jsx) can set its lines. */
const customNote = (tab) => `${tab === 'uc' ? 'Tell us your voltage, energy and discharge profile.' : 'Tell us about your operations.'} We’ll recommend the perfect configuration.`;

function CustomStrip({ tab }) {
  return (
    <li data-m="card" className="col-span-full flex min-w-0 flex-wrap items-center justify-between gap-x-8 gap-y-4 border border-l-4 border-l-brand-cyan bg-surface-alt px-[clamp(18px,2.2vw,28px)] py-5">
      <div className="min-w-0">
        <span className="font-mono text-[11px] tracking-[.14em] text-link uppercase">Built to your requirement</span>
        <h3 data-phone-phrases="0.8" className="mt-1.5 mb-0 text-[1.05rem] leading-snug italic">Have a unique requirement? Let’s customize it for you.</h3>
        <p data-phone-full="" className="mt-1 mb-0 text-[13.5px] leading-normal text-muted">{customNote(tab)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 max-sm:w-full">
        <Button to={tab === 'uc' ? UC_CUSTOM : enquire('Custom configuration')} variant="secondary" arrow className="whitespace-nowrap max-sm:w-full max-sm:px-3">Request a Custom Quote</Button>
        <span className="font-mono text-[11px] tracking-[.08em] text-muted">No obligation</span>
      </div>
    </li>
  );
}

/** The last cell of a full page of 11 products: a custom configuration, so the page ends on "Request a Custom Quote". */
function CustomCard({ list, tab }) {
  return (
    <li data-m="card" data-theme="dark" className={cn('flex min-w-0 justify-between gap-4 bg-brand-navy p-5 text-white', list ? 'flex-row flex-wrap items-center max-sm:flex-col max-sm:items-start' : 'flex-col')}>
      <div>
        <span className="font-mono text-[11px] tracking-[.14em] text-[#5CC4F4] uppercase">Built to your requirement</span>
        <h3 data-phone-phrases="0.8" className="mt-2 mb-0 text-[1.2rem] leading-tight text-white italic">Have a unique requirement? Let’s customize it for you.</h3>
        <p data-phone-full="" className="mt-2 mb-0 text-[13.5px] leading-normal text-white/75">{customNote(tab)}</p>
      </div>
      <div className="self-start">
        <Button to={tab === 'uc' ? UC_CUSTOM : enquire('Custom configuration')} variant="accent" arrow className="whitespace-nowrap max-sm:px-5">Request a Custom Quote</Button>
        <p className="mt-2.5 mb-0 font-mono text-[11px] tracking-[.08em] text-white/60">No obligation</p>
      </div>
    </li>
  );
}

const SHORTLIST = 'faradigm:shortlist';
function useShortlist() {
  const [saved, setSaved] = useState([]);
  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem(SHORTLIST)) || []); } catch { /* storage blocked: the shortlist just isn't remembered */ }
  }, []);
  const toggle = (key) => {
    track(saved.includes(key) ? 'unshortlist' : 'shortlist', '', key);
    setSaved((s) => {
      const next = s.includes(key) ? s.filter((k) => k !== key) : [...s, key];
      try { localStorage.setItem(SHORTLIST, JSON.stringify(next)); } catch { /* as above */ }
      return next;
    });
  };
  return [saved, toggle];
}

/** The shortlist, sliding in from the right: each saved product with × to remove it, then one enquiry for them all. */
function ShortlistDrawer({ open, onClose, cards, onRemove }) {
  useOverlay(open);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  const names = cards.map((c) => c.model).join(', ');
  return (
    <>
      <div aria-hidden="true" onClick={onClose} className={cn('fixed inset-0 z-[90] bg-[rgba(3,2,47,.45)] transition-opacity duration-300', open ? 'opacity-100' : 'pointer-events-none opacity-0')} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your shortlist"
        className={cn('fixed top-0 right-0 bottom-0 z-[100] flex w-[min(380px,100vw)] flex-col bg-surface-raised shadow-[-20px_0_50px_-20px_rgba(3,2,47,.4)] transition-[translate,visibility] duration-300 ease-[cubic-bezier(.2,.7,.2,1)]', open ? 'visible translate-x-0' : 'invisible translate-x-full')}
      >
        <div className="flex items-center justify-between border-b px-6 py-5">
          <h3 className="m-0 text-[1.3rem] italic">Your shortlist</h3>
          <button type="button" onClick={onClose} aria-label="Close the shortlist" className="grid size-9 cursor-pointer place-items-center rounded-control border text-lg leading-none text-muted hover:text-ink">×</button>
        </div>
        <ul className="m-0 flex-1 list-none overflow-y-auto p-0">
          {cards.length ? cards.map((c) => (
            <li key={c.key} className="flex items-center gap-3 border-b px-6 py-3.5">
              <div className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-heading [overflow-wrap:anywhere]">{c.model}</span>
                <small className="block font-mono text-[11px] tracking-[.06em] text-muted uppercase">{c.rating ? `${c.rating} · ${c.badge}` : c.badge}</small>
              </div>
              <button type="button" onClick={() => onRemove(c.key)} aria-label={`Remove ${c.model}`} className="grid size-8 cursor-pointer place-items-center rounded-control border text-muted hover:border-brand-red hover:text-brand-red">×</button>
            </li>
          )) : <li className="px-6 py-8 text-center text-muted">Tap ♡ on a product to keep it here.</li>}
        </ul>
        <div className="border-t p-6">
          {cards.length
            ? <Button to={enquire(names)} variant="accent" arrow className="w-full" onClick={onClose}>Enquire about {cards.length} {cards.length === 1 ? 'product' : 'products'}</Button>
            : <Button variant="secondary" className="w-full" onClick={onClose}>Close</Button>}
        </div>
      </aside>
    </>
  );
}

/** The page numbers to show: always the first and last, the current one and its neighbours, '…' for the gaps. */
function pageList(page, pages) {
  const keep = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return keep.flatMap((n, i) => (i && n - keep[i - 1] > 1 ? ['…', n] : [n]));
}

/** ‹ / page numbers / ›, in the site's square controls */
function Pagination({ page, pages, onPage }) {
  if (pages < 2) return null;
  const box = 'grid min-h-11 min-w-11 place-items-center rounded-control border px-3 font-mono text-[13px] tracking-[.06em] transition-colors duration-200';
  const step = (to, label, text) => (
    <button type="button" onClick={() => onPage(to)} disabled={to < 1 || to > pages} aria-label={label} className={cn(box, 'cursor-pointer border-line-control text-heading hover:border-brand-cyan hover:bg-surface-highlight disabled:cursor-default disabled:border-line disabled:text-muted disabled:opacity-50 disabled:hover:bg-transparent')}>
      {text}
    </button>
  );
  return (
    <nav aria-label="Product pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {step(page - 1, 'Previous page', '‹')}
      {pageList(page, pages).map((n, i) => (n === '…'
        ? <span key={`gap${i}`} aria-hidden="true" className="px-1 font-mono text-muted">…</span>
        : (
          <button
            key={n}
            type="button"
            onClick={() => onPage(n)}
            aria-label={`Page ${n}`}
            aria-current={n === page ? 'page' : undefined}
            className={cn(box, 'cursor-pointer', n === page ? 'border-action bg-action text-surface' : 'border-line-control text-heading hover:border-brand-cyan hover:bg-surface-highlight')}
          >
            {n}
          </button>
        )))}
      {step(page + 1, 'Next page', '›')}
    </nav>
  );
}

/** A row of mutually exclusive buttons (sort, grid / list) */
function Seg({ label, items, value, onPick, className }) {
  return (
    <div role="group" aria-label={label} className={cn('flex border', className)}>
      {items.map(([k, t]) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onPick(k)} className={cn('min-h-9 cursor-pointer border-0 border-l px-3 font-mono text-[11.5px] tracking-[.08em] whitespace-nowrap uppercase transition-colors duration-200 first:border-l-0', value === k ? 'bg-brand-navy text-white' : 'bg-surface-raised text-muted hover:text-heading')}>
          {t}
        </button>
      ))}
    </div>
  );
}

// The Offering page uses the full-screen column (WideWrap), so a large monitor shows more product cards

function Catalogue() {
  const { products, productBySlug } = useCatalog();
  const loading = useCatalogStatus() === 'loading';
  const [params, setParams] = useSearchParams();
  // Every published product the admin has put on the Offering page, in the catalogue's order
  // ... then the EV Trolley, which is not from the admin (data/evTrolley.js)
  // ... then the six ultracapacitors and the EV Trolley, which are not from the admin (data/ultracaps.js, data/evTrolley.js).
  // The catalogue's own ultracapacitor cards are left out of the tab: it lists the team's six (21 Nov 2026)
  const cards = useMemo(() => [...products.filter((p) => TABS.some((t) => t.id === p.offering?.range) && p.offering.range !== 'uc').map(toCard), ...UC_CARDS, EVT_CARD], [products]);

  // Opened on one product (?product=MXR200050B&from=Industries): its type, the page it is on, its card outlined.
  // Otherwise ?type=bess|pcs|uc picks the tile (the Home hero, the menu and Industries link here that way).
  const wanted = params.get('product')?.toLowerCase();
  const hlCard = wanted ? cards.find((c) => c.key.toLowerCase() === wanted || c.model.toLowerCase() === wanted) : null;
  const from = params.get('from') || 'Industries';
  const tab = hlCard?.tab || (TABS.some((t) => t.id === params.get('type')) ? params.get('type') : 'bess');

  // "group|option" -> true. A line of the Offerings menu (?type=uc&pick=boxes, 11 Dec 2026) opens the tab with its
  // filters ticked (offeringFilters.js MENU_PICKS); otherwise none
  const pick = params.get('pick');
  const [picked, setPicked] = useState(() => menuPicks(tab, pick));
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('default');
  const [view, setView] = useState('grid');
  const [open, setOpen] = useState(false); // the filters panel on phones
  const [drawer, setDrawer] = useState(false);
  const [saved, toggleSave] = useShortlist();
  const root = useRef(null);
  const listTop = useRef(null);

  const inTab = cards.filter((c) => c.tab === tab);
  // The listed options first, in their order, then any other value the admin typed; only options some card has
  const groups = (FILTERS[tab] || []) // the Flywheel teaser has no filters
    .map((g) => {
      const extra = [...new Set(inTab.flatMap((c) => [].concat(c.tags[g.title] ?? [])).filter((v) => v && !g.options.includes(v)))].sort((a, b) => figure(a) - figure(b) || a.localeCompare(b));
      return { ...g, options: [...g.options, ...extra].map((label) => ({ label, key: `${g.title}|${label}`, count: inTab.filter((c) => hasTag(c, g.title, label)).length })).filter((o) => o.count) };
    })
    .filter((g) => g.options.length);
  const active = groups.map((g) => ({ g, on: g.options.filter((o) => picked[o.key]) })).filter((x) => x.on.length);
  let shown = inTab.filter((c) => active.every(({ g, on }) => on.some((o) => hasTag(c, g.title, o.label))));
  if (sort === 'power') shown = [...shown].sort((a, b) => b.power - a.power || (b.effV || 0) - (a.effV || 0));
  if (sort === 'eff') shown = [...shown].sort((a, b) => (b.effV || 0) - (a.effV || 0));
  if (sort === 'energy') shown = [...shown].sort((a, b) => (b.energyKJ || 0) - (a.energyKJ || 0));
  if (sort === 'range') shown = [...shown].sort((a, b) => (b.rangeKm || 0) - (a.rangeKm || 0));
  if (sort === 'az') shown = [...shown].sort((a, b) => a.model.localeCompare(b.model));
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  // The highlighted product's page comes first, until the visitor turns the page or changes the list
  const hlAt = hlCard ? shown.findIndex((c) => c.key === hlCard.key) : -1;
  const [seek, setSeek] = useState(true);
  const at = seek && hlAt >= 0 ? Math.floor(hlAt / PER_PAGE) + 1 : Math.min(page, pages);
  const first = (at - 1) * PER_PAGE;
  const visible = shown.slice(first, first + PER_PAGE);
  const chips = active.flatMap(({ on }) => on);
  const savedCards = cards.filter((c) => saved.includes(c.key));
  const current = TABS.find((t) => t.id === tab);
  // 5 Dec 2026: one or two products in the grid are shown large (FeatureCard); the navy custom card keeps its cell
  // only at the end of a full page, otherwise the offer is a quiet strip under the products (CustomStrip)
  const few = view === 'grid' && visible.length <= 2;
  const fullPage = visible.length === PER_PAGE;

  const reset = () => { setPage(1); setSeek(false); };
  const pickTab = (id) => { setParams({ type: id }, { replace: true, preventScrollReset: true }); setPicked({}); setSort('default'); reset(); };
  const toggle = (key) => { setPicked((p) => ({ ...p, [key]: !p[key] })); reset(); };
  const clear = () => { setPicked({}); reset(); };
  const pickSort = (k) => { setSort(k); reset(); };
  // A new page of cards: bring the top of the list back into view (below the fixed header) if it has scrolled away
  const goTo = (n) => {
    setPage(n);
    setSeek(false);
    const top = listTop.current?.getBoundingClientRect().top ?? 0;
    if (top < 80 * uiScale()) window.scrollTo({ top: window.scrollY + top - 96 * uiScale() });
  };

  // Following a menu link while already on this page (another line, the same line again, or a column heading):
  // the list takes that link's filters, from its first page. Each navigation has its own location key
  const { key: navKey } = useLocation();
  useEffect(() => {
    const next = menuPicks(tab, pick);
    setPicked((p) => (JSON.stringify(p) === JSON.stringify(next) ? p : next));
    if (pick) setPage(1);
  }, [navKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Arriving on one product: bring its card into view once
  useEffect(() => {
    if (!hlCard) return undefined;
    const t = setTimeout(() => document.getElementById('offering-hl')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 400);
    return () => clearTimeout(t);
  }, [hlCard?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  // New cards rise in whenever the type, filters, sort, view or page change
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const q = gsap.utils.selector(root);
      const cardEls = q('[data-m=card]');
      const barEls = q('[data-m=bar]');
      if (cardEls.length) gsap.from(cardEls, { y: 40, opacity: 0, stagger: 0.05, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' });
      if (barEls.length) gsap.from(barEls, { scaleX: 0, transformOrigin: '0 50%', duration: 1.1, delay: 0.3, ease: 'expo.out', stagger: 0.05 });
    });
  }, { scope: root, dependencies: [tab, JSON.stringify(picked), at, sort, view], revertOnUpdate: true });

  const tilePhoto = (t) => t.img || (t.photo && productBySlug(t.photo) ? photoUrl(productBySlug(t.photo), CARD_W) : null);

  return (
    <>
      {/* 01 Hero: back link, title, rail and line; then 02 the two type tiles (name, products count, photo) */}
      <section id="catalogue" data-theme="dark" className="relative isolate scroll-mt-20 overflow-hidden bg-brand-navy-deep pt-[128px] pb-[clamp(40px,5vw,64px)] text-white max-sm:pt-[108px]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(45%_70%_at_90%_30%,rgba(0,152,222,.2),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,32px_32px,32px_32px]" />
        <WideWrap>
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div>
              {/* Just the title: the "Our products" eyebrow and the "BESS · Power converters" line are off (team review, 4 Nov 2026) */}
              <h1 className={cn(titleClass, 'text-white')}>OFFERINGS</h1>
              <Rail short />
              <p data-phone-phrases="" className="mt-5 mb-0 max-w-[620px] text-[clamp(1.05rem,1.5vw,1.25rem)] leading-[1.6] text-white/80">One domain. End-to-End expertise. Limitless possibilities.</p>
            </div>
            {/* The products count and peak efficiency figures are off (team review, 4 Nov 2026) */}
          </div>

          {/* The open tile says "Viewing", its arrow points down and, with all five in a row, a notch under it points into
              the list; every other tile has a round arrow button and lights up under the pointer. The "Browse by
              offering · Select a tile to see its products below." line above the tiles (5 Dec 2026) is off (9 Dec 2026) */}
          {/* The tiles (five since 21 Nov 2026): two a row, three from 1024 px, all five in a row from 1280 px, stacked
              on phones. At every size the name is sized by its tile (cqw), so "Ultracapacitors" never breaks mid-word */}
          <div role="tablist" aria-label="Product types" className="mt-9 grid grid-cols-2 gap-3 max-sm:grid-cols-1 lg:grid-cols-3 xl:grid-cols-5 xl:gap-4">
            {TABS.map((t, i) => {
              const on = t.id === tab;
              const img = tilePhoto(t);
              const n = cards.filter((c) => c.tab === t.id).length;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="offering-list"
                  onClick={() => pickTab(t.id)}
                  className={cn(
                    'group @container relative flex min-w-0 cursor-pointer items-stretch gap-4 border p-4 text-left transition-[background-color,border-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC4F4]',
                    on
                      ? 'cursor-default border-white bg-white text-brand-navy xl:after:absolute xl:after:top-full xl:after:left-7 xl:after:h-[11px] xl:after:w-[22px] xl:after:bg-white xl:after:content-[""] xl:after:[clip-path:polygon(0_0,100%_0,50%_100%)]'
                      : 'border-white/25 bg-[rgba(3,2,47,.45)] text-white hover:border-[#5CC4F4] hover:bg-[rgba(0,152,222,.14)]',
                  )}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className={cn('font-mono text-[11px] tracking-[.14em]', on ? 'text-[#0077B0]' : 'text-[#5CC4F4]')}>0{i + 1}</span>
                      {on && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-navy px-2 py-[3px] font-mono text-[9.5px] leading-none font-medium tracking-[.14em] text-white uppercase">
                          <i aria-hidden="true" className="size-1.5 rounded-full bg-[#5CC4F4]" />Viewing
                        </span>
                      )}
                    </span>
                    <span lang="en" className="mt-1 font-display text-[clamp(.95rem,5.6cqw,2.2rem)] leading-[1.02] max-sm:text-[clamp(1.25rem,7.5cqw,2.2rem)] font-extrabold [overflow-wrap:normal] hyphens-none italic">{t.name}</span>
                    <span className={cn('mt-auto flex items-center gap-2 pt-3 font-mono text-[11px] tracking-[.12em] uppercase', on ? 'text-brand-navy' : 'text-white/85 group-hover:text-white')}>
                      {t.soon ? 'Coming soon' : `${n} ${n === 1 ? 'product' : 'products'}`}
                      {/* Open tile: a navy disc with a down arrow (its products are below); the others: an outlined disc
                          with a right arrow that fills cyan and nudges forward under the pointer */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'grid size-[22px] shrink-0 place-items-center rounded-full border transition-colors duration-200',
                          on ? 'border-brand-navy bg-brand-navy text-white' : 'border-[#5CC4F4] text-[#5CC4F4] group-hover:bg-[#5CC4F4] group-hover:text-brand-navy-deep',
                        )}
                      >
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" className={cn('size-3', on ? 'rotate-90' : 'transition-transform duration-200 group-hover:translate-x-px')}>
                          <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
                        </svg>
                      </span>
                    </span>
                  </span>
                  {/* 9 Dec 2026: every tile has the same light photo panel, the tile's full height (the dark panels made
                      the white-backed product photos float as odd-sized white boxes). The product photos sit whole on it,
                      their white backgrounds multiplied into the panel; the Flywheel photo is a scene, so it fills it;
                      the EV Trolley render (`fade`) keeps its own box so its backdrop's edges can be faded out */}
                  <span className={cn('relative grid min-h-[110px] w-[clamp(90px,14vw,150px)] shrink-0 place-items-center overflow-hidden max-sm:w-[clamp(90px,26vw,130px)] xl:w-[clamp(90px,6vw,120px)]', on ? 'bg-[#F4F4F9]' : 'bg-white')}>
                    {img ? (
                      <img
                        src={img}
                        alt={`${t.name}: ${t.desc}`}
                        width="300"
                        height="300"
                        loading="lazy"
                        decoding="async"
                        className={
                          t.soon ? 'absolute inset-0 size-full object-cover'
                          : t.fade ? 'aspect-[4/3] w-[calc(100%-12px)] object-cover [mask-composite:intersect] [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent),linear-gradient(transparent,#000_12%,#000_88%,transparent)]'
                          : 'absolute inset-0 size-full object-contain p-2 mix-blend-multiply'
                        }
                      />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </WideWrap>
      </section>

      {/* Flywheel has no products yet: its teaser takes the place of the filters and cards */}
      {current.soon ? <FlywheelTeaser /> : (
      <section ref={root} id="offering-list" className="bg-surface py-[clamp(40px,5vw,64px)]">
        <WideWrap className="grid grid-cols-[270px_minmax(0,1fr)] items-start gap-[clamp(24px,2.4vw,40px)] max-lg:grid-cols-1">
          {/* 03 Filters: the type's own groups, each option with its count.
              11 Dec 2026, on request: with a filter ticked only one or two products show, and the full filter column
              (taller than the screen) stretched the section, leaving a large white space under the products. On desktop
              the column is now at most the screen's height, its list scrolling inside it (the Filters title stays at its
              top), so the section is as tall as the products, or one screen. */}
          <aside data-lenis-prevent className="border bg-surface-raised lg:sticky lg:top-24 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto lg:[scrollbar-width:thin]" aria-label="Filters">
            <div className="flex items-center justify-between border-b bg-surface-alt px-5 py-4 lg:sticky lg:top-0 lg:z-[1]">
              <div>
                <span className="block text-[13px] text-muted">{current.name} · {shown.length} items</span>
                <h2 className="m-0 font-mono text-xs font-medium tracking-[.16em] text-heading uppercase not-italic">Filters</h2>
              </div>
              <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="cursor-pointer rounded-control border border-line-control px-3 py-1 font-mono text-xs tracking-[.08em] text-heading uppercase lg:hidden">
                {open ? 'Hide' : 'Show'}
              </button>
            </div>
            <div className={cn('max-lg:hidden', open && 'max-lg:block')}>
              {groups.map((g) => (
                <div key={g.title} role="group" aria-label={g.title} className="border-b px-5 py-4 last:border-b-0">
                  <h3 className="m-0 mb-2.5 font-mono text-[11.5px] font-medium tracking-[.14em] text-muted uppercase not-italic">{g.title}</h3>
                  {g.options.map((o) => (
                    <label key={o.key} className="flex cursor-pointer items-center gap-2.5 py-1 text-[14.5px] text-ink">
                      <input type="checkbox" checked={!!picked[o.key]} onChange={() => toggle(o.key)} className="size-4 cursor-pointer accent-[var(--color-brand-cyan)]" />
                      {o.label}
                      <span className="text-[12.5px] text-muted">({o.count})</span>
                    </label>
                  ))}
                </div>
              ))}
              {active.length > 0 && (
                <button type="button" onClick={clear} className="m-5 mt-0 cursor-pointer text-[13.5px] font-semibold text-brand-red hover:underline">Clear filters</button>
              )}
            </div>
          </aside>

          <div className="min-w-0">
            {/* 04 Count, sort, grid / list and the shortlist; the ticked filters under it as chips */}
            <div ref={listTop} className="flex flex-wrap items-center gap-3">
              <p aria-live="polite" className="m-0 mr-auto text-[14.5px] text-muted">
                Showing <b className="text-heading">{visible.length ? `${first + 1}–${first + visible.length}` : 0}</b> of <b className="text-heading">{shown.length}</b> {active.length ? 'matching' : `in ${current.name}`}
              </p>
              <span className="font-mono text-[11px] tracking-[.12em] text-muted uppercase max-sm:hidden">Sort</span>
              <Seg label="Sort" items={SORTS_BY_TAB[tab] || SORTS} value={sort} onPick={pickSort} className="max-sm:hidden" />
              <Seg label="View" items={[['grid', '▦ Grid'], ['list', '☰ List']]} value={view} onPick={setView} className="max-sm:hidden" />
              <button type="button" onClick={() => setDrawer(true)} aria-label={`Your shortlist, ${saved.length} saved`} className="inline-flex min-h-9 cursor-pointer items-center gap-2 border px-3 font-mono text-[12px] text-heading transition-colors duration-200 hover:border-brand-red">
                <span className={saved.length ? 'text-brand-red' : 'text-muted'}>♥</span><b className="font-medium">{saved.length}</b>
              </button>
            </div>
            <div className="mt-3 flex min-h-8 flex-wrap items-center gap-2" aria-label="Selected filters">
              {chips.length ? chips.map((o) => (
                <span key={o.key} className="inline-flex items-center gap-2 rounded-pill border border-brand-cyan bg-surface-highlight py-1 pr-1 pl-3.5 font-mono text-xs tracking-[.06em] text-heading uppercase">
                  {o.label}
                  <button type="button" onClick={() => toggle(o.key)} aria-label={`Remove ${o.label}`} className="grid size-6 cursor-pointer place-items-center rounded-pill bg-surface-raised text-[14px] leading-none text-muted hover:text-accent">×</button>
                </span>
              )) : <span className="text-[13.5px] text-muted">Tick a filter to narrow the list.</span>}
              {chips.length > 0 && (
                <button type="button" onClick={clear} className="ml-1 cursor-pointer font-mono text-xs tracking-[.06em] text-brand-red uppercase hover:underline">Clear all filters ✕</button>
              )}
            </div>

            {/* 05 Cards: 11 a page, then the custom configuration card (a quiet strip when the page isn't full) */}
            {shown.length ? (
              <ul className={cn('m-0 mt-5 grid list-none gap-5 p-0', view === 'list' ? 'grid-cols-1 gap-4' : few ? (visible.length === 2 ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1') : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4')}>
                {visible.map((c) => (few
                  ? <FeatureCard key={c.key} c={c} wide={visible.length === 1} filtered={active.length > 0} saved={saved.includes(c.key)} onSave={toggleSave} hl={hlCard?.key === c.key} from={from} />
                  : <Card key={c.key} c={c} list={view === 'list'} saved={saved.includes(c.key)} onSave={toggleSave} hl={hlCard?.key === c.key} from={from} />))}
                {fullPage ? <CustomCard list={view === 'list'} tab={tab} /> : <CustomStrip tab={tab} />}
              </ul>
            ) : loading ? null : (
              <p className="mt-6 border border-dashed p-8 text-center! text-muted">No products match these filters. <button type="button" onClick={clear} className="cursor-pointer font-semibold text-link underline">Clear filters</button></p>
            )}
            {/* 06 Pages */}
            <Pagination page={at} pages={pages} onPage={goTo} />
            {tab === 'uc' && (
              <div className="hl-box mt-8 flex flex-wrap items-center justify-between gap-4 border px-[clamp(18px,2.4vw,28px)] py-5">
                <p data-phone-full="" className="m-0 font-display text-[clamp(1.1rem,1.7vw,1.35rem)] leading-snug font-extrabold text-heading italic">Not sure which ultracapacitor fits your system?</p>
                <Button to="/contact" variant="secondary" arrow>Talk to a specialist</Button>
              </div>
            )}
          </div>
        </WideWrap>
      </section>
      )}

      {/* Up close (20 Nov 2026, moved from the Industries page): BESS, the cabinet stage; Power Converters, the module cabinet */}
      {/* 23 Nov 2026: BESS "Meet the cabinets" removed at the team's request; Power Converters keep theirs */}
      {tab !== 'bess' && <RangeShowcase tab={tab} />}

      <ShortlistDrawer open={drawer} onClose={() => setDrawer(false)} cards={savedCards} onRemove={toggleSave} />
    </>
  );
}

// ---- 07 Closing band -------------------------------------------------------------------------------------------

function BuildWithUs() {
  return (
    <Section data-theme="dark" className="bg-surface-panel text-white">
      <WideWrap className="flex flex-wrap items-center justify-between gap-8">
        <div>
          <span className="font-mono text-[11.5px] tracking-[.16em] text-[#5CC4F4] uppercase">Talk to an engineer</span>
          <h2 data-phone-full="0.65" className={cn(titleClass, 'mt-2 max-w-[800px] text-[clamp(1.6rem,2.8vw,2.3rem)] leading-[1.1] text-white')}>Let’s Engineer Your Power Setup</h2>
          <p data-phone-full="" className="mt-4 mb-0 max-w-[560px] text-[clamp(1rem,1.3vw,1.1rem)] leading-[1.6] text-white/75 max-sm:text-[14px]">Tell us your application and operating conditions. We’ll size the right storage and conversion system for it.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Button to="/contact" variant="accent" arrow lean>Contact us</Button>
          {/* The "Download Catalogue (PDF)" button is off (29 Dec 2026, on request) */}
        </div>
        {/* 62: the phone and email, as on the Contact page */}
        <p className="m-0 basis-full border-t border-white/12 pt-5 text-[14px] text-white/65">
          Prefer to call?{' '}
          <a href={site.phoneHref} className="text-white no-underline hover:underline">{site.phonePlain}</a>
          {' · '}
          <a href={`mailto:${site.email}`} className="text-white no-underline hover:underline">{site.email}</a>
        </p>
      </WideWrap>
    </Section>
  );
}

/** /products — the Offering page (docs/page-wireframes/products.html, high fidelity) */
export function ProductsShowcasePage() {
  useSeo({
    title: 'Offering: BESS, EV Power Converters & Ultracapacitors',
    description: 'FaraDigm® offerings: C&I battery energy storage systems (BESS), EV Power Converters from 20 kW to 100 kW, ultracapacitor modules and electric utility trolleys. Filter, shortlist and ask for a quote.',
    schema: { pageType: 'CollectionPage' },
  });
  return (
    <>
      <Catalogue />
      <BuildWithUs />
    </>
  );
}
