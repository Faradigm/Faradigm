import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import Rail from '../components/ui/Rail.jsx';
import DataCenters from '../components/industries/DataCenters.jsx';
import Mobility from '../components/industries/Mobility.jsx';
import LineIcon from '../components/industries/LineIcon.jsx';
import { usePhone } from '../hooks/useEvenWords.jsx';
import { Even, Features, Opening, bleed, evenFit, h2, h3item, note, part, small } from '../components/industries/parts.jsx';
import { WidePage, Wrap, titleClass } from '../components/ui/Layout.jsx';
import { INDUSTRY_RANGES, rangePath } from '../data/industries.js';
import useSeo from '../lib/seo.js';
import { videoLd } from '../lib/openingVideo.js';
import { cn } from '../lib/env.js';
import { CARD_W, photoUrl, useCatalog } from '../lib/catalog.js';
import { uiScale } from '../lib/uiScale.js';

// /industries, built from the high-fidelity wireframe (docs/page-wireframes/industries.html): the two ranges on the
// left, the picked one on the right. C&I: its text, the Offerings button, "Built for C&I" and its BESS cabinets.
// EV: its text, a large photo and 4 Power Converters. Data Centers (17 Nov 2026): its six parts (DataCenters.jsx).
// Each range has its own page (17 Nov 2026, so search engines index all three): /industries/c-and-i, /industries/ev
// and /industries/data-centers (and /industries/mobility, 20 Nov 2026), each with its own title, description and H1 (the range's name). /industries shows
// C&I and names /industries/c-and-i as its canonical; the old ?type=bess|pcs|dc links move to the range's page.

const SITE_URL = import.meta.env.VITE_SITE_URL || '';

/** A product card: the photo on a light panel, the model, one line, and where it goes. */
function Card({ c }) {
  return (
    <li className="min-w-0 snap-start">
      <Link
        to={c.to}
        className="hl-box group relative flex h-full flex-col overflow-hidden border no-underline before:absolute before:top-0 before:left-0 before:z-[1] before:h-1 before:w-0 before:bg-brand-cyan before:transition-[width] before:duration-[450ms] before:ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-[3px] hover:border-brand-cyan hover:shadow-[0_18px_36px_-18px_rgba(6,4,72,.35)] hover:before:w-full"
      >
        {/* Cut-out photos stand on white, so only the product shows; other photos keep the light panel */}
        <span className={`grid place-items-center overflow-hidden p-4 ${c.cutout ? 'h-[180px] bg-white' : 'h-[200px] bg-surface-alt'}`}>
          {c.img
            ? <img src={c.img} alt={c.model} width="640" height="360" loading="lazy" decoding="async" className={`${c.cutout ? 'h-[148px]' : 'h-[168px]'} w-full object-contain ${c.cutout ? 'drop-shadow-[0_8px_12px_rgba(3,2,47,.18)]' : ''}`} />
            : <span className="font-mono text-[11px] tracking-[.12em] text-muted uppercase">Photo to come</span>}
        </span>
        <span className="flex flex-1 flex-col gap-1.5 px-5 pt-4 pb-5">
          <b className="font-mono text-[15px] font-medium tracking-[.03em] text-heading [overflow-wrap:anywhere]">{c.model}</b>
          <span className="text-sm leading-[21px] text-muted">{c.line}</span>
          <span className="mt-auto pt-3 font-mono text-xs tracking-[.12em] text-link uppercase">{c.cta} →</span>
        </span>
      </Link>
    </li>
  );
}

/** The range's products in one row; ‹ › scroll it and hide when every card fits. */
function ProductRow({ range, cards }) {
  const list = useRef(null);
  const [fits, setFits] = useState(true);
  useEffect(() => {
    const el = list.current;
    if (!el) return undefined;
    const check = () => setFits(el.scrollWidth <= el.clientWidth + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cards.length]);
  const go = (dir) => list.current?.scrollBy({ left: dir * list.current.clientWidth * 0.8, behavior: 'smooth' });
  const arrow = 'grid size-10 cursor-pointer place-items-center rounded-full border bg-surface-raised text-xl leading-none text-heading transition-colors duration-200 hover:border-brand-navy hover:bg-brand-navy hover:text-white';

  return (
    <div className="mt-[clamp(40px,5vw,60px)]">
      {/* The "BESS offerings · 3 products" label is off (team review, 4 Nov 2026); the arrows show only when needed */}
      {!fits && (
        <div className="mb-4 flex items-center justify-end gap-2.5">
          <button type="button" aria-label="Scroll back" onClick={() => go(-1)} className={arrow}>‹</button>
          <button type="button" aria-label="Scroll on" onClick={() => go(1)} className={arrow}>›</button>
        </div>
      )}
      <ul ref={list} className="m-0 grid list-none auto-cols-[minmax(220px,300px)] grid-flow-col justify-center gap-[18px] max-sm:justify-start overflow-x-auto scroll-smooth p-0 pb-1.5 [scroll-snap-type:x_mandatory] max-sm:auto-cols-[78%]">
        {/* Each card at most 300 px wide, the row centred (5 Nov 2026: they stretched across the whole column). On phones
            the row is wider than the screen, so it starts at the left: centred, its start was pushed out of scroll reach */}
        {cards.map((c) => <Card key={c.model} c={c} />)}
      </ul>
    </div>
  );
}

/** One industry: a small round picture with its name under it. */
function Industry({ id, name, hidden }) {
  return (
    <li aria-hidden={hidden || undefined} className={cn('group/ind mr-[clamp(12px,2vw,28px)] grid w-[124px] shrink-0 content-start justify-items-center gap-3 text-center max-sm:w-[100px]', hidden && 'motion-reduce:hidden')}>
      <img
        src={`/industries/${id}-320.webp`}
        sizes="96px"
        srcSet={`/industries/${id}-320.webp 320w, /industries/${id}.webp 600w`}
        alt={hidden ? '' : `${name} illustration`}
        width="320"
        height="320"
        loading="lazy"
        decoding="async"
        className="size-24 rounded-full shadow-[0_10px_22px_-12px_rgba(6,4,72,.4)] ring-1 ring-line transition-transform duration-300 group-hover/ind:-translate-y-1 max-sm:size-[76px]"
      />
      <span className="text-[13.5px] leading-snug font-semibold text-heading max-sm:text-[12.5px]">{name}</span>
    </li>
  );
}

/**
 * Built for C&I: the industries in one straight line that glides from right to left without end (the list is
 * drawn twice and moved by half its width; spacing is a right margin on each item, so half is exactly one copy). It runs
 * the full width of the screen, pauses under the pointer or keyboard focus, and its edges fade out.
 * With reduced motion it stands still as a row you can swipe.
 */
function BuiltRow({ built }) {
  // It glides only while on screen (29 Dec 2026, lag): it used to run on, unseen, under the rest of the page
  const row = useRef(null);
  useEffect(() => {
    const el = row.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute('data-off', !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    // tabIndex: with reduced motion this row scrolls sideways, so keyboard users can reach it (and focus pauses the glide)
    <div ref={row} tabIndex={0} role="region" aria-label="Industries it is built for" className="group/row relative mt-9 overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)] motion-reduce:overflow-x-auto max-sm:[mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      <ul aria-label="Industries" className="m-0 flex w-max list-none p-0 motion-safe:animate-[ind-marquee_100s_linear_infinite] group-hover/row:[animation-play-state:paused] group-data-off/row:[animation-play-state:paused] group-focus-within/row:[animation-play-state:paused]">
        {/* 23 Nov 2026: each half holds the list three times, so a half is always wider than the screen and the line never
            runs out (the glide moves one half). Only the first set is read out; the rest are there for the loop */}
        {[0, 1, 2, 3, 4, 5].flatMap((k) => built.map(([id, name]) => <Industry key={`${id}-${k}`} id={id} name={name} hidden={k > 0} />))}
      </ul>
    </div>
  );
}

/** EV · "This is more than a module": the headline and its line on the left, the four points with a line over each. */
function EvMore({ more }) {
  const phone = usePhone();
  return (
    <section aria-labelledby="ev-more" className={cn(part, bleed, 'grid grid-cols-[minmax(0,.9fr)_minmax(0,2fr)] items-start gap-[clamp(24px,4vw,56px)] max-lg:grid-cols-1')}>
      <div>
        <h2 id="ev-more" className={h2}>{more.title}</h2>
        {/* Its line edge to edge, the last one too (10 Dec 2026); kept at the headline's left edge, not centred */}
        <Even k={more.text} className="mx-0"><p {...(phone ? { 'data-phone-box': '0.72', 'data-phone-fit': '0.94,1' } : { 'data-fill': 'tracking' })} className={cn(note, 'mt-2.5 hyphens-none')}>{more.text}</p></Even>
      </div>
      <ul className="m-0 grid list-none grid-cols-4 gap-x-[clamp(16px,2vw,28px)] gap-y-6 p-0 max-xl:grid-cols-2 max-sm:grid-cols-1">
        {more.items.map((it) => (
          <li key={it.title} className="hl-box rounded-md border border-t-[3px] border-t-brand-cyan p-[clamp(16px,1.8vw,22px)]">
            <Even k={it.text}>
              <h3 className={h3item}>{it.title}</h3>
              {/* Phones (29 Dec 2026): one full line, or two lines of one length (PhoneEven), as on Data Centers */}
              <p {...evenFit(phone)} className={cn(small, 'max-sm:text-balance!')}>{it.text}</p>
            </Even>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The picked range (new wireframes, 21 Nov 2026): the opening, then the range's own parts. "Built for", the closing
 * band and any product row follow at full width (IndustriesPage below).
 */
function RangePanel({ range, Heading = 'h2' }) {
  return (
    <div key={range.id} id="range-panel" role="tabpanel" aria-label={range.name} className="min-w-0 motion-safe:animate-[ind-in_.45s_cubic-bezier(.2,.7,.2,1)_both]">
      <Opening open={range.open} Heading={Heading} />
      {range.features && <Features f={range.features} id={`${range.id}-features`} />}
      {range.more && <EvMore more={range.more} />}
      {range.dc && <DataCenters dc={range.dc} />}
      {range.mob && <Mobility mob={range.mob} />}
    </div>
  );
}

/** Built for EV makers: a drawing in a coloured ring and a name each, five across (they all fit, so it stands still). */
function MakersRow({ items }) {
  return (
    <ul className="m-0 mt-9 grid list-none grid-cols-5 gap-x-4 gap-y-7 p-0 max-lg:grid-cols-3 max-sm:grid-cols-2">
      {items.map((m) => (
        <li key={m.name} className="group/mk grid content-start justify-items-center gap-3 text-center">
          <span className="grid size-24 place-items-center rounded-full border-2 bg-surface-raised text-brand-navy transition-[translate,background-color,box-shadow] duration-300 group-hover/mk:-translate-y-1 group-hover/mk:bg-cyan-100 group-hover/mk:shadow-[0_14px_28px_-14px_rgba(6,4,72,.45)] max-sm:size-[76px]" style={{ borderColor: m.ring }}>
            <LineIcon name={m.icon} size={34} />
          </span>
          <span className="text-[13.5px] leading-snug font-semibold text-heading max-sm:text-[12.5px]">{m.name}</span>
        </li>
      ))}
    </ul>
  );
}

export default function IndustriesPage() {
  const { range: slug } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  // An old ?type= link (shared before 17 Nov 2026) is moved to its range's own page below
  const legacy = !slug ? INDUSTRY_RANGES.find((r) => r.id === params.get('type')) : null;
  const range = INDUSTRY_RANGES.find((r) => r.slug === slug) || legacy || INDUSTRY_RANGES[0];
  // The opening video for search engines (22 Dec 2026, SEO audit: the <video> gets its address only on play, so without
  // this a crawler sees no video): a VideoObject, described in the page's own words
  const video = range.open?.video && videoLd({ ...range.open.video, desc: range.seo.description }, `${SITE_URL}${rangePath(range)}`);
  useSeo(slug
    ? { title: range.seo.title, description: range.seo.description, crumb: range.name, image: '/og/industries.jpg', schema: { pageType: 'CollectionPage', items: video ? [video] : [] } }
    : {
      title: 'Industries: C&I, EV, Data Centers, Mobility & Defence', // ≤ 60 characters with the site name
      description: 'FaraDigm for C&I, EV and data centers: battery energy storage that shaves peak charges, compact Power Converters for EV charging, ultracapacitors that absorb data center power spikes, and OXTO Flywheels for grid stability.',
      image: '/og/industries.jpg',
      schema: { pageType: 'CollectionPage' },
      canonical: rangePath(INDUSTRY_RANGES[0]), // it shows C&I, whose own page is the one to index
    });
  const { productBySlug } = useCatalog();
  const pick = (r) => navigate(rangePath(r), { replace: true, preventScrollReset: true });
  const tabs = useRef(null);
  // Picking a range from the tabs further down the page: start the new range at its top
  const toPanel = () => requestAnimationFrame(() => {
    const top = document.getElementById('range-panel')?.getBoundingClientRect().top;
    if (top !== undefined && top < 0) window.scrollTo({ top: window.scrollY + top - 150 * uiScale() });
  });
  // The sticky tabs sit under the fixed header, whose height changes as it shrinks on scroll
  useEffect(() => {
    const hdr = document.querySelector('header');
    if (!hdr) return undefined;
    const set = () => document.documentElement.style.setProperty('--hdr', `${Math.round(hdr.getBoundingClientRect().height)}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(hdr);
    return () => ro.disconnect();
  }, []);

  // The cards open the Offering page on that product (its card outlined, tagged "From Industries");
  // Power Converter photos come from the catalogue (same model)
  const cards = range.products.map((c) => {
    const p = range.id === 'pcs' ? productBySlug(c.model.toLowerCase()) : null;
    return { ...c, img: c.img || (p ? photoUrl(p, CARD_W) : null), to: `/products?product=${encodeURIComponent(c.model)}&from=Industries`, cta: 'View in Offering' };
  });

  // Arrow keys move through the three ranges (up/left back, down/right on, wrapping round)
  const onKey = (e) => {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const n = INDUSTRY_RANGES.length;
    const d = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1;
    const next = INDUSTRY_RANGES[(INDUSTRY_RANGES.indexOf(range) + d + n) % n];
    pick(next);
    tabs.current?.querySelector(`[data-type=${next.id}]`)?.focus();
  };

  if (legacy) return <Navigate to={rangePath(legacy)} replace />;
  if (slug && !INDUSTRY_RANGES.some((r) => r.slug === slug)) return <Navigate to="/industries" replace />;

  return (
    // Laid out across the full screen, lined up with the header and the footer
    <WidePage>
      {/* A short heading on navy, so the two ranges sit near the top of the screen (clear of the fixed header) */}
      <section data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep pt-[128px] pb-[clamp(24px,3vw,36px)] text-white max-sm:pt-[108px]">
        {/* The grid and glow fade out toward the bottom (4 Dec 2026), so they don't stop in a line above the tabs */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 [mask-image:linear-gradient(#000_45%,transparent)] bg-[radial-gradient(45%_70%_at_90%_30%,rgba(0,152,222,.2),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,32px_32px,32px_32px]" />
        <Wrap>
          {/* Just the title (the "C&I energy storage · EV power converters" line is off, team review 4 Nov 2026) */}
          {/* On a range's own page the range's name is the H1 (below), so this title is plain text there */}
          {slug ? <p className={cn(titleClass, 'm-0 font-display text-white')}>INDUSTRIES</p> : <h1 className={cn(titleClass, 'text-white')}>INDUSTRIES</h1>}
          <Rail short />
          {/* The same line as under OFFERINGS (4 Dec 2026, on request), set the same way */}
          {/* Phones (21 Dec 2026): one sentence a line, the two long ones edge to edge (PhoneEven, data-phone-phrases) */}
          <p data-phone-phrases="" className="mt-5 mb-0 max-w-[620px] text-[clamp(1.05rem,1.5vw,1.25rem)] leading-[1.6] text-white/80">One domain. End-to-End expertise. Limitless possibilities.</p>
        </Wrap>
      </section>

      {/* No bottom padding when the products follow straight on (EV); C&I's Built for band needs it */}
      {/* The ranges as a row of tabs (new wireframe, 21 Nov 2026), kept in view under the header all the way down the
          page, so the range can be changed from anywhere (21 Nov 2026). 4 Dec 2026: in the navy band, under the title
          (it was a white strip below the band); the strip carries on in navy while it sticks under the header */}
      <div data-theme="dark" className="sticky top-[var(--hdr,64px)] z-40 bg-brand-navy-deep">
        <Wrap>
          <div ref={tabs} role="tablist" aria-label="Ranges" aria-orientation="horizontal" onKeyDown={onKey} className="flex flex-wrap gap-2 pt-1 pb-[clamp(20px,2.4vw,28px)]">
            {INDUSTRY_RANGES.map((r) => {
              const on = r.id === range.id;
              return (
                // Real links to each range's page, so search engines can follow them; the page swaps in place
                <Link
                  key={r.id}
                  to={rangePath(r)}
                  replace
                  preventScrollReset
                  onClick={toPanel}
                  role="tab"
                  data-type={r.id}
                  aria-selected={on}
                  aria-controls="range-panel"
                  tabIndex={on ? 0 : -1}
                  className={cn(
                    'rounded-sm border px-5 py-2.5 font-display text-[15px] leading-none font-extrabold whitespace-nowrap italic no-underline transition-colors duration-200 max-sm:px-3.5 max-sm:text-[13.5px]',
                    // On the navy: the open range in white, the others outlined in white, lit cyan under the pointer
                    on ? 'border-white bg-white text-brand-navy' : 'border-white/30 bg-white/5 text-white hover:border-[#5CC4F4] hover:text-[#5CC4F4]',
                  )}
                >
                  {r.name}
                </Link>
              );
            })}
            {/* Defence (25 Nov 2026): not a range on this page; its tab opens a page of its own (pages/DefencePage.jsx) */}
            <Link
              to="/industries/defence"
              className="rounded-sm border border-white/30 bg-white/5 px-5 py-2.5 font-display text-[15px] leading-none font-extrabold whitespace-nowrap text-white italic no-underline transition-colors duration-200 hover:border-[#5CC4F4] hover:text-[#5CC4F4] max-sm:px-3.5 max-sm:text-[13.5px]"
            >
              Defence
            </Link>
          </div>
        </Wrap>
      </div>

      <section className="bg-surface pt-[clamp(28px,4vw,48px)] pb-[clamp(40px,5vw,64px)]">
        <Wrap>
          <div>
          <RangePanel range={range} Heading={slug ? 'h1' : 'h2'} />
          </div>
        </Wrap>
      </section>

      {/* Built for: a band from edge to edge of the screen. C&I: its industries gliding across it; EV: its makers */}
      {(range.built || range.makers) && (
        <section key={`built-${range.id}`} aria-labelledby="built-title" className={cn('overflow-hidden py-[clamp(40px,5vw,60px)]', range.built ? 'border-y bg-surface-alt' : 'bg-surface pt-0')}>
          <Wrap>
            <h2 id="built-title" className="m-0 text-center text-[clamp(1.6rem,3vw,2.1rem)] leading-tight text-heading uppercase italic">{range.makers ? range.makers.title : `Built for ${range.name}`}</h2>
            <Rail short className="mx-auto mt-3" />
            {range.makers && <MakersRow items={range.makers.items} />}
          </Wrap>
          {range.built && <BuiltRow built={range.built} />}
        </section>
      )}

      {/* The closing band: the line, a short note and the range's button on navy */}
      {range.band && (
        <section className={cn('bg-surface pb-[clamp(48px,6vw,80px)]', range.built ? 'pt-[clamp(40px,5vw,64px)]' : 'pt-0')}>
          <Wrap>
            <div data-theme="dark" className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5 bg-brand-navy-deep px-[clamp(20px,3.5vw,44px)] py-[clamp(26px,3.5vw,38px)] text-white">
              <div>
                {/* Phones (21 Dec 2026): the slogan one sentence a line, edge to edge; its line on one full line, by size (PhoneEven) */}
                <h2 data-phone-phrases="" className="m-0 font-display text-[clamp(1.5rem,2.8vw,2.1rem)] leading-tight font-extrabold italic">{range.band.title}</h2>
                <p data-phone-size="0.85,1" data-phone-fit="0.9,1" className="mt-2 mb-0 text-[clamp(1rem,1.3vw,1.0625rem)] text-white/80">{range.band.text}</p>
              </div>
              <Button to={range.band.button.to} variant="primary" arrow className="shrink-0 max-sm:w-full">{range.band.button.label}</Button>
            </div>
          </Wrap>
        </section>
      )}

      {/* EV's module cabinet ("Pick a module") moved to the Offerings page, Power Converters (20 Nov 2026); EV shows no
          product row. Other ranges show their cards when they have any */}
      {range.id !== 'pcs' && cards.length > 0 && (
        <section className="bg-surface pb-[clamp(48px,6vw,80px)]">
          <Wrap>
            <ProductRow key={range.id} range={range} cards={cards} />
          </Wrap>
        </section>
      )}
    </WidePage>
  );
}
