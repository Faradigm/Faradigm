import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Rail from '../components/ui/Rail.jsx';
import { Section, titleClass } from '../components/ui/Layout.jsx';
import { site } from '../data/content.js';
import useSeo from '../lib/seo.js';
import { cn } from '../lib/env.js';
import { CARD_W, photoUrl, useCatalog } from '../lib/catalog.js';
import { gsap, useGSAP, MOTION } from '../lib/motion.js';

// /products, the Offering page, built from the high-fidelity wireframe (docs/page-wireframes/products.html) with the
// team's product replies of 24 Oct 2026 (docs/products-content-preview):
// 01 hero with two figures, 02 the C&I / EV tiles (?type=bess|pcs), 03 filters, 04 count + sort + grid / list +
// shortlist + chips, 05 cards (8 a page, then the custom configuration card), 06 pages, 07 closing band.
// ?product=MXR200050B&from=Industries opens on that product: its page turned to and its card outlined.

const enquire = (name) => `/contact?product=${encodeURIComponent(name)}`;

// ---- the products, as the team sent them --------------------------------------------------------------------

// PCS: [model, kW, conversion, DC volts, weight, peak efficiency]. Photos and links come from the catalogue (same model).
const PCS = [
  ['MXR150060B-850', 60, 'AC-DC', 1500, '<29 kg', '>97%'],
  ['MXR100060B', 60, 'AC-DC', 1000, '<27 kg', '>97%'],
  ['MXR200050B', 50, 'AC-DC', 2000, '<24 kg', '>97%'],
  ['MXR150050B', 50, 'AC-DC', 1500, '≤23 kg', '>97%'],
  ['MXR100050B-SE', 50, 'AC-DC', 1000, '≤23 kg', '>97.5%'],
  ['MXR100050B', 50, 'AC-DC', 1000, '≤23 kg', '>95.5%'],
  ['MXH100040B', 40, 'AC-DC', 1000, '≤16.5 kg', '>97%'],
  ['MXH100030B', 30, 'AC-DC', 1000, '<16 kg', '>97%'],
  ['MXR40050B', 50, 'AC-DC', 400, '≤23 kg', '>97%'],
  ['MXR25050B', 50, 'AC-DC', 200, '<23 kg', '>96.5%'],
  ['MXR100200B', 20, 'AC-DC', 120, '≤12 kg', '>93.5%'],
  ['MXR100200', 20, 'AC-DC', 100, '≤11 kg', '>95%'],
  ['MXR200150', 20, 'AC-DC', 200, '≤11 kg', '>95%'],
  ['MXR150050B-DC', 50, 'DC-DC', 1500, '<20 kg', '>98.5%'],
  ['MXR150050B-DC2', 42.5, 'DC-DC', 1500, '<17.5 kg', '>98%'],
  ['MXR100050B-DC', 50, 'DC-DC', 1000, '<17 kg', '>98.5%'],
  ['MXR100040-DC', 40, 'DC-DC', 1000, '≤20 kg', '>97.5%'],
  ['MXC1500100B', 100, 'Bidirectional DC-DC', 1500, '<20 kg', '>98.5%'],
  ['MXC1250100B', 100, 'Bidirectional DC-DC', 1250, '<20 kg', '>98.5%'],
  ['MXC950100B', 100, 'Bidirectional DC-DC', 950, '<20 kg', '>98.5%'],
  ['MXC150050B-H', 50, 'Bidirectional DC-DC', 1500, '<17.5 kg', '>98.5%'],
  ['MXC150050B', 50, 'Bidirectional DC-DC', 1500, '<20 kg', '>99%'],
  ['MXC100050B', 50, 'Bidirectional DC-DC', 1000, '<17.5 kg', '>98.5%'],
  ['MXC95050B', 20, 'Bidirectional DC-DC', 950, '≤9.5 kg', '>98.5%'],
  ['MXB100022', 22, 'Bidirectional AC-DC', 1000, '≤14 kg', '>95.5%'],
  ['MXR150060BL', 60, 'Liquid AC-DC', 1500, '<48 kg', '>97%'],
  ['MXR100060BL', 60, 'Liquid AC-DC', 1000, '<48 kg', '>96.5%'],
  ['MXR6060BL', 60, 'Liquid AC-DC', 60, '<38 kg', '95%'],
  ['MXR100040L', 40, 'Liquid AC-DC', 1000, '≤28 kg', '>95.5%'],
  ['MXR150060BL-DC', 60, 'Liquid DC-DC', 1500, '<48 kg', '>97%'],
  ['MXR100060BL-DC', 60, 'Liquid DC-DC', 1000, '<48 kg', '>97%'],
];

const figure = (s) => Number(String(s).match(/[\d.]+/)?.[0]) || 0;
const band = (v, bands) => bands.find(([max]) => v <= max)[1];

/** A PCS row -> a card, with the filter option it falls under in each group */
function pcsCard([model, kw, type, volts, weight, eff]) {
  const kg = figure(weight), pct = figure(eff);
  return {
    key: model.toLowerCase(),
    tab: 'pcs',
    model,
    badge: type.replace('Bidirectional', 'Bidir.'),
    power: kw,
    effV: pct,
    rating: `${kw} kW`,
    line: `${type} · ${volts} V · ${weight}`,
    bar: { label: 'Efficiency', text: eff, value: pct },
    to: `/products/${model.toLowerCase()}`,
    tags: {
      'Output Power': band(kw, [[22, 'Up to 22 kW'], [42.5, '30 kW – 42.5 kW'], [60, '50 kW – 60 kW'], [Infinity, '100 kW']]),
      'Cooling Method': /liquid/i.test(type) ? 'Liquid Cooled' : 'Forced Air Cooled',
      Weight: band(kg, [[12, 'Up to 12 kg'], [20, '13 kg – 20 kg'], [30, '21 kg – 30 kg'], [Infinity, 'Above 30 kg']]),
      'DC Voltage Class': band(volts, [[400, 'Up to 400 V'], [1000, '950 V – 1000 V'], [1500, '1250 V – 1500 V'], [Infinity, '2000 V']]),
      'Conversion Type': /DC-DC/.test(type) ? `DC-DC (${/Bidirectional/.test(type) ? 'Bidirectional' : 'Unidirectional'})` : `AC-DC (${/Bidirectional/.test(type) ? 'Bidirectional' : 'Unidirectional'})`,
      'Peak Efficiency': band(pct, [[96.5, '93.5% – 96.5%'], [97.5, '97% – 97.5%'], [98.5, '98% – 98.5%'], [Infinity, '99%']]),
    },
  };
}

// BESS: no efficiency figure (not required) and no product page of their own, so a card offers Enquire only. Cabinet photos sent 2 Nov 2026 (public/industries);
// Power-Bank 50K/120HB has none of its own yet, so it shows the 50 kW Power-Bank cabinet.
const BESS = [
  { model: 'Power-Bank 50K/100HB', img: '/industries/bess-50kw.webp', rating: '100.48 kWh', line: '50 kW · Air Cooled · 1350 kg', tags: { 'Output Power': '50 kW', 'Cooling Method': 'Intelligent Air Cooled', Weight: '1350 kg', 'System Capacity': '100.48 kWh' } },
  { model: 'Power-Bank 50K/120HB', img: '/industries/bess-50kw.webp', rating: '120.5 kWh', line: '50 kW · Air Cooled · 1500 kg', tags: { 'Output Power': '50 kW', 'Cooling Method': 'Intelligent Air Cooled', Weight: '1500 kg', 'System Capacity': '120.5 kWh' } },
  { model: 'Power-Source 125K/261L', img: '/industries/bess-125kw.webp', rating: '261 kWh', line: '125 kW · Liquid Cooled · 2800 kg', tags: { 'Output Power': '125 kW', 'Cooling Method': 'Liquid Cooled', Weight: '2800 kg', 'System Capacity': '261 kWh' } },
].map((c) => ({ ...c, key: c.model, tab: 'bess', badge: 'BESS', power: figure(c.tags['Output Power']), effV: 0, bar: null, to: null }));

// The filter groups per tab, in the team's order; the counts beside each option are worked out from the cards
const FILTERS = {
  bess: [
    { title: 'Output Power', options: ['50 kW', '125 kW'] },
    { title: 'Cooling Method', options: ['Intelligent Air Cooled', 'Liquid Cooled'] },
    { title: 'Weight', options: ['1350 kg', '1500 kg', '2800 kg'] },
    { title: 'System Capacity', options: ['100.48 kWh', '120.5 kWh', '261 kWh'] },
  ],
  pcs: [
    { title: 'Output Power', options: ['Up to 22 kW', '30 kW – 42.5 kW', '50 kW – 60 kW', '100 kW'] },
    { title: 'Cooling Method', options: ['Forced Air Cooled', 'Liquid Cooled'] },
    { title: 'Weight', options: ['Up to 12 kg', '13 kg – 20 kg', '21 kg – 30 kg', 'Above 30 kg'] },
    { title: 'DC Voltage Class', options: ['Up to 400 V', '950 V – 1000 V', '1250 V – 1500 V', '2000 V'] },
    { title: 'Conversion Type', options: ['AC-DC (Unidirectional)', 'DC-DC (Unidirectional)', 'DC-DC (Bidirectional)', 'AC-DC (Bidirectional)'] },
    { title: 'Peak Efficiency', options: ['93.5% – 96.5%', '97% – 97.5%', '98% – 98.5%', '99%'] },
  ],
};

// The two product types (the hero tiles), as on the Industries page: C&I = the BESS offerings, EV = the Power
// Converter offerings. Defence Equipment is out. `photo` is a catalogue model whose photo stands for the type.
const TABS = [
  { id: 'bess', name: 'C&I', desc: 'BESS offerings: battery energy storage systems, air and liquid cooled.', img: '/industries/bess-125kw.webp' },
  { id: 'pcs', name: 'EV', desc: 'Power Converter offerings: AC-DC, DC-DC and bidirectional modules.', photo: 'mxc150050b' },
];
const SORTS = [['default', 'Default'], ['power', 'Power'], ['eff', 'Eff.'], ['az', 'A–Z']];
// 11 products a page; the custom configuration card fills the twelfth cell, so every page ends on "Request a quote"
// and a full page fills its rows exactly at 4, 3 or 2 cards a row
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
        'group relative flex min-w-0 overflow-hidden border bg-surface-raised transition-colors duration-200 before:absolute before:top-0 before:left-0 before:z-[1] before:h-1 before:w-0 before:bg-brand-cyan before:transition-[width] before:duration-[450ms] before:ease-[cubic-bezier(.2,.7,.2,1)] hover:border-brand-cyan hover:before:w-full',
        list ? 'flex-row max-sm:flex-col' : 'flex-col',
        hl && 'border-brand-cyan outline-3 outline-offset-2 outline-brand-cyan',
      )}
    >
      <span className={cn('relative block shrink-0 overflow-hidden bg-white', list ? 'w-[240px] border-r max-sm:w-full max-sm:border-r-0 max-sm:border-b' : 'border-b')}>
        <span className="absolute top-3 left-3 z-[1] bg-brand-navy px-2 py-1 font-mono text-[10.5px] tracking-[.12em] text-white uppercase">{c.badge}</span>
        {hl && <span className="absolute bottom-3 left-3 z-[1] bg-brand-cyan px-2 py-1 font-mono text-[10.5px] tracking-[.12em] text-white uppercase">From {from}</span>}
        {c.img
          ? <img src={c.img} alt={c.model} width="640" height="360" loading="lazy" decoding="async" className={cn('w-full object-contain transition-transform duration-[600ms] group-hover:scale-[1.03]', list ? 'h-full max-h-[190px] min-h-[150px] p-3' : 'aspect-[16/9]')} />
          : <span className={cn('grid w-full place-items-center bg-surface-alt font-mono text-[11px] tracking-[.12em] text-muted uppercase', list ? 'h-full min-h-[150px]' : 'aspect-[16/9]')}>Photo to come</span>}
      </span>
      <div className={cn('flex min-w-0 flex-1 flex-col p-5', list && 'sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-6')}>
        <div className="min-w-0">
          <h3 className="m-0 min-w-0 text-[1.15rem] [overflow-wrap:anywhere]">{c.model}</h3>
          <b className="mt-2 block font-display text-[1.5rem] leading-tight font-extrabold text-heading italic">{c.rating}</b>
          <p className="mt-1 mb-0 text-sm leading-[21px] text-muted">{c.line}</p>
          {c.bar && (
            <span className="mt-4 flex items-center gap-3 font-mono text-xs tracking-[.04em] text-muted">
              {c.bar.label}
              <span className="relative h-1 flex-1 overflow-hidden bg-surface-highlight">
                <i data-m="bar" className="absolute inset-y-0 left-0 bg-brand-cyan" style={{ width: `${c.bar.value}%` }} />
              </span>
              <b className="font-medium text-heading">{c.bar.text}</b>
            </span>
          )}
        </div>
        <div className={cn('mt-auto flex items-center gap-5 pt-5 font-mono text-xs tracking-[.08em] uppercase', list && 'sm:self-end sm:pt-0')}>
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
        className={cn('absolute top-3 z-[3] grid size-8 cursor-pointer place-items-center rounded-control border text-[15px] leading-none transition-[background-color,color,border-color] duration-200', list ? 'left-[200px] max-sm:right-3 max-sm:left-auto' : 'right-3', saved ? 'border-brand-red bg-brand-red text-white' : 'bg-surface-raised text-muted hover:border-brand-red hover:text-brand-red')}
      >
        {saved ? '♥' : '♡'}
      </button>
    </li>
  );
}

/** The last cell of every page: a custom configuration, so each page ends on "Request a quote". */
function CustomCard({ list }) {
  return (
    <li data-m="card" data-theme="dark" className={cn('flex min-w-0 justify-between gap-5 bg-brand-navy p-6 text-white', list ? 'flex-row flex-wrap items-center max-sm:flex-col max-sm:items-start' : 'flex-col')}>
      <div>
        <span className="font-mono text-[11px] tracking-[.14em] text-[#5CC4F4] uppercase">Built to your requirement</span>
        <h3 className="mt-2 mb-0 text-[1.45rem] leading-tight text-white italic">Need a custom configuration?</h3>
        <p className="mt-2 mb-0 text-[14.5px] leading-normal text-white/75">Not on the list? Send the load and voltage and we will propose one.</p>
      </div>
      <Button to={enquire('Custom configuration')} variant="accent" arrow className="self-start">Request a quote</Button>
    </li>
  );
}

const SHORTLIST = 'faradigm:shortlist';
function useShortlist() {
  const [saved, setSaved] = useState([]);
  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem(SHORTLIST)) || []); } catch { /* storage blocked: the shortlist just isn't remembered */ }
  }, []);
  const toggle = (key) => setSaved((s) => {
    const next = s.includes(key) ? s.filter((k) => k !== key) : [...s, key];
    try { localStorage.setItem(SHORTLIST, JSON.stringify(next)); } catch { /* as above */ }
    return next;
  });
  return [saved, toggle];
}

/** The shortlist, sliding in from the right: each saved product with × to remove it, then one enquiry for them all. */
function ShortlistDrawer({ open, onClose, cards, onRemove }) {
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
                <small className="block font-mono text-[11px] tracking-[.06em] text-muted uppercase">{c.rating} · {c.badge}</small>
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

/**
 * The Offering page uses the whole screen: a wider column than the site's 1200px one, with the gutter growing with
 * the screen, so a large monitor shows more product cards instead of white space at the sides.
 */
function WideWrap({ className, ...props }) {
  return <div className={cn('mx-auto w-full max-w-[1760px] px-[clamp(24px,3.5vw,64px)] max-sm:px-[18px]', className)} {...props} />;
}

function Catalogue() {
  const { productBySlug } = useCatalog();
  const [params, setParams] = useSearchParams();
  // Every card; PCS photos come from the catalogue entry of the same model
  const cards = useMemo(() => [
    ...BESS,
    ...PCS.map(pcsCard).map((c) => {
      const p = productBySlug(c.key);
      return p ? { ...c, img: photoUrl(p, CARD_W) } : c;
    }),
  ], [productBySlug]);

  // Opened on one product (?product=MXR200050B&from=Industries): its type, the page it is on, its card outlined.
  // Otherwise ?type=bess|pcs picks the tile (the Home hero, the menu and Industries link here that way).
  const wanted = params.get('product')?.toLowerCase();
  const hlCard = wanted ? cards.find((c) => c.key.toLowerCase() === wanted || c.model.toLowerCase() === wanted) : null;
  const from = params.get('from') || 'Industries';
  const tab = hlCard?.tab || (TABS.some((t) => t.id === params.get('type')) ? params.get('type') : 'bess');

  const [picked, setPicked] = useState({}); // "group|option" -> true
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('default');
  const [view, setView] = useState('grid');
  const [open, setOpen] = useState(false); // the filters panel on phones
  const [drawer, setDrawer] = useState(false);
  const [saved, toggleSave] = useShortlist();
  const root = useRef(null);
  const listTop = useRef(null);

  const inTab = cards.filter((c) => c.tab === tab);
  const groups = FILTERS[tab]
    .map((g) => ({ ...g, options: g.options.map((label) => ({ label, key: `${g.title}|${label}`, count: inTab.filter((c) => c.tags[g.title] === label).length })).filter((o) => o.count) }))
    .filter((g) => g.options.length);
  const active = groups.map((g) => ({ g, on: g.options.filter((o) => picked[o.key]) })).filter((x) => x.on.length);
  let shown = inTab.filter((c) => active.every(({ g, on }) => on.some((o) => c.tags[g.title] === o.label)));
  if (sort === 'power') shown = [...shown].sort((a, b) => b.power - a.power || (b.effV || 0) - (a.effV || 0));
  if (sort === 'eff') shown = [...shown].sort((a, b) => (b.effV || 0) - (a.effV || 0));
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

  const reset = () => { setPage(1); setSeek(false); };
  const pickTab = (id) => { setParams({ type: id }, { replace: true, preventScrollReset: true }); setPicked({}); reset(); };
  const toggle = (key) => { setPicked((p) => ({ ...p, [key]: !p[key] })); reset(); };
  const clear = () => { setPicked({}); reset(); };
  const pickSort = (k) => { setSort(k); reset(); };
  // A new page of cards: bring the top of the list back into view (below the fixed header) if it has scrolled away
  const goTo = (n) => {
    setPage(n);
    setSeek(false);
    const top = listTop.current?.getBoundingClientRect().top ?? 0;
    if (top < 80) window.scrollTo({ top: window.scrollY + top - 96 });
  };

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

  const effMax = Math.max(...PCS.map((p) => figure(p[5])));
  const tilePhoto = (t) => t.img || (t.photo && productBySlug(t.photo) ? photoUrl(productBySlug(t.photo), CARD_W) : null);

  return (
    <>
      {/* 01 Hero: crumb, title, rail and line; the two figures on the right; then 02 the two type tiles */}
      <section id="catalogue" data-theme="dark" className="relative isolate scroll-mt-20 overflow-hidden bg-brand-navy-deep pt-[128px] pb-[clamp(40px,5vw,64px)] text-white max-sm:pt-[108px]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(45%_70%_at_90%_30%,rgba(0,152,222,.2),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,32px_32px,32px_32px]" />
        <WideWrap>
          <BackLink className="mb-5 max-sm:mb-4" />
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div>
              <span className="font-mono text-[11.5px] tracking-[.16em] text-[#5CC4F4] uppercase">Our products</span>
              <h1 className={cn(titleClass, 'mt-2 text-white')}>
                OFFERINGS
                {/* What the range is, for readers and search engines alike */}
                <span className="mt-3 block font-mono text-[clamp(.8rem,1.2vw,.95rem)] font-medium tracking-[.14em] text-[#5CC4F4] not-italic">BESS · EV power converters</span>
              </h1>
              <Rail short />
              <p className="mt-5 mb-0 max-w-[620px] text-[clamp(1.05rem,1.5vw,1.25rem)] leading-[1.6] text-white/80">One domain. End-to-end expertise. Limitless possibilities.</p>
            </div>
            <dl className="m-0 grid grid-flow-col border border-white/15">
              {[[cards.length, '', 'Products'], [effMax, '%', 'Peak efficiency']].map(([v, u, label]) => (
                <div key={label} className="border-l border-white/15 px-[clamp(16px,2vw,24px)] py-4 first:border-l-0">
                  <dd className="m-0 font-display text-[clamp(1.8rem,3vw,2.4rem)] leading-none font-extrabold italic">{v}<small className="ml-0.5 text-[.5em]">{u}</small></dd>
                  <dt className="mt-2 font-mono text-[10.5px] tracking-[.14em] text-white/65 uppercase">{label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div role="tablist" aria-label="Product types" className="mt-9 grid grid-cols-2 gap-4 max-md:-mx-6 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto max-md:scroll-px-6 max-md:px-6 max-md:pb-1 max-sm:-mx-[18px] max-sm:scroll-px-[18px] max-sm:px-[18px]">
            {TABS.map((t, i) => {
              const on = t.id === tab;
              const img = tilePhoto(t);
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="offering-list"
                  onClick={() => pickTab(t.id)}
                  className={cn('group flex min-w-0 cursor-pointer items-stretch gap-4 border p-4 text-left transition-colors duration-200 max-md:w-[78%] max-md:shrink-0 max-md:snap-start', on ? 'border-white bg-white text-brand-navy' : 'border-white/25 bg-[rgba(3,2,47,.45)] text-white hover:border-[#5CC4F4]')}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className={cn('font-mono text-[11px] tracking-[.14em]', on ? 'text-[#0077B0]' : 'text-[#5CC4F4]')}>0{i + 1}</span>
                    <span className="mt-1 font-display text-[clamp(1.6rem,2.6vw,2.2rem)] leading-none font-extrabold italic">{t.name}</span>
                    <span className={cn('mt-2 text-[14px] leading-snug', on ? 'text-[#575670]' : 'text-white/70')}>{t.desc}</span>
                    <span className={cn('mt-auto pt-3 font-mono text-[11px] tracking-[.12em] uppercase', on ? 'text-brand-navy' : 'text-white/80')}>{cards.filter((c) => c.tab === t.id).length} products →</span>
                  </span>
                  <span className={cn('grid w-[clamp(90px,12vw,150px)] shrink-0 place-items-center overflow-hidden', on ? 'bg-[#F4F4F9]' : 'bg-white/5')}>
                    {img ? <img src={img} alt="" width="300" height="300" loading="lazy" decoding="async" className="max-h-[120px] w-full object-contain p-2" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </WideWrap>
      </section>

      <section ref={root} id="offering-list" className="bg-surface py-[clamp(40px,5vw,64px)]">
        <WideWrap className="grid grid-cols-[270px_minmax(0,1fr)] items-start gap-[clamp(24px,2.4vw,40px)] max-lg:grid-cols-1">
          {/* 03 Filters: the type's own groups, each option with its count */}
          <aside className="border bg-surface-raised lg:sticky lg:top-24" aria-label="Filters">
            <div className="flex items-center justify-between border-b bg-surface-alt px-5 py-4">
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
                  <h4 className="m-0 mb-2.5 font-mono text-[11.5px] font-medium tracking-[.14em] text-muted uppercase not-italic">{g.title}</h4>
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
              <Seg label="Sort" items={SORTS} value={sort} onPick={pickSort} className="max-sm:hidden" />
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
            </div>

            {/* 05 Cards: 8 a page, then the custom configuration card */}
            {shown.length ? (
              <ul className={cn('m-0 mt-5 grid list-none gap-6 p-0', view === 'list' ? 'grid-cols-1 gap-4' : 'grid-cols-4 max-[1560px]:grid-cols-3 max-xl:grid-cols-2 max-sm:grid-cols-1')}>
                {visible.map((c) => <Card key={c.key} c={c} list={view === 'list'} saved={saved.includes(c.key)} onSave={toggleSave} hl={hlCard?.key === c.key} from={from} />)}
                <CustomCard list={view === 'list'} />
              </ul>
            ) : (
              <p className="mt-6 border border-dashed p-8 text-center! text-muted">No products match these filters. <button type="button" onClick={clear} className="cursor-pointer font-semibold text-link underline">Clear filters</button></p>
            )}
            {/* 06 Pages */}
            <Pagination page={at} pages={pages} onPage={goTo} />
          </div>
        </WideWrap>
      </section>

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
          <h2 className={cn(titleClass, 'mt-2 max-w-[800px] text-white')}>For Technical Consultation</h2>
          <p className="mt-4 mb-0 max-w-[560px] text-[clamp(1rem,1.3vw,1.1rem)] leading-[1.6] text-white/75">Send the application and the conditions it runs in. We size storage and conversion to it.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Button to="/contact" variant="accent" arrow lean>Contact Us</Button>
          <Button variant="secondary" href={site.catalogUrl} target="_blank" rel="noopener">Catalogue (PDF)</Button>
        </div>
      </WideWrap>
    </Section>
  );
}

/** /products — the Offering page (docs/page-wireframes/products.html, high fidelity) */
export function ProductsShowcasePage() {
  useSeo({
    title: 'Offering: BESS & EV Power Converters',
    description: 'FaraDigm® offerings: C&I battery energy storage systems (BESS) and EV Power Converters from 20 kW to 100 kW. Filter, shortlist and ask for a quote.',
    schema: { pageType: 'CollectionPage' },
  });
  return (
    <>
      <Catalogue />
      <BuildWithUs />
    </>
  );
}
