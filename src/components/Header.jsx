import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { buildMenu } from '../data/nav.js';
import { useCatalog } from '../lib/catalog.js';
import useOverlay from '../hooks/useOverlay.js';
import useScrollValue from '../hooks/useScrollValue.js';
import { cn, prefersReducedMotion as reduce } from '../lib/env.js';
import Logo from './ui/Logo.jsx';
import Search from './Search.jsx';
import { WideWrap } from './ui/Layout.jsx';
import { uiScale } from '../lib/uiScale.js';

const isScrolled = () => window.scrollY > 30;
const canHover = () => window.matchMedia('(hover: hover)').matches;

// A link inside a dropdown: a router link for pages, a plain anchor for mailto/tel/external. External links and
// links marked `newTab` open in a new tab.
function MenuLink({ link, className, children, ...rest }) {
  if (link.href) {
    const external = link.newTab || link.href.startsWith('http');
    return (
      <a href={link.href} className={className} {...(external && { target: '_blank', rel: 'noopener' })} {...rest}>
        {children}
      </a>
    );
  }
  return <Link to={link.to} className={className} {...rest}>{children}</Link>;
}

const panelLink =
  'group/l flex items-center gap-0 py-1.5 text-[15px] leading-snug text-muted transition-colors duration-150 before:h-0.5 before:w-0 before:shrink-0 before:bg-brand-cyan before:transition-[width,margin] before:duration-300 before:ease-[cubic-bezier(.16,1,.3,1)] hover:text-ink hover:before:mr-2 hover:before:w-3';
const metaClass = 'ml-auto shrink-0 pl-3 font-mono text-[11px] tracking-[.04em] text-muted';
// A second, smaller line under a link's name (e.g. a module's power range)
const detailClass = 'mt-0.5 block font-mono text-[11px] tracking-[.04em] text-muted';

const COL_W = 340; // width of one column in a short dropdown
const PAGE_W = 1200; // matches --container-page
const GUTTER = 24;

const EASE_OUT = 'ease-[cubic-bezier(.16,1,.3,1)]';
const OPEN_DELAY = 80; // ms: a pointer just passing over the nav does not flash a menu
const CLOSE_DELAY = 180; // ms: a short trip outside the menu does not close it

// Motion. Opening slides the menu down (it unrolls from the navbar's edge); leaving slides it back up.
const EASE = 'cubic-bezier(.16,1,.3,1)'; // quick start, soft landing
const EASE_UP = 'cubic-bezier(.4,0,.2,1)'; // rolling back up
const T_OPEN = reduce ? 0 : 420; // slide down
const T_CLOSE = reduce ? 0 : 320; // slide up
const T_MORPH = reduce ? 0 : 380; // card glides between menus
const T_FADE = reduce ? 0 : 220; // contents cross-fade while it glides
const MAX_H = () => window.innerHeight - 110;
// The reveal is a clip from the top edge down; the side/bottom overhang leaves room for the drop shadow
const CLIP_OPEN = 'inset(0px -48px -64px -48px)';
const CLIP_SHUT = 'inset(0px -48px 100% -48px)';

/** Where each menu's dropdown sits (viewport px): 3+ columns span the page, shorter ones centre under their item. */
function measureGeo(menu, anchors) {
  const vw = document.documentElement.clientWidth;
  const k = uiScale();
  const [pageW, gutter, colW] = [PAGE_W * k, GUTTER * k, COL_W * k];
  const pageL = Math.max(gutter, (vw - pageW) / 2);
  const pageR = Math.min(vw - gutter, (vw + pageW) / 2);
  return menu.map((item, i) => {
    if (item.columns.length >= 3) return { left: Math.round(pageL), width: Math.round(pageR - pageL) };
    const width = Math.min(item.columns.length * colW, pageR - pageL);
    const a = anchors[i]?.getBoundingClientRect();
    const centre = a ? a.left + a.width / 2 : vw / 2;
    return { left: Math.round(Math.min(Math.max(centre - width / 2, pageL), pageR - width)), width: Math.round(width) };
  });
}

/**
 * The shared dropdown card (background, border, shadow). It is one element for every menu, so moving
 * from one menu to another glides it to the new position and size instead of swapping boxes.
 */
function MenuCard({ open, swap, box }) {
  const t = open
    ? swap
      ? `left ${T_MORPH}ms ${EASE}, width ${T_MORPH}ms ${EASE}, height ${T_MORPH}ms ${EASE}, clip-path ${T_OPEN}ms ${EASE}`
      : `clip-path ${T_OPEN}ms ${EASE}, visibility 0s`
    : `clip-path ${T_CLOSE}ms ${EASE_UP}, visibility 0s linear ${T_CLOSE}ms`;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-full border border-t-4 border-t-brand-cyan bg-surface-raised shadow-modal max-md:hidden"
      style={{
        left: box.left,
        width: box.width,
        height: box.height,
        clipPath: open ? CLIP_OPEN : CLIP_SHUT,
        visibility: open ? 'visible' : 'hidden',
        transition: t,
      }}
    />
  );
}

/**
 * One menu's contents, laid over the shared card. Only the active one is visible and focusable; while the
 * card glides, the old contents slide out one way and the new ones slide in from the other.
 */
function MenuLayer({ item, index, active, open, swap, geo = { left: 0, width: 0 }, layerRef, close }) {
  // Mounted (hidden) from the start, so even the first hover fades in rather than popping
  if (!item.columns.length) return null; // e.g. Products while the catalogue is still loading
  const shown = open && index === active;
  const side = active === null || index === active ? 0 : index < active ? -1 : 1;
  const gliding = swap && open; // another menu's contents are taking over: cross-fade sideways
  // Opening/closing: the contents unroll and roll up together with the card (same clip, same timing)
  const transition = shown
    ? gliding
      ? `opacity ${T_FADE}ms ${EASE} ${Math.round(T_FADE / 3)}ms, transform ${T_MORPH}ms ${EASE}, clip-path 0s, visibility 0s`
      : `clip-path ${T_OPEN}ms ${EASE}, opacity 0s, transform 0s, visibility 0s`
    : open
      ? `opacity ${T_FADE}ms ${EASE}, transform ${T_MORPH}ms ${EASE}, clip-path 0s, visibility 0s linear ${T_FADE}ms`
      : `clip-path ${T_CLOSE}ms ${EASE_UP}, opacity 0s, transform 0s, visibility 0s linear ${T_CLOSE}ms`;
  return (
    <div
      ref={layerRef}
      inert={!shown}
      data-lenis-prevent
      className="absolute top-full max-h-[calc(100vh-110px)] overflow-y-auto px-8 pt-8 pb-6 max-md:hidden"
      style={{
        left: geo.left,
        width: geo.width,
        clipPath: shown || gliding ? CLIP_OPEN : CLIP_SHUT,
        opacity: shown || !open ? 1 : 0,
        transform: shown || !open ? 'none' : `translateX(${side * 24}px)`,
        visibility: shown ? 'visible' : 'hidden',
        pointerEvents: shown ? 'auto' : 'none',
        transition,
      }}
    >
      {/* "Quiet tiles" (5 Dec 2026, nav.js `tiles`): each column one light grey tile, light cyan under the pointer; a
          tile is a single link (its heading and its link go to the same page). 11 Dec 2026, on request: the link's line
          is in the Offerings menu's grey and weight (text-muted, regular), darkening under the pointer as there.
          (The same day a two-layer tile, grey heading band over a white lower part, was tried and undone.) */}
      {item.tiles ? (
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${item.columns.length}, minmax(0, 1fr))` }}>
          {item.columns.map((col) => (
            <Link key={col.title} to={col.to} onClick={close} className="group/t block min-w-0 bg-surface-alt px-5 py-4 no-underline transition-colors duration-200 hover:bg-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan">
              <span className="block font-display text-[1.1rem] leading-[1.27] font-semibold text-heading">{col.title}</span>
              {col.links.map((l) => (
                <span key={l.label} className="mt-3 block">
                  <span className="flex items-center gap-1.5 text-[15px] leading-snug text-muted transition-colors duration-150 group-hover/t:text-ink">
                    {l.label}
                    <span aria-hidden="true" className="text-brand-cyan transition-transform duration-200 group-hover/t:translate-x-1">→</span>
                  </span>
                  {/* The one-line descriptions under each link ("Battery energy storage", "AC-DC · DC-DC ·
                      Bidirectional"…) are off (9 Dec 2026, on request: the panel was too tall); still in data/nav.js */}
                </span>
              ))}
            </Link>
          ))}
        </div>
      ) : (
      <div className="grid gap-x-10" style={{ gridTemplateColumns: `repeat(${item.columns.length}, minmax(0, 1fr))` }}>
        {item.columns.map((col) => (
          <div key={col.title} className="min-w-0">
            <Link to={col.to} onClick={close} className="block border-b pb-4 font-display text-[1.1rem] leading-[1.27] font-semibold text-heading transition-colors duration-200 hover:text-link">
              {col.title}
            </Link>
            <ul className="mt-4 grid">
              {col.links.map((l) => (
                <li key={l.label}>
                  <MenuLink link={l} className={panelLink} onClick={close}>
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {l.label}
                      {l.detail && <span className={detailClass}>{l.detail}</span>}
                    </span>
                    {l.meta && <span className={metaClass}>{l.meta}</span>}
                  </MenuLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      )}
      {item.footer && (
        <ul className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-1 border-t pt-4">
          {item.footer.map((l) => (
            <li key={l.label}>
              <MenuLink link={l} onClick={close} className={cn(panelLink, l.strong && 'font-semibold text-link hover:text-heading')}>{l.label}</MenuLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Chevron({ open }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true" className={cn('size-4 transition-transform duration-200', open && 'rotate-180')}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const catalog = useCatalog();
  const menu = useMemo(() => buildMenu(catalog), [catalog]);
  const [drawer, setDrawer] = useState(false); // mobile drawer
  // desktop: index of the open dropdown, and whether it replaced another open one (see MenuLayer)
  const [{ i: hover, swap }, setMenu] = useState({ i: null, swap: false });
  const [accordion, setAccordion] = useState(null); // mobile: index of the expanded group
  const scrolled = useScrollValue(isScrolled);
  const timer = useRef(null);
  const anchors = useRef([]); // nav item elements, to centre short dropdowns under them
  const layers = useRef([]); // each menu's contents, measured for the card height
  const [last, setLast] = useState(null); // the menu the card shows (kept while it fades out)
  const [geo, setGeo] = useState([]);
  const [cardH, setCardH] = useState(0);
  const open = hover !== null && Boolean(menu[hover]?.columns.length);
  // The menu the card and its contents belong to. While a menu closes it stays the last one shown, also when the
  // pointer has moved on to an item with no menu (Home, About Us, Contact Us): following that item (10 Dec 2026) sent
  // the white card off to a zero-width box under it, so the Industries tiles rolled up on bare navy and the card's
  // side borders showed as a thin vertical line under "Home"
  const current = open ? hover : last;

  const setHover = (i) => {
    clearTimeout(timer.current);
    // Glide only from a menu that actually showed a dropdown; otherwise the card fades in where it belongs
    setMenu((m) => (m.i === i ? m : { i, swap: m.i !== null && i !== null && Boolean(menu[m.i]?.columns.length) }));
  };
  // Hover intent: open after a short pause (at once when a menu is already open), close after a grace period
  const hoverIn = (i) => {
    clearTimeout(timer.current);
    if (hover !== null) setHover(i);
    else timer.current = setTimeout(() => setHover(i), OPEN_DELAY);
  };
  const hoverOut = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setHover(null), CLOSE_DELAY);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  // Before paint: place every dropdown, then size the card to the active one, so nothing jumps on screen
  useLayoutEffect(() => {
    if (!open) return undefined;
    setLast(hover);
    const place = () => setGeo(measureGeo(menu, anchors.current));
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open, hover, menu]);
  useLayoutEffect(() => {
    const el = current !== null && layers.current[current];
    if (el) setCardH(Math.min(el.scrollHeight, MAX_H()) + 1); // + the card's bottom border
  }, [current, geo]);

  const closeAll = () => {
    setDrawer(false);
    setHover(null);
  };
  useEffect(closeAll, [pathname]);

  useOverlay(drawer); // holds the page still behind it and hides what floats over the page
  // Esc or widening the window closes things
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && closeAll();
    const onResize = () => window.innerWidth > 920 && setDrawer(false);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [drawer]);

  // Touch tablets (>920px, no hover): the first tap opens the dropdown, the second follows the link
  const onTopClick = (e, i) => {
    if (!menu[i].plain && window.innerWidth > 920 && !canHover() && hover !== i) {
      e.preventDefault();
      setHover(i);
    }
  };

  const bar = 'absolute right-3 left-3 h-0.5 bg-heading transition-[transform,opacity] duration-300';

  return (
    <header
      onMouseLeave={() => canHover() && hoverOut()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHover(null)}
      className={cn(
        // A bar with a hairline underneath. The fill (and its blur) lives on ::before, not the header itself, so
        // the header never becomes the containing block for the fixed-position mobile drawer.
        // 27 Nov 2026: a little shorter (was py-4, and py-2 once scrolled)
        'fixed inset-x-0 top-0 z-50 py-2.5 shadow-[0_1px_0_var(--border)] transition-[padding,box-shadow] duration-300 before:absolute before:inset-0 before:-z-10 before:bg-surface before:transition-[background-color] before:duration-300',
        scrolled && 'py-1.5',
        // Scrolled down: the bar turns slightly see-through (no blur). It stays solid while a dropdown is
        // open, so the menu card reads as one piece with the bar.
        scrolled && !open && !drawer && 'before:bg-surface/80',
      )}
    >
      <MenuCard open={open} swap={swap} box={{ ...(geo[current] || { left: 0, width: 0 }), height: cardH }} />
      {/* The full-screen column, as the footer */}
      <WideWrap className="flex items-center justify-between gap-6">
        <Logo priority />
        <nav aria-label="Primary">
          <div
            onClick={closeAll}
            className={cn(
              'fixed inset-0 -z-10 hidden bg-[rgba(3,2,47,.45)] backdrop-blur-sm transition-[opacity,visibility] duration-300',
              drawer ? 'max-md:visible max-md:block max-md:opacity-100' : 'max-md:invisible max-md:block max-md:opacity-0',
            )}
          />
          <div
            id="navLinks"
            className={cn(
              'flex items-center gap-1',
              'max-md:fixed max-md:inset-y-0 max-md:right-0 max-md:w-[min(360px,88vw)] max-md:flex-col max-md:items-stretch max-md:gap-0 max-md:overflow-y-auto max-md:border-l max-md:bg-surface max-md:px-[22px] max-md:pb-[30px] max-md:shadow-modal max-md:overscroll-contain',
              drawer
                ? 'max-md:visible max-md:translate-x-0 max-md:[transition:transform_.4s_cubic-bezier(.2,.7,.2,1)]'
                : 'max-md:invisible max-md:translate-x-full max-md:[transition:transform_.4s_cubic-bezier(.2,.7,.2,1),visibility_0s_linear_.4s]',
            )}
          >
            {/* Phones: the strip the × sits on stays put, so the menu scrolls away under it, not behind the bare × */}
            <div aria-hidden="true" className="hidden max-md:sticky max-md:top-0 max-md:z-10 max-md:order-first max-md:-mx-[22px] max-md:mb-3 max-md:block max-md:h-[76px] max-md:shrink-0 max-md:bg-surface" />
            <Search onNavigate={closeAll} className="max-md:order-first max-md:mb-4 md:order-last md:ml-3" />
            {menu.map((item, i) => (
              <div
                key={item.label}
                ref={(el) => { anchors.current[i] = el; }}
                onMouseEnter={() => canHover() && hoverIn(i)}
                onFocus={() => window.innerWidth > 920 && setHover(i)}
                className="max-md:border-b"
              >
                <div className="flex items-center">
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={(e) => onTopClick(e, i)}
                    {...(!item.plain && { 'aria-haspopup': 'true', 'aria-expanded': hover === i })}
                    className={({ isActive }) =>
                      cn(
                        'relative rounded-control px-3.5 py-2.5 font-sans text-[15px] font-medium text-muted transition-colors duration-200 hover:text-ink max-lg:px-2.5 max-lg:text-sm max-md:flex-1 max-md:px-0 max-md:py-3.5 max-md:text-[17px]',
                        // Underline grows out from the centre on hover and stays for the open menu / current page
                        'after:absolute after:inset-x-3.5 after:bottom-0 after:h-0.5 after:origin-center after:scale-x-0 after:bg-brand-cyan after:transition-transform after:duration-300 hover:after:scale-x-100 max-lg:after:inset-x-2.5 max-md:after:hidden motion-reduce:after:transition-none',
                        'after:ease-[cubic-bezier(.16,1,.3,1)]',
                        (isActive || hover === i) && 'text-ink after:scale-x-100',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                  {!item.plain && <button
                    type="button"
                    aria-label={`${accordion === i ? 'Collapse' : 'Expand'} ${item.label}`}
                    aria-expanded={accordion === i}
                    onClick={() => setAccordion(accordion === i ? null : i)}
                    className="hidden size-11 place-items-center text-muted max-md:grid"
                  >
                    <Chevron open={accordion === i} />
                  </button>}
                </div>
                <MenuLayer item={item} index={i} active={current} open={open} swap={swap} geo={geo[i]} layerRef={(el) => { layers.current[i] = el; }} close={closeAll} />
                {/* Mobile: the same groups as an accordion inside the drawer */}
                {/* grid-rows 0fr -> 1fr animates to the content's real height */}
                <div
                  inert={accordion !== i}
                  className={cn(
                    'hidden transition-[grid-template-rows,opacity] duration-300 max-md:grid motion-reduce:transition-none',
                    EASE_OUT,
                    accordion === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                  )}
                >
                <div className="min-h-0 overflow-hidden">
                <div className="pb-3 pl-1">
                  {item.columns.map((col) => (
                    <div key={col.title} className="mb-3">
                      <Link to={col.to} onClick={closeAll} className="block py-1.5 font-mono text-xs font-medium tracking-[.14em] text-heading uppercase">{col.title}</Link>
                      <ul>
                        {col.links.map((l) => (
                          <li key={l.label}>
                            <MenuLink link={l} onClick={closeAll} className="block border-l-2 py-1.5 pl-3 text-[15px] text-muted hover:border-brand-cyan hover:text-ink"><span>{l.label}</span>{l.meta && <span className="ml-2 font-mono text-[11px] text-muted">{l.meta}</span>}{l.detail && <span className={detailClass}>{l.detail}</span>}</MenuLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {item.footer && (
                    <ul className="mb-3 border-t pt-3">
                      {item.footer.map((l) => (
                        <li key={l.label}>
                          <MenuLink link={l} onClick={closeAll} className={cn('block py-1.5 text-[15px] text-muted hover:text-ink', l.strong && 'font-semibold text-link')}>{l.label}</MenuLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            aria-label={drawer ? 'Close menu' : 'Open menu'}
            aria-expanded={drawer}
            aria-controls="navLinks"
            onClick={() => setDrawer((o) => !o)}
            className="relative z-[2] hidden size-[46px] rounded-control border-2 border-line-control bg-transparent max-md:block"
          >
            <span className={cn(bar, 'top-[15px]', drawer && 'translate-y-1.5 rotate-45')} />
            <span className={cn(bar, 'top-[21px]', drawer && 'opacity-0')} />
            <span className={cn(bar, 'top-[27px]', drawer && '-translate-y-1.5 -rotate-45')} />
          </button>
        </nav>
      </WideWrap>
    </header>
  );
}
