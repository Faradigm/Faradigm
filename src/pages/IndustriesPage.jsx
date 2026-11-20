import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Rail from '../components/ui/Rail.jsx';
import CabinetStage from '../components/industries/CabinetStage.jsx';
import ModuleCabinet from '../components/industries/ModuleCabinet.jsx';
import DataCenters from '../components/industries/DataCenters.jsx';
import Mobility from '../components/industries/Mobility.jsx';
import { WidePage, Wrap, titleClass } from '../components/ui/Layout.jsx';
import { INDUSTRY_RANGES, rangePath } from '../data/industries.js';
import useSeo from '../lib/seo.js';
import { cn } from '../lib/env.js';
import { CARD_W, photoUrl, useCatalog } from '../lib/catalog.js';

// /industries, built from the high-fidelity wireframe (docs/page-wireframes/industries.html): the two ranges on the
// left, the picked one on the right. C&I: its text, the Offerings button, "Built for C&I" and its BESS cabinets.
// EV: its text, a large photo and 4 Power Converters. Data Centers (17 Nov 2026): its six parts (DataCenters.jsx).
// Each range has its own page (17 Nov 2026, so search engines index all three): /industries/c-and-i, /industries/ev
// and /industries/data-centers (and /industries/mobility, 20 Nov 2026), each with its own title, description and H1 (the range's name). /industries shows
// C&I and names /industries/c-and-i as its canonical; the old ?type=bess|pcs|dc links move to the range's page.

/** A product card: the photo on a light panel, the model, one line, and where it goes. */
function Card({ c }) {
  return (
    <li className="min-w-0 snap-start">
      <Link
        to={c.to}
        className="group relative flex h-full flex-col overflow-hidden border bg-surface-raised no-underline transition-[border-color,box-shadow,translate] duration-200 before:absolute before:top-0 before:left-0 before:z-[1] before:h-1 before:w-0 before:bg-brand-cyan before:transition-[width] before:duration-[450ms] before:ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-[3px] hover:border-brand-cyan hover:shadow-[0_18px_36px_-18px_rgba(6,4,72,.35)] hover:before:w-full"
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
  return (
    // tabIndex: with reduced motion this row scrolls sideways, so keyboard users can reach it (and focus pauses the glide)
    <div tabIndex={0} role="region" aria-label="Industries it is built for" className="group/row relative mt-9 overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)] motion-reduce:overflow-x-auto max-sm:[mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      <ul aria-label="Industries" className="m-0 flex w-max list-none p-0 motion-safe:animate-[ind-marquee_34s_linear_infinite] group-hover/row:[animation-play-state:paused] group-focus-within/row:[animation-play-state:paused]">
        {built.map(([id, name]) => <Industry key={id} id={id} name={name} />)}
        {/* The second copy is only there for the loop: hidden from screen readers, and absent when motion is reduced */}
        {built.map(([id, name]) => <Industry key={`${id}-2`} id={id} name={name} hidden />)}
      </ul>
    </div>
  );
}

/** The picked range: name, dashed line, text and its own blocks (Built for and the products follow at full width). */
function RangePanel({ range, cards, Heading = 'h2' }) {
  const Sub = Heading === 'h1' ? 'h2' : 'h3'; // one level under the range's name, so headings never skip a level
  return (
    <div key={range.id} id="range-panel" role="tabpanel" aria-label={range.name} className="min-w-0 motion-safe:animate-[ind-in_.45s_cubic-bezier(.2,.7,.2,1)_both]">
      <div className="flex items-center gap-4 border-b-2 border-dashed border-brand-cyan pb-4">
        {/* Data Centers has no products in the Offering page yet, so its name is not a link */}
        {range.dc ? (
          <Heading className={cn(titleClass, 'm-0 text-heading')}>{range.name}</Heading>
        ) : (
          <Link to={`/products?type=${range.offer || range.id}`} className="group inline-flex items-center gap-4 no-underline">
            <Heading className={cn(titleClass, 'm-0 text-heading')}>{range.name}</Heading>
            <span className="sr-only">See all {range.sub}</span>
          </Link>
        )}
      </div>

      {/* C&I: a headline over the text */}
      {range.lead && (
        <Sub className="mt-6 mb-0 max-w-[860px] font-display text-[clamp(1.35rem,2.3vw,1.85rem)] leading-tight font-extrabold text-heading italic">{range.lead}</Sub>
      )}
      {/* EV: a small line of points (under the headline when there is one) */}
      {range.minis?.map((m, i) => (
        <p key={m} className={cn('mb-0 font-mono text-[11.5px] tracking-[.12em] uppercase', i ? 'mt-1.5 text-muted' : cn(range.lead ? 'mt-3' : 'mt-6', 'text-brand-cyan'))}>{m}</p>
      ))}

      {range.text && <div className={cn('even-lines grid gap-3.5 text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] text-muted', range.lead || range.minis ? 'mt-3' : 'mt-6')}>
        {range.text.map((t, i) => (
          <p key={t} className={cn('m-0', range.text.length > 1 && i === range.text.length - 1 && 'font-semibold text-heading')}>{t}</p>
        ))}
      </div>}

      {/* Data Centers: its six parts */}
      {range.dc && <DataCenters dc={range.dc} />}
      {/* Mobility: its OXTO Flywheel parts */}
      {range.mob && <Mobility mob={range.mob} />}

      {/* C&I: the four value points, each a title and its line (CONTENT 4, 16 Nov 2026). Since 20 Nov 2026 each sits in
          its own highlighted box, the boxes one under another at full width (a single long column) */}
      {range.points && (
        <ul className="mt-7 mb-0 grid list-none grid-cols-1 gap-4 p-0">
          {range.points.map((pt) => (
            <li key={pt.title} className="border border-l-[3px] border-l-brand-cyan bg-surface-alt px-[clamp(18px,2.2vw,26px)] py-5 transition-colors duration-200 hover:border-brand-cyan hover:bg-cyan-100">
              <Sub className="m-0 font-display text-[clamp(1.1rem,1.6vw,1.3rem)] leading-snug font-extrabold text-heading">{pt.title}</Sub>
              <p className="even-lines mt-1.5 mb-0 text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] text-muted">{pt.text}</p>
            </li>
          ))}
        </ul>
      )}

      {range.close && <p className="mt-7 mb-0 text-[clamp(1.05rem,1.4vw,1.2rem)] font-semibold text-heading">{range.close}</p>}

      {range.save && (
        // The line and OFFERINGS on one row, the button at the right end (5 Nov 2026; stacked on phones)
        <div className="mt-7 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-l-[3px] border-brand-cyan bg-cyan-100 px-[clamp(18px,2.4vw,26px)] py-5">
          <b className="font-display text-[clamp(1.1rem,1.7vw,1.35rem)] leading-snug font-extrabold text-brand-navy italic">
            {range.save.map((s, i) => (
              <span key={s} className="inline-block">{i > 0 && <span aria-hidden="true" className="mx-2.5 text-brand-cyan">·</span>}{s}</span>
            ))}
          </b>
          <Button to={`/products?type=${range.id}`} variant="accent" arrow className="shrink-0 max-sm:w-full">OFFERINGS</Button>
        </div>
      )}

      {/* The range's cabinets, cut out and stood together on a stage (EV: three power supplies; C&I: the two BESS) */}
      {range.stage && <CabinetStage key={range.id} items={range.stage} {...range.stageText} />}

    </div>
  );
}

export default function IndustriesPage() {
  const { range: slug } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  // An old ?type= link (shared before 17 Nov 2026) is moved to its range's own page below
  const legacy = !slug ? INDUSTRY_RANGES.find((r) => r.id === params.get('type')) : null;
  const range = INDUSTRY_RANGES.find((r) => r.slug === slug) || legacy || INDUSTRY_RANGES[0];
  useSeo(slug
    ? { title: range.seo.title, description: range.seo.description, crumb: range.name, image: '/og/industries.jpg', schema: { pageType: 'CollectionPage' } }
    : {
      title: 'Industries: C&I, EV, Data Centers & Mobility', // ≤ 60 characters with the site name
      description: 'FaraDigm for C&I, EV and data centers: battery energy storage that shaves peak charges, compact Power Converters for EV charging, ultracapacitors that absorb data center power spikes, and OXTO Flywheels for grid stability.',
      image: '/og/industries.jpg',
      schema: { pageType: 'CollectionPage' },
      canonical: rangePath(INDUSTRY_RANGES[0]), // it shows C&I, whose own page is the one to index
    });
  const { productBySlug } = useCatalog();
  const pick = (r) => navigate(rangePath(r), { replace: true, preventScrollReset: true });
  const tabs = useRef(null);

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
      <section data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep pt-[128px] pb-[clamp(40px,5vw,56px)] text-white max-sm:pt-[108px]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(45%_70%_at_90%_30%,rgba(0,152,222,.2),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,32px_32px,32px_32px]" />
        <Wrap>
          <BackLink className="mb-5 max-sm:mb-4" />
          {/* Just the title (the "C&I energy storage · EV power converters" line is off, team review 4 Nov 2026) */}
          {/* On a range's own page the range's name is the H1 (below), so this title is plain text there */}
          {slug ? <p className={cn(titleClass, 'm-0 font-display text-white')}>INDUSTRIES</p> : <h1 className={cn(titleClass, 'text-white')}>INDUSTRIES</h1>}
          <Rail short />
        </Wrap>
      </section>

      {/* No bottom padding when the products follow straight on (EV); C&I's Built for band needs it */}
      <section className={cn('bg-surface pt-[clamp(40px,5vw,64px)]', range.built ? 'pb-[clamp(40px,5vw,64px)]' : 'pb-0')}>
        <Wrap className="grid grid-cols-[250px_minmax(0,1fr)] items-start gap-[clamp(32px,4.5vw,56px)] max-lg:grid-cols-1">
          {/* The three ranges: a column that stays in view on large screens, three tabs side by side below that */}
          <div ref={tabs} role="tablist" aria-label="Ranges" aria-orientation="vertical" onKeyDown={onKey} className="sticky top-[104px] grid border max-lg:static max-lg:grid-cols-4">
            {INDUSTRY_RANGES.map((r) => {
              const on = r.id === range.id;
              return (
                // Real links to each range's page, so search engines can follow them; the page swaps in place
                <Link
                  key={r.id}
                  to={rangePath(r)}
                  replace
                  preventScrollReset
                  role="tab"
                  data-type={r.id}
                  aria-selected={on}
                  aria-controls="range-panel"
                  tabIndex={on ? 0 : -1}
                  className={cn(
                    'relative grid cursor-pointer no-underline justify-items-start gap-1.5 border-0 border-b px-6 py-7 text-left transition-colors duration-200 last:border-b-0 max-lg:justify-items-center max-lg:border-b-0 max-lg:px-3 max-lg:py-4 max-lg:text-center max-lg:[&+&]:border-l',
                    'before:absolute before:top-0 before:bottom-0 before:left-0 before:w-1 before:origin-top before:bg-brand-red before:transition-transform before:duration-300 max-lg:before:top-auto max-lg:before:right-0 max-lg:before:h-[3px] max-lg:before:w-auto max-lg:before:origin-left',
                    on ? 'bg-brand-navy before:scale-100' : 'bg-surface-raised before:scale-0 hover:bg-surface-alt',
                  )}
                >
                  {/* Just the name (the "BESS offerings" / "Power Converter offerings" line under it is off, 4 Nov 2026) */}
                  {/* One line each ("Data Centers" wrapped onto two, 20 Nov 2026); phones keep wrapping in their narrow tabs */}
                  <b className={cn('font-display text-[clamp(1.4rem,2.1vw,1.85rem)] leading-none font-extrabold whitespace-nowrap italic max-sm:text-[1rem] max-sm:whitespace-normal', on ? 'text-white' : 'text-heading')}>{r.name}</b>
                </Link>
              );
            })}
          </div>
          <RangePanel range={range} cards={cards} Heading={slug ? 'h1' : 'h2'} />
        </Wrap>
      </section>

      {/* Built for C&I: a band from edge to edge of the screen, the industries gliding across it */}
      {range.built && (
        <section key={`built-${range.id}`} aria-labelledby="built-title" className="overflow-hidden border-y bg-surface-alt py-[clamp(40px,5vw,60px)]">
          <Wrap>
            <h2 id="built-title" className="m-0 text-center text-[clamp(1.6rem,3vw,2.1rem)] leading-tight text-heading italic">BUILT FOR {range.name}</h2>
            <Rail short className="mx-auto mt-3" />
          </Wrap>
          <BuiltRow built={range.built} />
        </section>
      )}

      {/* EV: the four Power Converters as modules in a 3D cabinet (16 Nov 2026, replaces its card row); C&I keeps its cards */}
      {range.id === 'pcs' ? (
        <div className="bg-surface pt-[clamp(40px,5vw,64px)]"><ModuleCabinet key={range.id} modules={cards} /></div>
      ) : cards.length > 0 && (
        <section className="bg-surface pb-[clamp(48px,6vw,80px)]">
          <Wrap>
            <ProductRow key={range.id} range={range} cards={cards} />
          </Wrap>
        </section>
      )}
    </WidePage>
  );
}
