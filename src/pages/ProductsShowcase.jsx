import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Rail from '../components/ui/Rail.jsx';
import { Section, Wrap, titleClass } from '../components/ui/Layout.jsx';
import { site } from '../data/content.js';
import useSeo from '../lib/seo.js';
import { cn } from '../lib/env.js';
import { CARD_W, photoUrl, useCatalog } from '../lib/catalog.js';
import { gsap, useGSAP, MOTION } from '../lib/motion.js';

// /products, laid out and worded as the filled Products page content brief (docs/products-content-preview, the
// team's replies of 24 Oct 2026): the BESS / PCS / Defence Equipment tabs, filters beside a custom-configuration
// banner, the selected filters and the product cards, then a closing band.
// Not sent yet, so left out: the tab descriptions, the banner line and picture, the closing band's text, the BESS
// cabinet photos, and everything for Defence Equipment.
// No icons or SVG, as on the About page.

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

// BESS: no efficiency figure (not required) and no cabinet photos yet; each card opens an enquiry
const BESS = [
  { model: 'Power-Bank 50K/100HB', rating: '100.48 kWh', line: '50 kW · Air Cooled · 1350 kg', tags: { 'Output Power': '50 kW', 'Cooling Method': 'Intelligent Air Cooled', Weight: '1350 kg', 'System Capacity': '100.48 kWh' } },
  { model: 'Power-Bank 50K/120HB', rating: '120.5 kWh', line: '50 kW · Air Cooled · 1500 kg', tags: { 'Output Power': '50 kW', 'Cooling Method': 'Intelligent Air Cooled', Weight: '1500 kg', 'System Capacity': '120.5 kWh' } },
  { model: 'Power-Source 125K/261L', rating: '261 kWh', line: '125 kW · Liquid Cooled · 2800 kg', tags: { 'Output Power': '125 kW', 'Cooling Method': 'Liquid Cooled', Weight: '2800 kg', 'System Capacity': '261 kWh' } },
].map((c) => ({ ...c, key: c.model, tab: 'bess', bar: null, to: enquire(c.model) }));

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
  defence: [],
};

// The category tabs, in the brief's order
const TABS = [
  { id: 'bess', name: 'BESS' },
  { id: 'pcs', name: 'PCS' },
  { id: 'defence', name: 'Defence Equipment' },
];

// ---- 00–03 The catalogue: tabs, filters, banner, selected filters and cards -----------------------------------

/**
 * A product card, in the site's card style (components/ProductCard.jsx): square, a cyan line runs across the top on
 * hover, the photo on white; then the model, the headline figure, key details, an efficiency bar where sent, the
 * lead time and a shortlist heart.
 */
function Card({ c, saved, onSave }) {
  return (
    <li data-m="card" className="relative min-w-0">
      <Link
        to={c.to}
        className="group relative flex h-full flex-col overflow-hidden border bg-surface-raised transition-colors duration-200 before:absolute before:top-0 before:left-0 before:z-[1] before:h-1 before:w-0 before:bg-brand-cyan before:transition-[width] before:duration-[450ms] before:ease-[cubic-bezier(.2,.7,.2,1)] hover:border-brand-cyan hover:before:w-full"
      >
        <span className="block overflow-hidden border-b bg-white">
          {c.img
            ? <img src={c.img} alt={c.model} width="640" height="360" loading="lazy" decoding="async" className="aspect-[16/9] w-full object-contain transition-transform duration-[600ms] group-hover:scale-[1.03]" />
            : <span className="block aspect-[16/9] w-full bg-surface-alt" />}
        </span>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="min-w-0 text-[1.15rem] [overflow-wrap:anywhere]">{c.model}</h3>
          <b className="mt-2 font-display text-[1.5rem] leading-tight font-extrabold text-heading italic">{c.rating}</b>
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
          <span className="mt-auto pt-4 font-mono text-xs tracking-[.04em] text-muted">Lead time: On request</span>
        </div>
      </Link>
      {/* Shortlist: kept in this browser only */}
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? `Remove ${c.model} from your shortlist` : `Add ${c.model} to your shortlist`}
        onClick={() => onSave(c.key)}
        className={cn('absolute top-3 right-3 z-[2] grid size-8 cursor-pointer place-items-center rounded-control border text-[15px] leading-none transition-[background-color,color,border-color] duration-200', saved ? 'border-brand-red bg-brand-red text-white' : 'bg-surface-raised text-muted hover:border-brand-red hover:text-brand-red')}
      >
        {saved ? '♥' : '♡'}
      </button>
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

// Cards per page. Only the current page's cards are rendered, so only their photos are downloaded; the product data
// itself is the one catalogue request the whole site shares (lib/catalog.js), so paging adds no API calls.
const PER_PAGE = 9;

/** The page numbers to show: always the first and last, the current one and its neighbours, '…' for the gaps. */
function pageList(page, pages) {
  const keep = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return keep.flatMap((n, i) => (i && n - keep[i - 1] > 1 ? ['…', n] : [n]));
}

/** Previous / page numbers / next, in the site's square controls */
function Pagination({ page, pages, onPage }) {
  if (pages < 2) return null;
  const box = 'grid min-h-11 min-w-11 place-items-center rounded-control border px-3 font-mono text-[13px] tracking-[.06em] transition-colors duration-200';
  const step = (to, label, text) => (
    <button type="button" onClick={() => onPage(to)} disabled={to < 1 || to > pages} aria-label={label} className={cn(box, 'cursor-pointer border-line-control text-heading uppercase hover:border-brand-cyan hover:bg-surface-highlight disabled:cursor-default disabled:border-line disabled:text-muted disabled:opacity-50 disabled:hover:bg-transparent')}>
      {text}
    </button>
  );
  return (
    <nav aria-label="Product pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {step(page - 1, 'Previous page', '← Prev')}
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
      {step(page + 1, 'Next page', 'Next →')}
    </nav>
  );
}

function Catalogue() {
  const { productBySlug } = useCatalog();
  const [tab, setTab] = useState('bess');
  const [picked, setPicked] = useState({}); // "group|option" -> true
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false); // the filters panel on phones
  const [saved, toggleSave] = useShortlist();
  const root = useRef(null);
  const listTop = useRef(null);

  // Every card; PCS photos come from the catalogue entry of the same model
  const cards = useMemo(() => [
    ...BESS,
    ...PCS.map(pcsCard).map((c) => {
      const p = productBySlug(c.key);
      return p ? { ...c, img: photoUrl(p, CARD_W) } : c;
    }),
  ], [productBySlug]);

  const inTab = cards.filter((c) => c.tab === tab);
  const groups = FILTERS[tab]
    .map((g) => ({ ...g, options: g.options.map((label) => ({ label, key: `${g.title}|${label}`, count: inTab.filter((c) => c.tags[g.title] === label).length })).filter((o) => o.count) }))
    .filter((g) => g.options.length);
  const active = groups.map((g) => ({ g, on: g.options.filter((o) => picked[o.key]) })).filter((x) => x.on.length);
  const shown = inTab.filter((c) => active.every(({ g, on }) => on.some((o) => c.tags[g.title] === o.label)));
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const at = Math.min(page, pages); // a filter can leave fewer pages than the one open
  const first = (at - 1) * PER_PAGE;
  const visible = shown.slice(first, first + PER_PAGE);
  const chips = active.flatMap(({ on }) => on);

  const pickTab = (id) => { setTab(id); setPicked({}); setPage(1); };
  const toggle = (key) => { setPicked((p) => ({ ...p, [key]: !p[key] })); setPage(1); };
  const clear = () => { setPicked({}); setPage(1); };
  // A new page of cards: bring the top of the list back into view (below the fixed header) if it has scrolled away
  const goTo = (n) => {
    setPage(n);
    const top = listTop.current?.getBoundingClientRect().top ?? 0;
    if (top < 80) window.scrollTo({ top: window.scrollY + top - 96 });
  };

  // New cards rise in whenever the tab or filters change
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const q = gsap.utils.selector(root);
      // Only what is on screen: a tab can be empty, and only PCS cards have a bar
      const cardEls = q('[data-m=card]');
      const barEls = q('[data-m=bar]');
      if (cardEls.length) gsap.from(cardEls, { y: 40, opacity: 0, stagger: 0.05, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' });
      if (barEls.length) gsap.from(barEls, { scaleX: 0, transformOrigin: '0 50%', duration: 1.1, delay: 0.3, ease: 'expo.out', stagger: 0.05 });
    });
  }, { scope: root, dependencies: [tab, JSON.stringify(picked), at], revertOnUpdate: true });

  const current = TABS.find((t) => t.id === tab);

  return (
    <>
      {/* 00 Our products: the category tabs on navy, at the top of the page (clear of the fixed header) */}
      {/* The same dark band and blueprint grid as the About and Contact heroes */}
      <section id="catalogue" data-theme="dark" className="relative isolate scroll-mt-20 overflow-hidden bg-brand-navy-deep pt-[128px] pb-[clamp(48px,6vw,80px)] text-white max-sm:pt-[108px]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(45%_70%_at_90%_30%,rgba(0,152,222,.2),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,32px_32px,32px_32px]" />
        <Wrap>
          <BackLink className="mb-5 max-sm:mb-4" />
          <h1 className={cn(titleClass, 'text-white')}>OFFERINGS</h1>
          <Rail short />
          <p className="mt-5 mb-0 max-w-[720px] text-[clamp(1.05rem,1.5vw,1.25rem)] leading-[1.6] text-white/80">One domain. End-to-end expertise. Limitless possibilities.</p>
          <div role="tablist" aria-label="Product categories" className="mt-8 flex max-w-full flex-wrap gap-3">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => pickTab(t.id)}
                className={cn('min-h-11 shrink-0 cursor-pointer rounded-control border px-5 font-mono text-xs font-medium tracking-[.14em] whitespace-nowrap uppercase transition-colors duration-200', tab === t.id ? 'border-white bg-white text-brand-navy' : 'border-white/30 text-white hover:border-[#5CC4F4] hover:bg-white/5')}
              >
                {t.name}
              </button>
            ))}
          </div>
        </Wrap>
      </section>

      <section ref={root} className="bg-surface py-[clamp(40px,5vw,64px)]">
        <Wrap className="grid grid-cols-[250px_minmax(0,1fr)] items-start gap-7 max-lg:grid-cols-1">
          {/* 01 Filters */}
          <aside className="border bg-surface-raised lg:sticky lg:top-24" aria-label="Filters">
            <div className="flex items-center justify-between border-b bg-surface-alt px-5 py-4">
              <div>
                <span className="block text-[13px] text-muted">{current.name} · {inTab.length} items</span>
                <h3 className="m-0 font-mono text-xs font-medium tracking-[.16em] text-heading uppercase not-italic">Filters</h3>
              </div>
              <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="cursor-pointer rounded-control border border-line-control px-3 py-1 font-mono text-xs tracking-[.08em] text-heading uppercase lg:hidden">
                {open ? 'Hide' : 'Show'}
              </button>
            </div>
            <div className={cn('max-lg:hidden', open && 'max-lg:block')}>
              {groups.length === 0 && <p className="m-0 px-5 py-4 text-[14px] text-muted">No filters for this category yet.</p>}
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
            {/* 02 Custom configuration banner: a light panel with the cyan edge the site's feature cards use */}
            <div className="flex flex-wrap items-center justify-between gap-5 border border-l-4 border-l-brand-cyan bg-surface-alt p-[clamp(22px,3vw,32px)]">
              <h3 className="m-0 text-[clamp(1.4rem,2.6vw,2rem)] leading-tight italic">Need a Custom Configuration</h3>
              <Button to="/contact" arrow>Request a Quote</Button>
            </div>

            {/* What is showing, then the ticked filters (each with × to remove it), or "Filters – X" when none is ticked */}
            <p ref={listTop} aria-live="polite" className="mt-6 mb-3 flex items-center gap-2.5 text-[14.5px] text-muted">
              <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-control bg-brand-navy text-[12px] leading-none text-white">✓</span>
              <span>
                Showing <b className="text-heading">{visible.length ? `${first + 1}–${first + visible.length}` : 0}</b> of <b className="text-heading">{shown.length}</b> products {active.length ? 'matching your filters' : `in ${current.name}`}
                {pages > 1 && <> · page {at} of {pages}</>}
              </span>
            </p>
            <div className="flex min-h-10 flex-wrap items-center gap-2" aria-label="Selected filters">
              {chips.length ? chips.map((o) => (
                <span key={o.key} className="inline-flex items-center gap-2 rounded-pill border border-brand-cyan bg-surface-highlight py-1 pr-1 pl-3.5 font-mono text-xs tracking-[.06em] text-heading uppercase">
                  {o.label}
                  <button type="button" onClick={() => toggle(o.key)} aria-label={`Remove ${o.label}`} className="grid size-6 cursor-pointer place-items-center rounded-pill bg-surface-raised text-[14px] leading-none text-muted hover:text-accent">×</button>
                </span>
              )) : (
                <span className="inline-flex rounded-pill border border-dashed border-line-control px-3.5 py-1.5 font-mono text-xs tracking-[.06em] text-muted uppercase">Filters – X</span>
              )}
            </div>

            {/* 03 Product cards */}
            {shown.length ? (
              <ul className="m-0 mt-6 grid list-none grid-cols-3 gap-6 p-0 max-xl:grid-cols-2 max-sm:grid-cols-1">
                {visible.map((c) => <Card key={c.key} c={c} saved={saved.includes(c.key)} onSave={toggleSave} />)}
              </ul>
            ) : inTab.length ? (
              <p className="mt-6 border border-dashed p-8 text-center! text-muted">No products match these filters. <button type="button" onClick={clear} className="cursor-pointer font-semibold text-link underline">Clear filters</button></p>
            ) : (
              <p className="mt-6 border border-dashed p-8 text-center! text-muted">No products in this category yet.</p>
            )}
            <Pagination page={at} pages={pages} onPage={goTo} />
          </div>
        </Wrap>
      </section>
    </>
  );
}

// ---- 04 Closing band -------------------------------------------------------------------------------------------

function BuildWithUs() {
  return (
    <Section data-theme="dark" className="bg-surface-panel text-white">
      <Wrap>
        <h2 className={cn(titleClass, 'max-w-[800px] text-white')}>For Technical Consultation</h2>
        <Rail short />
        <div className="mt-8 flex flex-wrap gap-4">
          <Button to="/contact" arrow lean>Contact Us</Button>
          <Button variant="secondary" href={site.catalogUrl} target="_blank" rel="noopener">Catalogue for Power Storage and Conversion (PDF)</Button>
        </div>
      </Wrap>
    </Section>
  );
}

/** /products — the Products page from the content brief */
export function ProductsShowcasePage() {
  useSeo({
    title: 'Products',
    description: 'FaraDigm offerings: battery energy storage systems (BESS), power conversion systems (PCS) from 20 kW to 100 kW, and defence equipment.',
  });
  return (
    <>
      <Catalogue />
      <BuildWithUs />
    </>
  );
}
