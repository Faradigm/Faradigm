import { Fragment, useEffect, useRef, useState } from 'react';
import { useFillEffect } from '../hooks/useEvenWords.jsx';
import { Link, Navigate, useParams } from 'react-router-dom';
import Logo from '../components/ui/Logo.jsx';
import { WidePage, Wrap, WideWrap } from '../components/ui/Layout.jsx';
import Contact from '../components/Contact.jsx';
import logoImg from '../assets/logo-small.webp';
import { footerColumns } from '../data/content.js';
import { BASE, confidential, contactTo, defenceFooter, defenceHome, defenceTabs, engineer, offerings, offeringsTo, solutions, standards } from '../data/defence.js';
import useSeo from '../lib/seo.js';
import { breaksHold, fillAll, fillBreaks, fillCard, fillRow } from '../lib/evenLines.js';
import { gsap, ScrollTrigger, useGSAP, MOTION, FINE, marquee, playInView } from '../lib/motion.js';
import { cn } from '../lib/env.js';

const ORIGIN = import.meta.env.VITE_SITE_URL || ''; // for the offerings list's links in the page's structured data

// Industries · Defence, opened from the "Defence" tab on the Industries page (28 Nov 2026). Its own header, tabs and
// green footer (the site's header and footer are left off it, App.jsx Layout), with these views:
//   /industries/defence                         Home (the "Defense-Home" brief)
//   /industries/defence/solutions               opens the first solution (30 Nov 2026: the "Overview" was taken off)
//   /industries/defence/solutions/<slug>        one solution (from "FaraDigm – Defense solutions (2).html")
//   /industries/defence/offerings               the equipment behind the four solutions (2 Dec 2026)
//   /industries/defence/our-engineer-sahab      Sanjeev Kumar's story, photo and four field photos
//   /industries/defence/contact                 the site's enquiry card
// Opening the page plays the Defence opening: two olive blast doors with a radar, the logo and DEFENCE, that part to
// show the page (the site's own intro is skipped here). The motion is GSAP (the end of this file), the looks are the
// .def-* rules in index.css. Visitors who ask their device for reduced motion get the finished, still page.
// The words are in data/defence.js. Sign in: the gated part isn't built yet, so its buttons show but don't act.
// (25–28 Nov 2026 the page was a navy band with "DEFENCE" and a "Content coming soon" block.)

const OLIVE = '#556B2F';
const INK = '#2B3310'; // text on white and the light olive bands
const PALE = '#E6EBD2'; // text on olive
const ACCENT = '#C5DA8F';
const BAND = '#F3F6E6';
const BAND_DEEP = '#E8EDD6'; // the tinted bands: deep enough to tell them from the white ones (2 Dec 2026)
const EDGE = '#DCDFCB';
const DEEP = '#2B3714'; // the darkest olive, behind the photos on the tactical heads

/** A heading split into words that rise out of a mask (GSAP: data-w). The words stay plain text for screen readers. */
function Words({ text }) {
  const words = text.split(' ');
  return words.map((w, i) => (
    <Fragment key={i}>
      <span className="-mr-[.14em] -mb-[.12em] inline-block overflow-hidden pr-[.14em] pb-[.12em] align-top"><span data-w className="inline-block">{w}</span></span>
      {i < words.length - 1 && ' '}
    </Fragment>
  ));
}

// Contour lines like a survey map, for the tactical heads (fixed shapes, so the pre-rendered page and the browser agree)
const RINGS = Array.from({ length: 9 }, (_, k) => {
  const r = 46 + k * 29;
  const pts = Array.from({ length: 56 }, (__, i) => {
    const a = (i / 56) * Math.PI * 2;
    const rr = r + Math.sin(a * 3 + k * 0.7) * (8 + k * 2.2) + Math.cos(a * 5 - k) * (4 + k);
    return `${(300 + Math.cos(a) * rr).toFixed(1)} ${(300 + Math.sin(a) * rr).toFixed(1)}`;
  });
  return `M${pts.join('L')}Z`;
});

/** The ground of a dark olive head: grid, contour lines and one giant outlined word in the corner. */
function Tactical({ mark }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="def-grid absolute inset-0" />
      <svg data-topo viewBox="0 0 600 600" fill="none" className="absolute top-1/2 right-[-14%] aspect-square h-[150%] max-h-[1100px] w-auto -translate-y-1/2 max-lg:right-[-45%]">
        {RINGS.map((d, i) => <path key={d} d={d} pathLength="1" stroke={ACCENT} strokeOpacity={0.2 - i * 0.014} strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
      </svg>
      {mark && (
        <span data-par className={cn(display, 'def-watermark absolute right-[-.02em] bottom-[-.1em] uppercase')} style={{ fontSize: `clamp(5.5rem, ${Math.min(20, 110 / mark.length).toFixed(1)}vw, 19rem)` }}>
          {mark}
        </span>
      )}
    </div>
  );
}

/** A photo frame with targeting brackets at its corners and a scan line across it; it tilts towards the pointer. */
function Hud({ children, className, style, innerClass, innerStyle, onWhite = false }) {
  return (
    <div data-hud data-tilt className={cn('relative', onWhite && 'def-on-white', className)} style={style}>
      {['tl', 'tr', 'bl', 'br'].map((c) => <i key={c} aria-hidden="true" data-br className={`def-br is-${c}`} />)}
      <div data-hud-in className={cn('relative overflow-hidden', innerClass)} style={innerStyle}>
        {children}
        <i aria-hidden="true" data-scan className="def-scan" />
      </div>
    </div>
  );
}

const display = 'font-display font-extrabold italic';
const eyebrow = 'm-0 font-mono text-[11.5px] font-medium tracking-[.14em] uppercase';
const h2 = cn(display, 'm-0 text-[clamp(1.6rem,2.6vw,2.1rem)] leading-[1.15]');

// Pictures: width and height always set (no layout shift), a phone-size copy where there is one, and only the first
// picture on screen asks to load first; every other one waits until it is near the screen.
function Img({ p, priority = false, sizes = '(max-width: 1023px) 100vw, 50vw', className, style }) {
  return (
    <img
      src={p.src}
      srcSet={p.small ? `${p.small} 640w, ${p.src} ${p.w}w` : undefined}
      sizes={p.small ? sizes : undefined}
      width={p.w}
      height={p.h}
      alt={p.alt}
      decoding="async"
      {...(priority ? { fetchPriority: 'high' } : { loading: 'lazy' })}
      className={className}
      style={style}
    />
  );
}

/** Which view the address asks for, or null for an address the Defence page doesn't have. */
function viewFor(rest) {
  const parts = rest.split('/').filter(Boolean);
  if (!parts.length) return { tab: 'home' };
  // 30 Nov 2026: the Overview was taken off, so the bare Solutions address opens the first solution
  if (parts[0] === 'solutions' && parts.length === 1) return { redirect: `${BASE}/solutions/${solutions[0].slug}` };
  if (parts[0] === 'solutions' && parts.length === 2) {
    const solution = solutions.find((s) => s.slug === parts[1]);
    return solution ? { tab: 'solutions', solution } : null;
  }
  if (parts.length === 1 && parts[0] === 'offerings') return { tab: 'offerings' };
  if (parts.length === 1 && parts[0] === 'our-engineer-sahab') return { tab: 'engineer' };
  if (parts.length === 1 && parts[0] === 'contact') return { tab: 'contact' };
  return null;
}

/* ---------------------------------------------------------------- the frame */

function DefenceHeader({ tab, solution }) {
  return (
    <header className="sticky top-0 z-50 border-b-2 bg-white" style={{ borderColor: OLIVE }}>
      <WideWrap className="flex h-[72px] items-center gap-[clamp(20px,3vw,44px)] max-md:h-auto max-md:flex-wrap max-md:gap-0 max-md:pt-3">
        <Logo priority />
        <nav aria-label="Defence" className="flex gap-[clamp(18px,2vw,28px)] max-md:order-3 max-md:w-full max-md:overflow-x-auto max-md:pt-2 max-md:pb-1 max-md:[scrollbar-width:none]">
          {defenceTabs.map((t) => (
            <Link
              key={t.id}
              to={t.to}
              aria-current={tab === t.id ? 'page' : undefined}
              className={cn('border-b-2 py-1.5 text-[12.5px] font-semibold tracking-[.06em] whitespace-nowrap uppercase transition-colors', tab !== t.id && 'border-transparent hover:text-[#556B2F]')}
              style={{ color: INK, ...(tab === t.id ? { borderColor: OLIVE } : {}) }}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <span aria-disabled="true" title="Coming soon" className="ml-auto inline-flex min-h-9 cursor-default items-center border px-4 text-[13px] font-semibold max-md:order-2" style={{ borderColor: INK, color: INK }}>
          Sign in
        </span>
      </WideWrap>
      {/* 2 Dec 2026: the row of solutions stays under the header while the page scrolls, so it is always in view */}
      {solution && (
        <div data-theme="dark" className="def-tac border-t border-white/15">
          <WideWrap><SolutionNav current={solution.slug} /></WideWrap>
        </div>
      )}
    </header>
  );
}

function DefenceFooter() {
  const col = 'mb-3 block font-mono text-[11px] font-medium tracking-[.16em] uppercase';
  const li = 'mb-2.5 text-[15px] leading-[1.45] last:mb-0';
  const a = 'text-white transition-colors hover:text-[#C5DA8F]';
  const lists = [
    ['Explore', footerColumns[0].map((l) => [l.label, l.to])],
    ['Solutions', solutions.map((s) => [s.name, `${BASE}/solutions/${s.slug}`])],
    ['Company', defenceFooter.company],
  ];
  return (
    <footer data-theme="dark" className="overflow-hidden border-t border-white/20 text-white" style={{ background: OLIVE }}>
      <WideWrap className="pt-12 pb-6 [container-type:inline-size] max-sm:pt-10">
        <div className="grid grid-cols-[1.9fr_1fr_1.2fr_1fr] gap-10 max-lg:grid-cols-3 max-sm:grid-cols-1 max-sm:gap-8">
          <div className="max-lg:col-span-3 max-sm:col-span-1">
            <Logo plate className="inline-flex" />
            <div data-even="box" className="mt-5 max-w-[420px]">
              <p data-fill="lines" className="m-0 text-[14.5px] leading-[1.65] hyphens-none [text-justify:inter-character]" style={{ color: PALE }}>{defenceFooter.text}</p>
            </div>
          </div>
          {lists.map(([title, items]) => (
            <nav key={title} aria-label={`Defence footer: ${title}`}>
              <span className={col} style={{ color: ACCENT }}>{title}</span>
              <ul className="m-0 list-none p-0">
                {items.map(([label, to]) => <li key={label} className={li}><Link to={to} className={a}>{label}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 mb-0 border-t pt-5 text-[13px]" style={{ borderColor: 'rgba(197,218,143,.45)', color: PALE }}>{defenceFooter.copyright}</p>
        {/* 5 Dec 2026, on request: the giant outlined DEFENCE under the copyright line is gone; the footer ends here */}
      </WideWrap>
    </footer>
  );
}

/** The opening: two olive blast doors with a radar, the logo and DEFENCE; GSAP parts them (playOpening below). */
function Opening() {
  return (
    <div className="def-open" data-open aria-hidden="true">
      <div className="def-door is-top" />
      <div className="def-door is-bottom" />
      <div data-open-mark className="def-open-mark">
        <div data-open-radar className="def-radar absolute top-1/2 left-1/2 size-[clamp(240px,34vw,380px)] -translate-x-1/2 -translate-y-1/2 opacity-80"><i data-sweep className="def-sweep" /></div>
        <span data-open-logo className="relative inline-flex bg-white px-4 py-2.5"><img src={logoImg} alt="" width="480" height="98" className="block h-[34px] w-auto" /></span>
        <span data-open-word className="relative font-mono text-[13px] font-medium tracking-[.42em] text-white uppercase">Defence</span>
        <i data-open-line className="relative block h-[3px] w-[150px] origin-left" style={{ background: ACCENT }} />
      </div>
    </div>
  );
}

// Buttons on olive: the white one goes to Contact Us; "Sign in to know more" shows but waits for the gated part
const onOliveMain = 'inline-flex min-h-12 items-center justify-center bg-white px-6 text-[15px] font-semibold transition-colors hover:bg-[#E6EBD2] max-sm:w-full';
const onOliveSoon = 'inline-flex min-h-12 cursor-default items-center justify-center border border-white/70 px-6 text-[15px] font-semibold text-white max-sm:w-full';
const ConnectLink = ({ children = 'Connect with our Engineer Sahab' }) => <Link data-mag to={contactTo} className={onOliveMain} style={{ color: INK }}>{children}</Link>;
// 2 Dec 2026: on the solution pages the outlined button now opens Offerings (it used to say "Sign in to know more")
const OfferingsLink = () => <Link to={offeringsTo} className={onOliveSoon.replace('cursor-default ', '')}>Offerings</Link>;
const SignInSoon = () => <span aria-disabled="true" title="Coming soon" className={onOliveSoon}>Sign in to know more</span>;

/* ---------------------------------------------------------------- Home */

/** A slideshow in a photo frame (Home, and DC Power Supply). Every picture fills the same 16:10 frame, cropped towards
 *  its own `pos`; an upright or product shot (`fit: 'contain'`) shows whole over a blurred copy of itself. Pictures are
 *  lazy-loaded (the first one asks to load first), and the slideshow pauses for visitors who ask for reduced motion. */
// fill (12 Dec 2026, the solution openings, on request: "a lot of white space" under the buttons): on laptops and up
// the frame is as tall as the words beside it (it fills its column, which stretches to the row; the row's height is the
// words'), not 16 : 10. One photo: no turning, no dots.
// Later the same day ("fix this image bg", the photo small between blurred copies of itself; the user chose filling the
// frame): no blurred copies in this frame. Every photo fills it, cropped towards `fpos` (or `pos`), set per photo so
// what it is about stays in view. An upright photo goes beside a wide one (`with`: it keeps its own shape, the wide one
// fills the rest), and a product shot (`fit: 'contain'`) is shown whole on its own background colour (`bg`).
function Slides({ photos, sizes = '(max-width: 1023px) 100vw, 50vw', fill = false }) {
  const [on, setOn] = useState(0);
  // The photo shown before this one stays under it while the new one wipes in (.def-slide in index.css)
  const shown = useRef(0);
  const prev = useRef(-1);
  if (on !== shown.current) { prev.current = shown.current; shown.current = on; }
  // A picture is only fetched once it is the one on show or the next in line, so the slideshow opens with two
  // downloads instead of all of them (the others follow as it turns)
  const seen = useRef(new Set());
  seen.current.add(on).add((on + 1) % photos.length);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (photos.length < 2) return undefined;
    const id = setInterval(() => setOn((i) => (i + 1) % photos.length), 4500);
    return () => clearInterval(id);
  }, [photos.length]);
  return (
    <Hud className={cn('w-full self-center', fill && 'lg:self-stretch')} innerClass={fill ? 'max-lg:aspect-[16/10] lg:h-full' : undefined} innerStyle={fill ? { background: DEEP } : { aspectRatio: '16 / 10', background: DEEP }}>
      {photos.map((p, i) => (
        <div key={p.src} className={cn('def-slide absolute inset-0', i === on && 'is-on', i === prev.current && i !== on && 'is-prev', fill && p.with && 'flex gap-1')} style={fill && p.with ? { background: DEEP } : undefined}>
          {!seen.current.has(i) ? null : fill && p.fit === 'contain' ? (
            <div className="flex size-full items-center justify-center" style={{ background: p.bg || DEEP }}>
              <Img p={p} priority={!i} sizes={sizes} className="size-full object-contain" />
            </div>
          ) : fill ? (
            <>
              <Img p={p} priority={!i} sizes={sizes} className={cn('h-full object-cover', p.with ? 'min-w-0 flex-1' : 'w-full')} style={{ objectPosition: p.fpos || p.pos }} />
              {p.with && <Img p={p.with} sizes="(max-width: 1023px) 50vw, 25vw" className="h-full w-auto flex-none object-cover" style={{ aspectRatio: `${p.with.w} / ${p.with.h}`, objectPosition: p.with.pos }} />}
            </>
          ) : p.fit === 'contain' ? (
            <>
              <Img p={{ ...p, alt: '' }} sizes={sizes} className="absolute inset-0 size-full scale-110 object-cover opacity-60 blur-2xl" />
              <Img p={p} priority={!i} sizes={sizes} className="relative size-full object-contain" />
            </>
          ) : (
            <Img p={p} priority={!i} sizes={sizes} className="size-full object-cover" style={{ objectPosition: p.pos }} />
          )}
        </div>
      ))}
      {photos.length > 1 && <span aria-hidden="true" className="absolute right-4 bottom-4 z-[3] flex gap-1.5">
        {photos.map((p, i) => <i key={p.src} className={cn('block h-1.5 transition-all duration-500', i === on ? 'w-7' : 'w-2.5 opacity-50')} style={{ background: i === on ? ACCENT : '#fff' }} />)}
      </span>}
    </Hud>
  );
}

// The strip under the Home head: every solution's four strengths, running past
const TICKER = [...new Set(solutions.flatMap((s) => s.facts.map(([t]) => t)))];
function Ticker() {
  const copy = (k) => (
    <span key={k} className="flex shrink-0 items-center">
      {TICKER.map((t) => (
        <span key={t} className="flex items-center gap-[clamp(18px,2.2vw,34px)] pr-[clamp(18px,2.2vw,34px)] whitespace-nowrap">
          <i className="block size-2 rotate-45" style={{ background: OLIVE }} />{t}
        </span>
      ))}
    </span>
  );
  return (
    <div aria-hidden="true" className="overflow-hidden border-y-2 py-3.5" style={{ background: ACCENT, borderColor: INK }}>
      <div data-ticker className={cn(display, 'flex w-max text-[clamp(1.05rem,1.7vw,1.45rem)] leading-none')} style={{ color: INK }}>{copy('a')}{copy('b')}</div>
    </div>
  );
}

function HomeView() {
  // 12 Dec 2026, on request ("each line in same ending", like Home's Why Faradigm): every line of the opening runs edge
  // to edge, the last ones too, and the headline, paragraph and closing lines share one pair of edges. The column may
  // narrow for it, so the paragraphs gain a line or two (lib/evenLines.js); the headline's set lines then fill that
  // width (fitLines, run again when the width changes). Phones stay left-aligned.
  // The two opening paragraphs flow as one (same words): as two, no shared width filled both last lines without
  // gaps about three spaces wide or visibly spread letters, as they have to break at the same width.
  const words = useRef(null);
  // gaps: the width with the narrowest word gaps, not the first that works (that left a line nearly three spaces apart)
  useFillEffect(() => (words.current ? fillAll(words.current, { gaps: true }) : undefined), []);
  const text ='text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] hyphens-none';
  return (
    <>
      <section data-theme="dark" data-hero className="def-tac relative isolate text-white">
        {/* 5 Dec 2026, on request: no giant outlined DEFENCE anywhere on the Defence pages (it was here and in the footer) */}
        <Tactical />
        <Wrap className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center gap-[clamp(32px,4.5vw,72px)] py-[clamp(56px,7vw,112px)] max-lg:grid-cols-1">
          {/* At most 640px wide on tablets (one column there), as on Industries: at full width the lines were too long
              for any last line to come out full */}
          <div ref={words} className="max-lg:max-w-[640px]">
            <h1 data-lines="" className={cn(display, 'm-0 text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.04] tracking-[-.02em] text-white')}>
              {defenceHome.lines.map((l, i) => (
                <Fragment key={l}>
                  {i > 0 && ' '}
                  <span data-line className="block w-fit tracking-[-.02em] whitespace-nowrap [text-align-last:justify]"><Words text={l} /></span>
                </Fragment>
              ))}
            </h1>
            <p data-in data-fill="tracking" className={cn(text, 'mt-7 mb-0')} style={{ color: PALE }}>{defenceHome.paras.join(' ')}</p>
            {/* 11 Dec 2026, on request (even edges): the closing lines' two sentences flow as one paragraph. The rule is
                on a box round it, so the paragraph's own width is its text's (what the fill measures) */}
            <div data-in className="mt-6 border-l-[3px] pl-5" style={{ borderColor: ACCENT }}>
              <p data-fill="tracking" className={cn(text, 'm-0 font-medium text-white')}>{defenceHome.last[0]} {defenceHome.last[1]}</p>
            </div>
          </div>
          <Slides photos={defenceHome.photos} />
        </Wrap>
      </section>
      <Ticker />
      {/* Our solutions, on white: four big cards, each opening its own page */}
      <section className="bg-white py-[clamp(56px,7vw,104px)]">
        <Wrap data-rev>
          <h2 data-scr className={eyebrow} style={{ color: OLIVE }}>Our solutions</h2>
          <ul className="m-0 mt-6 grid list-none grid-cols-2 gap-px border p-0 max-md:grid-cols-1" style={{ background: EDGE, borderColor: EDGE }}>
            {solutions.map((s, i) => (
              <li key={s.slug} data-c className="bg-white">
                <Link data-pair to={`${BASE}/solutions/${s.slug}`} className="def-card group flex h-full flex-col p-[clamp(22px,2.8vw,40px)]">
                  <span className={cn(display, 'def-num text-[clamp(3rem,5.5vw,4.75rem)] leading-none')}>{String(i + 1).padStart(2, '0')}</span>
                  <h3 data-pair-a className={cn(display, 'mt-5 mb-0 text-[clamp(1.4rem,2.2vw,1.9rem)] leading-[1.12]')}>{s.name}</h3>
                  <p data-pair-b className="def-soft mt-3 mb-7 text-[15.5px] leading-[1.6] hyphens-none">{s.title}</p>
                  <span className="def-go mt-auto inline-flex items-center gap-2 font-mono text-[12px] font-medium tracking-[.14em] uppercase">
                    Explore <span className="transition-transform duration-300 group-hover:translate-x-2">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Wrap>
      </section>
    </>
  );
}

/* ---------------------------------------------------------------- Solutions */

// The row of solutions at the top of every Solutions view: the four (30 Nov 2026: "Overview" taken off, on request)
function SolutionNav({ current }) {
  const items = solutions.map((s) => [s.name, `${BASE}/solutions/${s.slug}`, current === s.slug]);
  return (
    <nav aria-label="Solutions" className="py-3">
      <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0 max-md:flex-nowrap max-md:overflow-x-auto max-md:[scrollbar-width:none]">
        {items.map(([label, to, on]) => (
          <li key={label} className="shrink-0">
            <Link to={to} aria-current={on ? 'page' : undefined} className={cn('inline-flex min-h-10 items-center border px-4 text-[13.5px] font-semibold whitespace-nowrap transition-colors', on ? 'border-white bg-white' : 'border-white/55 text-white hover:bg-white/10')} style={on ? { color: INK } : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// two (12 Dec 2026, Onboarding "Who we solve it for": "too much white space"): two columns on laptops and up, so the
// list is half as tall, as short as the two lines beside it, with less room left over beside the short lines
const Bullets = ({ items, onOlive = false, two = false }) => (
  <ul className={cn('m-0 grid list-none gap-3 p-0', two && 'lg:grid-cols-2 lg:gap-x-8')}>
    {items.map((t) => (
      <li key={typeof t === 'string' ? t : t[0]} data-li className="flex gap-3.5 text-[15.5px] leading-[1.6]" style={{ color: onOlive ? PALE : INK }}>
        <span aria-hidden="true" className="mt-[7px] size-[9px] flex-none rotate-45" style={{ background: onOlive ? ACCENT : OLIVE }} />
        <span>{typeof t === 'string' ? t : <><strong className="font-semibold" style={{ color: onOlive ? '#fff' : INK }}>{t[0]}</strong> {t[1]}</>}</span>
      </li>
    ))}
  </ul>
);

const Card = ({ children, className }) => <div data-c className={cn('border-t-[3px] bg-white p-[clamp(20px,2.4vw,32px)]', className)} style={{ borderColor: OLIVE }}>{children}</div>;
const Eyebrow = ({ children, light = false }) => <p data-scr className={eyebrow} style={{ color: light ? ACCENT : OLIVE }}>{children}</p>;
// 12 Dec 2026: its lines run edge to edge, the last one too (data-even, as every text block here). A short note
// may need a much narrower measure for that, so the box itself narrows round its text ("note")
// own={false}: inside a box that fills it together with the text above it (Who we solve it for: data-note, its side
// padding set by fillCard)
const Note = ({ children, own = true }) => (
  <div data-even={own ? 'note' : undefined} data-note={own ? undefined : ''} className="keep-shadow mt-6 border-l-[3px] bg-white px-5 py-4" style={{ borderColor: OLIVE, color: INK, boxShadow: `inset 0 0 0 1px ${EDGE}` }}>
    <p data-fill="tracking" className="m-0 text-[15px] leading-[1.6] hyphens-none">{children}</p>
  </div>
);

// The problem's closing quote (12 Dec 2026, on request: "a lot of white space". As a note in Why it matters it was too
// short to run edge to edge at the text size, so it sat narrow beside empty space, while the problem card had a large
// empty area under its text). The same words, each sentence a line in the headline font, sized by fitLines to run the
// box's full width, both edges even, as the opening headlines. Phones (not justified): one plain paragraph.
const Quote = ({ text }) => (
  <div className="keep-shadow mt-6 border-l-[3px] bg-white px-5 py-4" style={{ borderColor: OLIVE, boxShadow: `inset 0 0 0 1px ${EDGE}` }}>
    <p data-lines="quote" className={cn(display, 'm-0 text-[1.25rem] leading-[1.15] tracking-[-.02em]')} style={{ color: INK }}>
      {text.split(/(?<=\.)\s+/).map((l, i) => (
        <Fragment key={l}>
          {i > 0 && ' '}
          <span data-line className="tracking-[-.02em] sm:block sm:w-fit sm:whitespace-nowrap sm:[text-align-last:justify]">{l}</span>
        </Fragment>
      ))}
    </p>
  </div>
);

// 12 Dec 2026 ("make this the proper alignment": letters spread apart in "Engineered for the platform…"): word gaps only,
// letter spacing within ±0.03 em, even across a line (data-even="cardtext").
// Later the same day (the text began 30–100 px in, different in every card: the box narrowed for an even last line, and
// centred): only the paragraph is the box, at the card's own left padding like the small line and title above it, and
// it is kept near its full width (EVEN.cardtext pull), so it ends at or near the card's right edge. A one-line text
// ends where its words do, at the page's own letter spacing (spread).
const smallText = 'mt-2 mb-0 text-[14.5px] leading-[1.6] text-muted hyphens-none';
// Three or four small cards with a line over each ("What you can count on", the K9 Vajra steps, the standards)
function SmallCards({ items, cols = 3 }) {
  return (
    <ul className={cn('m-0 mt-7 grid list-none gap-4 p-0 [contain:inline-size] max-md:grid-cols-1', cols === 4 ? 'grid-cols-4 max-lg:grid-cols-2' : 'grid-cols-3')}>
      {items.map(([small, title, text]) => (
        <li key={title} data-c className="def-tile border border-t-[3px] bg-white p-5" style={{ borderColor: EDGE, borderTopColor: OLIVE }}>
          {/* 12 Dec 2026: as the Industries value boxes, the line(s) run edge to edge, the last one too (see smallText) */}
          <Eyebrow>{small}</Eyebrow>
          <h3 className="mt-2 mb-0 text-[17px] leading-[1.35] font-semibold" style={{ color: INK }}>{title}</h3>
          <div data-even="cardtext"><p data-fill="tracking" className={smallText}>{text}</p></div>
        </li>
      ))}
    </ul>
  );
}

const Band = ({ children, tint = false }) => (
  <section className="py-[clamp(48px,6vw,80px)]" style={tint ? { background: BAND_DEEP, borderTop: `1px solid ${EDGE}`, borderBottom: `1px solid ${EDGE}` } : { background: '#fff' }}>
    <Wrap data-rev>{children}</Wrap>
  </section>
);

// A hyphenated word never breaks at its hyphen (12 Dec 2026, Offerings cards: a line ending at "UltraCap-" or
// "heavy-" kept two or three words, justified with wide gaps)
const Whole = ({ text }) => text.split(/(\S+-\S+)/).map((t, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{t}</span> : t));

// An opening's four facts: a row of four under the words and photo, or (beside) two rows of two next to the photo.
// beside (12 Dec 2026, "not look good, make it perfect"): every title at one size and every line at one size (no
// title-and-line resizing, which set "Maintenance-free" far larger than "Instant"); the grid exactly as tall as the
// photo, its middle line across and its dividing line down meeting in the centre; the left column flush with the gap
// after the photo
function Facts({ s, beside = false }) {
  if (beside) {
    return (
      <ul className="m-0 grid min-w-0 flex-1 list-none grid-cols-2 grid-rows-[1fr_1fr] self-stretch p-0 max-sm:grid-cols-1 max-sm:grid-rows-none">
        {s.facts.map(([title, text], i) => (
          <li key={title} data-in className={cn('flex flex-col justify-center py-4', i % 2 ? 'border-l border-white/25 pl-[clamp(20px,2.4vw,36px)] max-sm:border-l-0 max-sm:pl-0' : 'pr-[clamp(12px,1.4vw,20px)]', i > 1 && 'border-t border-white/25', i === 1 && 'max-sm:border-t')}>
            <span className="mb-2 block font-mono text-[11px] tracking-[.16em]" style={{ color: ACCENT }}>{String(i + 1).padStart(2, '0')}</span>
            <b className={cn(display, 'block text-[clamp(1.25rem,1.8vw,1.6rem)] leading-[1.1] text-white')}>{title}</b>
            <span data-fact className="mt-2 block text-[14px] leading-[1.5] xl:whitespace-nowrap" style={{ color: PALE }}>{text}</span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="m-0 grid list-none grid-cols-4 border-t border-white/25 p-0 max-lg:grid-cols-2 max-sm:grid-cols-1">
      {s.facts.map(([title, text], i) => (
        <li key={title} data-in data-pair className={cn('px-[clamp(16px,2vw,28px)] py-6', i && 'border-l border-white/25 max-lg:[&:nth-child(3)]:border-l-0 max-sm:border-l-0 max-sm:border-t')}>
          <span className="mb-2 block font-mono text-[11px] tracking-[.16em]" style={{ color: ACCENT }}>{String(i + 1).padStart(2, '0')}</span>
          <b data-pair-a className={cn(display, 'block text-[clamp(1.25rem,1.8vw,1.6rem)] leading-[1.1] text-white')}>{title}</b>
          <span data-pair-b className="mt-2 block text-[14px] leading-[1.5] hyphens-none" style={{ color: PALE }}>{text}</span>
        </li>
      ))}
    </ul>
  );
}

function SolutionView({ s }) {
  // The bands after "The problem" (tinted) alternate white, tinted, white… in the order they appear
  let n = 0;
  const tint = () => n++ % 2 === 1;
  return (
    <>
      {/* Olive opening: the solutions row, the words beside the picture, four facts */}
      <section data-theme="dark" data-hero className="def-tac relative isolate text-white">
        <Tactical mark={String(solutions.indexOf(s) + 1).padStart(2, '0')} />
        <Wrap>
          {/* 9 Dec 2026: with a set-lines headline (`lines`) the words take a 430 px column, the headline filling it edge
              to edge above the paragraph and buttons, and the photo gets the rest (half and half left a wide empty gap
              beside the three short lines) */}
          {/* 12 Dec 2026: the words' column is as wide as they are (430 px, or what the even-lines fill below settles on) */}
          <div className={cn('grid items-stretch gap-[clamp(32px,4vw,56px)] py-[clamp(40px,5vw,64px)] max-lg:grid-cols-1', s.lines ? 'grid-cols-[auto_minmax(0,1fr)]' : 'grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]', s.beside && 'max-xl:grid-cols-1')}>
            <div>
              {/* 12 Dec 2026, on request (every line ending on the same edge, as on Defence Home): the headline and the
                  paragraph are one block with one pair of edges, the paragraph's last line full too. The block may narrow
                  or grow a little for it ("hero": lib/evenLines.js), and the headline's set lines then fill that width
                  (fitLines) */}
              <div data-even="hero" className={s.lines ? 'max-w-[430px]' : undefined}>
              {/* A headline with set lines gets one block per line, sized by fitLines so all fill its width exactly
                  (at most 430 px, the column above; on phones the full width, the same as the buttons) */}
              <h1 data-lines={s.lines ? '' : undefined} className={cn(display, 'm-0 text-[clamp(2rem,4vw,3.4rem)] leading-[1.06] tracking-[-.02em] text-white')}>
                {s.lines ? s.lines.map((l, i) => (
                  <Fragment key={l}>
                    {i > 0 && ' '}
                    <span data-line className="block w-fit tracking-[-.02em] whitespace-nowrap [text-align-last:justify]"><Words text={l} /></span>
                  </Fragment>
                )) : <Words text={s.title} />}
              </h1>
              <p data-in data-fill="tracking" className="mt-5 mb-0 text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] hyphens-none" style={{ color: PALE }}>{s.intro}</p>
              </div>
              <div data-in className="mt-8 flex flex-wrap gap-3"><ConnectLink /><OfferingsLink /></div>
            </div>
            {/* 12 Dec 2026, on request ("a lot of white space" under the buttons, once the words took a narrower column and
                the photo a wider, taller one): on laptops and up the photo is as tall as the words (Slides fill) */}
            {/* beside (12 Dec 2026, DC Short Battery Backup: "the image looks inappropriate", its small, nearly square photo
                blown up and cropped to a strip across a frame 3.6 times as wide as tall): the photo whole, at its own shape
                and as tall as the words, and the four facts beside it in two rows, filling the rest of the row. Later ("make
                the size of the image bigger"): on laptops and up the photo and facts reach 44 px into the margin above and
                below the words (xl:-my-11), so the photo is about a third bigger and still no bigger than the photo itself
                (548 px) on wide screens; the words and the opening's height stay as they were */}
            {s.beside ? (
              <div className="flex items-center gap-[clamp(32px,4vw,56px)] xl:-my-11 xl:self-stretch xl:items-stretch max-sm:flex-col max-sm:items-stretch">
                <Hud className="flex-none max-xl:w-[50%] max-sm:w-full" style={{ aspectRatio: `${s.photo.w} / ${s.photo.h}` }} innerClass="size-full" innerStyle={{ background: DEEP }}>
                  <Img p={s.photo} priority sizes="(max-width: 639px) 100vw, 40vw" className="absolute inset-0 size-full object-cover" />
                </Hud>
                <Facts s={s} beside />
              </div>
            ) : (
              <div className="relative flex items-center justify-center self-center lg:self-stretch">
                <Slides fill photos={s.photos || [{ ...s.photo, fit: s.photo.contain ? 'contain' : undefined }]} sizes="(max-width: 1023px) 100vw, 64vw" />
              </div>
            )}
          </div>
          {!s.beside && <Facts s={s} />}
        </Wrap>
      </section>

      {/* The problem and what's at stake */}
      <Band tint>
        <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
          <Card>
            <Eyebrow>The problem</Eyebrow>
            <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}><Words text={s.problem.title} /></h2>
            {/* 12 Dec 2026, on request (every line ending on the same edge): the two paragraphs flow as one (same
                words), as on Home: as two, sharing one width, both last lines could not come out full */}
            {/* 12 Dec 2026, later: it may narrow by 20 % at most (it came down to 350 of 790 px on Cold Starting: "a lot of
                white space"); the rest of a line is spread between its letters ("text") */}
            <div data-even="text">
              <p data-fill="lines" className="mt-4 mb-0 text-[15.5px] leading-[1.7] text-muted hyphens-none [text-justify:inter-character]">{s.problem.paras.join(' ')}</p>
              {/* 12 Dec 2026, on request ("a lot of white space"): the note moved here from Why it matters (the same
                  words), as a quote under the problem text, inside its box so both share one right edge */}
              {s.stakes.note && <Quote text={s.stakes.note} />}
            </div>
          </Card>
          <Card>
            <Eyebrow>What’s at stake</Eyebrow>
            <h2 className={cn(h2, 'mt-3 mb-5')} style={{ color: INK }}><Words text="Why it matters" /></h2>
            <Bullets items={s.stakes.items} />
          </Card>
        </div>
      </Band>

      {s.choose && (
        <Band tint={tint()}>
          <Eyebrow>{s.choose.eyebrow}</Eyebrow>
          <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}><Words text={s.choose.title} /></h2>
          <div data-c className="mt-7 overflow-x-auto border" style={{ borderColor: EDGE }}>
            <table className="w-full min-w-[560px] border-collapse text-left text-[15px]">
              <thead>
                <tr className="text-white" style={{ background: OLIVE }}>
                  {s.choose.head.map((h) => <th key={h} scope="col" className="px-5 py-3 font-mono text-[11.5px] font-medium tracking-[.12em] uppercase">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {s.choose.rows.map(([need, start, to], i) => (
                  <tr key={need} data-row style={{ background: i % 2 ? BAND : '#fff', borderTop: `1px solid ${EDGE}` }}>
                    <th scope="row" className="w-1/2 px-5 py-3.5 font-semibold" style={{ color: INK }}>{need}</th>
                    <td className="px-5 py-3.5" style={{ color: OLIVE }}>{to ? <Link to={to} className="font-semibold underline underline-offset-4 hover:no-underline">{start}</Link> : start}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Band>
      )}

      {s.count && (
        <Band tint={tint()}>
          <Eyebrow>{s.count.eyebrow}</Eyebrow>
          <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}><Words text={s.count.title} /></h2>
          <SmallCards items={s.count.items} />
        </Band>
      )}

      {s.proven && (
        <Band tint={tint()}>
          <Eyebrow>{s.proven.eyebrow}</Eyebrow>
          <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}><Words text={s.proven.title} /></h2>
          {/* 12 Dec 2026 ("make this the proper alignment"): the paragraph is one line, too short to reach the cards' right
              edge, so the paragraph and the cards are one block as wide as that line (w-fit; the cards' row has
              contain: inline-size, so it takes the block's width, not its own), both ending on one right edge */}
          <div className="w-fit max-w-full">
            <div data-c data-even="gaps" className="mt-4"><p data-fill="tracking" className="m-0 text-[15.5px] leading-[1.7] text-muted hyphens-none">{s.proven.text}</p></div>
            <SmallCards items={s.proven.steps} />
          </div>
        </Band>
      )}

      {/* Who we solve it for (DC Power Supply has none) */}
      {s.serves && <Band tint={tint()}>
        <Eyebrow>Where it serves</Eyebrow>
        <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}><Words text="Who we solve it for" /></h2>
        <div className="mt-7 grid grid-cols-2 gap-6 max-lg:grid-cols-1">
          <Card className="border border-t-[3px]"><Bullets items={s.serves.items} two={!!s.serves.text && !s.serves.aside} /></Card>
          <Card className="border border-t-[3px]">
            {/* 12 Dec 2026, later ("a lot of space, remove it"; then "the font looks different" of larger type): the text and
                the note under it are one block with one right edge, at the page's own type size, and the card takes the
                width they fill evenly (lib/evenLines.js, fillCard); the bullets card beside it takes the rest */}
            <div data-even={s.serves.text || s.serves.aside ? 'card' : undefined}>
              {s.serves.text && <p data-fill="tracking" className="m-0 text-[15.5px] leading-[1.7] hyphens-none" style={{ color: INK }}>{s.serves.text}</p>}
              {s.serves.aside && <Note own={false}><strong className="font-semibold">{s.serves.aside[0]}</strong> {s.serves.aside[1]}</Note>}
            </div>
            {s.serves.cards && (
              <ul className="m-0 grid list-none gap-4 p-0">
                {s.serves.cards.map(([small, title, text]) => (
                  <li key={title} className="def-tile border border-t-[3px] p-5" style={{ borderColor: EDGE, borderTopColor: OLIVE }}>
                    <Eyebrow>{small}</Eyebrow>
                    <h3 className="mt-2 mb-0 text-[17px] font-semibold" style={{ color: INK }}>{title}</h3>
                    <div data-even="cardtext"><p data-fill="tracking" className={smallText}>{text}</p></div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </Band>}

      <StandardsAndConfidential tint={tint()} />
    </>
  );
}

function StandardsAndConfidential({ tint = true }) {
  return (
    <>
      <Band tint={tint}>
        <Eyebrow>{standards.eyebrow}</Eyebrow>
        <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}><Words text={standards.title} /></h2>
        <SmallCards items={standards.items} cols={4} />
      </Band>
      <section data-theme="dark" className="relative isolate overflow-hidden py-[clamp(48px,6vw,80px)] text-white" style={{ background: '#3E4F22' }}>
        {/* A radar sweeping behind the words */}
        <div aria-hidden="true" className="def-radar pointer-events-none absolute top-1/2 right-[-160px] -z-10 size-[600px] -translate-y-1/2 opacity-60 max-md:right-[-300px]"><i data-sweep className="def-sweep" /></div>
        <Wrap data-rev>
          <Eyebrow light>{confidential.eyebrow}</Eyebrow>
          <h2 className={cn(h2, 'mt-3 max-w-[820px] text-white')}><Words text={confidential.title} /></h2>
          <div data-c data-even="gaps" className="mt-4 max-w-[820px]"><p data-fill="tracking" className="m-0 text-[15.5px] leading-[1.7] hyphens-none" style={{ color: PALE }}>{confidential.text}</p></div>
          <div className="mt-8 grid grid-cols-2 gap-5 max-lg:grid-cols-1">
            {[confidential.connect, confidential.signin].map(([small, title, text], i) => (
              <div key={title} data-c data-pair className="flex flex-col items-start border border-white/20 p-[clamp(20px,2.4vw,32px)]" style={{ background: OLIVE }}>
                <Eyebrow light>{small}</Eyebrow>
                {/* 12 Dec 2026: title and text one width (fitPairs), the text in two balanced lines */}
                <h3 data-pair-a className={cn(display, 'mt-3 mb-0 text-[clamp(1.3rem,1.9vw,1.6rem)] leading-[1.2]')}>{title}</h3>
                <p data-pair-b className="mt-3 mb-6 text-[15px] leading-[1.65] hyphens-none" style={{ color: PALE }}>{text}</p>
                <div className="mt-auto max-sm:w-full">{i ? <SignInSoon /> : <ConnectLink />}</div>
              </div>
            ))}
          </div>
        </Wrap>
      </section>
    </>
  );
}

/* ---------------------------------------------------------------- Our Engineer Sahab */

function EngineerView() {
  const h3 = cn(display, 'mt-10 mb-0 text-[clamp(1.4rem,2vw,1.75rem)] leading-[1.2] text-white');
  const p = 'mt-4 mb-0 text-[clamp(1rem,1.2vw,1.0625rem)] leading-[1.7]';
  // "simply" is never split across two lines (2 Dec 2026)
  const whole = (t) => t.split(/(simply)/).map((x, i) => (x === 'simply' ? <span key={i} className="whitespace-nowrap [hyphens:none]">simply</span> : x));
  // 14 Dec 2026, on request ("make this text even", option C of the test renders): every line of the story ends on the
  // same edge, the last ones too. Each section's paragraphs are drawn as one (same words, same order), the column takes
  // the width that fits them best and each paragraph's line breaks are chosen (lib/evenLines.js fillBreaks); each line is
  // drawn followed by a <br>. Until then, on phones, or if a line ever wraps on its own (breaksHold), the plain text.
  const story = useRef(null);
  const [fit, setFit] = useState(null);
  useFillEffect(() => { const el = story.current; return el ? fillAll(el, { onFit: setFit }, fillBreaks) : undefined; }, []);
  useEffect(() => { if (fit && story.current && !breaksHold(story.current)) setFit(null); }, [fit]);
  let n = 0;
  const even = (text, base = { color: PALE }, wrap = (x) => x) => {
    const f = fit?.paras[n++];
    return {
      'data-fill': 'breaks',
      'data-text': text,
      style: f ? { ...base, letterSpacing: f.ls, textAlignLast: 'justify' } : base,
      children: f ? f.lines.map((l, k) => <Fragment key={k}>{k ? <br /> : null}{wrap(l)}</Fragment>) : wrap(text),
    };
  };
  return (
    <>
    <section data-theme="dark" data-hero className="def-tac relative isolate text-white">
      <Tactical mark="Sahab" />
      <Wrap className="grid grid-cols-[minmax(0,1fr)_minmax(0,460px)] items-start gap-[clamp(32px,4.5vw,64px)] py-[clamp(48px,6vw,80px)] max-lg:grid-cols-1">
        {/* 5 Dec 2026, on request ("proper align, professional"): the story keeps its even edges, but no word is split
            across two lines any more (the Defence rule hyphenates: "dur-ing", "obliga-tion"), so it reads cleanly */}
        {/* Later the same day it was set flush left for a while; the user asked again for the left and right edges to
            end equal, so the story is justified (.def-even, 640 px and up), with words kept whole and plain wrapping
            (no "pretty" balancing, which shortens lines on purpose and so stretches their gaps) */}
        <div ref={story} className="max-w-[780px] [&_:is(p,li)]:hyphens-none" style={fit ? { width: fit.w } : undefined}>
          <h1 className={cn(display, 'm-0 text-[clamp(2.3rem,4.6vw,3.75rem)] leading-[1.06] tracking-[-.02em]')}><Words text={engineer.title} /></h1>
          <h2 className={cn(display, 'mt-5 mb-0 text-[clamp(1.5rem,2.5vw,2.25rem)] leading-[1.15]')} style={{ color: ACCENT }}><Words text={engineer.subtitle} /></h2>
          <p data-in className="mt-5 mb-0 text-[clamp(1.1rem,1.5vw,1.25rem)] leading-[1.6] font-medium" {...even(engineer.lead, {})} />
          <p data-in className={p} {...even(engineer.intro.join(' '), undefined, whole)} />
          {engineer.sections.map((sec) => (
            <div key={sec.title} data-rev>
              <h3 className={h3}><Words text={sec.title} /></h3>
              <p data-c className={p} {...even(sec.paras.join(' '))} />
              {sec.list && <div className="mt-5"><Bullets items={sec.list} onOlive /></div>}
              {sec.after?.map((t) => <p key={t} data-c className={p} {...even(t)} />)}
            </div>
          ))}
        </div>
        {/* The photo stays in view beside the story on wide screens */}
        <figure className="sticky top-[110px] m-0 max-lg:static max-lg:mx-auto max-lg:w-full max-lg:max-w-[460px] max-lg:-order-1">
          <Hud><Img p={engineer.photo} priority className="block h-auto w-full" /></Hud>
        </figure>
      </Wrap>
    </section>
    {/* Four field photos under the story (2 Dec 2026): the picture on top, its line in an olive bar under it */}
    <Band>
      <Eyebrow>In the field</Eyebrow>
      <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}><Words text="Engineer Sahab, where the work is" /></h2>
      <ul className="m-0 mt-7 grid list-none grid-cols-2 gap-x-[clamp(16px,2.4vw,32px)] gap-y-[clamp(20px,2.6vw,36px)] p-0 max-sm:grid-cols-1">
        {engineer.gallery.map((g) => (
          <li key={g.src} data-c className="flex flex-col">
            <figure className="m-0 flex h-full flex-col">
              <Img p={g} sizes="(max-width: 639px) 100vw, 50vw" className="block aspect-[4/3] w-full object-cover object-[30%_50%]" />
              <figcaption className="flex-1 px-4 py-3 text-[14.5px] leading-[1.5] font-medium text-white" style={{ background: OLIVE }}>{g.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Band>
    </>
  );
}

/* ---------------------------------------------------------------- Offerings (2 Dec 2026) */

function OfferingsView() {
  return (
    <>
      <section data-theme="dark" data-hero className="def-tac relative isolate text-white">
        <Tactical mark="Offerings" />
        <Wrap className="py-[clamp(56px,7vw,104px)]">
          <h1 className={cn(display, 'm-0 max-w-[900px] text-[clamp(2.2rem,4.4vw,3.75rem)] leading-[1.06] tracking-[-.02em] text-white')}><Words text={offerings.title} /></h1>
          {/* 12 Dec 2026 ("make the alignment proper": a short last line): both edges even, the last line too (data-even) */}
          <div data-in data-even="gaps" className="mt-6 max-w-[780px]"><p data-fill="tracking" className="m-0 text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] hyphens-none" style={{ color: PALE }}>{offerings.lead}</p></div>
          <div data-in className="mt-8 flex flex-wrap gap-3"><ConnectLink /></div>
        </Wrap>
      </section>
      <section className="bg-white py-[clamp(48px,6vw,88px)]">
        <Wrap data-rev>
          <h2 data-scr className={eyebrow} style={{ color: OLIVE }}>Equipment for every solution</h2>
          {/* 14 Dec 2026, on request ("make the defence offerings cards text even"): each card takes the width its text
              ends evenly at, and the row's width is shared out between them (data-even-row, lib/evenLines.js fillRow).
              A wrapping flex row, not a grid, so the two lines of cards on tablets get widths of their own; equal shares
              until the widths are in. The photo frames keep an even share's 16 : 10 height, so the row stays level. */}
          <ul data-even-row="offer" className="@container m-0 mt-6 flex list-none flex-wrap gap-[var(--g)] p-0 [--g:clamp(14px,1.4vw,22px)]">
            {offerings.items.map((o, i) => (
              <li key={o.slug} data-c className="def-tile flex min-w-0 flex-[1_1_100%] flex-col border border-t-[3px] bg-white md:flex-[1_1_calc((100%_-_var(--g))_/_2_-_1px)] xl:flex-[1_1_calc((100%_-_3_*_var(--g))_/_4_-_1px)]" style={{ borderColor: EDGE, borderTopColor: OLIVE }}>
                <div className="relative" style={{ background: BAND }}>
                  <Img p={o.photo} sizes="(max-width: 767px) 100vw, 50vw" className={cn('block aspect-[16/10] w-full md:aspect-auto md:h-[calc((100cqw_-_var(--g))_/_2_*_0.625)] xl:h-[calc((100cqw_-_3_*_var(--g))_/_4_*_0.625)]', o.photo.contain ? 'object-contain p-[4%]' : 'object-cover')} />
                  <span className="absolute top-3 left-3 bg-white px-2.5 py-1 font-mono text-[11px] tracking-[.14em]" style={{ color: OLIVE }}>{String(i + 1).padStart(2, '0')}</span>
                </div>
                <div className="flex flex-1 flex-col p-[clamp(16px,1.6vw,22px)]">
                  <Eyebrow>{o.tag}</Eyebrow>
                  <h3 className={cn(display, 'mt-2 mb-0 text-[clamp(1.15rem,1.5vw,1.35rem)] leading-[1.15]')} style={{ color: INK }}>{o.name}</h3>
                  {/* 11 Dec 2026, on request (even edges on the whole Defence page): justified like every other paragraph
                      here (def-even, with hyphens for the narrow cards); it was forced left until then.
                      12 Dec 2026 ("make the alignment proper": "engi-neered", "bat-tery" and short last lines): whole words,
                      every line even, the last one too; the box may narrow by up to 50 % (more lines are fine: "if needed increase the number of lines") and never takes word gaps over 0.8 em (data-even="offer"); hyphenated words stay whole (Whole).
                      14 Dec 2026: the card takes the width its text needs instead (the row above); the narrowing box is
                      only for one card to a line (phones and small tablets) */}
                  <div data-even="offer" className="mt-3 mb-5"><p data-fill="tracking" className="m-0 text-[14.5px] leading-[1.6] text-muted hyphens-none"><Whole text={o.text} /></p></div>
                  <Link to={`${BASE}/solutions/${o.slug}`} className="mt-auto inline-flex items-center gap-2 font-mono text-[12px] font-medium tracking-[.14em] uppercase hover:underline" style={{ color: OLIVE }}>See the solution <span aria-hidden="true">→</span></Link>
                </div>
              </li>
            ))}
          </ul>
        </Wrap>
      </section>
      <StandardsAndConfidential />
    </>
  );
}

/* ---------------------------------------------------------------- the page */

const SEO = {
  home: ['Defence: Power for Defence Applications', 'Keeping those who defend the nation, always one step ahead of ready. Rugged FaraDigm power equipment that starts in freezing cold and never loses supply.'],
  solutions: ['Defence Solutions', 'Cold starting, DC power supply, onboard power and DC short battery backup: FaraDigm UltraCap solutions for defence.'],
  offerings: ['Defence Offerings: UltraCap Starters & DC Power', 'The FaraDigm equipment behind our defence solutions: jump start devices, KranKing UltraCap modules, onboard DC power and UltraCap backup units, type tested to JSS 55555.'],
  engineer: ['Our Engineer Sahab: Sanjeev Kumar', 'Sanjeev Kumar, Engineer Sahab: twenty years beside the Armed Forces’ equipment, from missile systems to the vehicles that move men and material.'],
  contact: ['Contact Us: Talk to Our Defence Engineer', 'Contact FaraDigm’s defence team: describe your engine starting, DC power or backup problem and talk to the engineer behind our defence solutions.'],
};

export default function DefencePage() {
  const view = viewFor(useParams()['*'] || '');
  // The opening plays once, when the Defence page opens (GSAP ends it; the timer is the safety net)
  const [first, setFirst] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setFirst(false), 3200);
    return () => clearTimeout(t);
  }, []);
  const [title, description] = view?.solution ? [`${view.solution.name} for Defence`, view.solution.intro] : SEO[view?.tab || 'home'];
  // Each view is its own page for search: its own title, description and breadcrumb (Home > Industries > Defence > view),
  // the Defence share image, and the schema.org type that fits it (the offerings list is named as an ItemList)
  const crumb = !view || view.tab === 'home' ? 'Defence' : view.solution ? view.solution.name : (defenceTabs.find((t) => t.id === view.tab)?.label || 'Defence');
  const schema = view?.tab === 'offerings'
    ? { pageType: 'CollectionPage', items: [{ '@type': 'ItemList', name: offerings.title, itemListElement: offerings.items.map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: o.name, url: `${ORIGIN}${BASE}/solutions/${o.slug}` })) }] }
    : { pageType: view?.tab === 'engineer' ? 'AboutPage' : view?.tab === 'contact' ? 'ContactPage' : 'CollectionPage' };
  useSeo({ title, description, crumb, image: '/og/defence.jpg', schema });

  const key = view ? view.solution?.slug || view.tab : '';
  const root = useRef(null);
  // Every view runs its own motion; changing view clears the last one's (revertOnUpdate)
  useGSAP(() => {
    if (!root.current) return undefined;
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const open = root.current.querySelector('[data-open]');
      if (open) playOpening(open, () => setFirst(false));
      heroIn(root.current, open ? 1.5 : 0.05);
      reveals(root.current);
      loops(root.current);
    });
    mm.add(`${MOTION} and ${FINE}`, () => pointerFx(root.current));
    mm.add('(prefers-reduced-motion: reduce)', () => setFirst(false));
    return () => mm.revert();
  }, { scope: root, dependencies: [key], revertOnUpdate: true });

  // Justified headlines fill their lines evenly (30 Nov 2026): each view, once the fonts are in, and on every resize
  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    let t;
    const run = () => { fitHeadings(el); fitLines(el); fitPairs(el); };
    const onResize = () => { clearTimeout(t); t = setTimeout(run, 150); };
    (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(run));
    window.addEventListener('resize', onResize);
    // 12 Dec 2026: a set-lines headline also refits when its own width changes without a resize (Home: the even-lines
    // fill narrows the column once its search is done). Only a change of width counts: fitting changes the height
    const widths = new WeakMap();
    const ro = 'ResizeObserver' in window ? new ResizeObserver((entries) => {
      const changed = entries.filter((e) => widths.has(e.target) && widths.get(e.target) !== e.contentRect.width);
      entries.forEach((e) => widths.set(e.target, e.contentRect.width));
      if (changed.length) fitLines(el);
    }) : null;
    el.querySelectorAll('[data-lines]').forEach((h) => ro?.observe(h));
    return () => { clearTimeout(t); window.removeEventListener('resize', onResize); ro?.disconnect(); };
  }, [key]);

  // 12 Dec 2026, on request (every line of every text block ending on the same edge, the last ones too): each
  // [data-even] box fills its paragraphs' lines (lib/evenLines.js). "gaps": the width with the narrowest word gaps;
  // "box": a small card's text, as the Industries value boxes (the rest of a line spread between its letters);
  // "text": as "box", narrowing by up to 20 % (the problem text); "note": as "box", the bordered note itself
  // narrowing round its text by up to 55 % (a short note needs a much narrower measure); "card": the card takes the
  // width its text fills (fillCard; tablets: as "wide"). A [data-even-row] row of cards (Offerings, 14 Dec 2026): each
  // card takes the width its text fills (fillRow); its boxes are left to it
  useFillEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const stops = [
      ...Array.from(el.querySelectorAll('[data-even-row]'), (row) => fillAll(row, EVEN[row.dataset.evenRow] || EVEN.gaps, fillRow)),
      ...Array.from(el.querySelectorAll('[data-even]'), (box) => (box.closest('[data-even-row]') ? null : fillAll(box, EVEN[box.dataset.even] || EVEN.gaps, box.dataset.even === 'card' ? fillCard : undefined))).filter(Boolean),
    ];
    return () => stops.forEach((stop) => stop());
  }, [key]);

  if (!view) return <Navigate to={BASE} replace />;
  if (view.redirect) return <Navigate to={view.redirect} replace />;
  return (
    <WidePage>
      {/* def-even (30 Nov 2026): every heading and paragraph ends evenly on both sides (index.css) */}
      <div ref={root} className="def-even">
        {first && <Opening />}
        <DefenceHeader tab={view.tab} solution={view.solution} />
        <div key={key} data-view>
          {view.tab === 'home' && <HomeView />}
          {view.tab === 'solutions' && <SolutionView s={view.solution} />}
          {view.tab === 'offerings' && <OfferingsView />}
          {view.tab === 'engineer' && <EngineerView />}
          {/* The site's enquiry card in Defence green (30 Nov 2026, on request; .def-contact in index.css) */}
          {view.tab === 'contact' && <div className="def-contact"><h1 className="sr-only">Contact FaraDigm’s defence team</h1><Contact /></div>}
        </div>
        <DefenceFooter />
      </div>
    </WidePage>
  );
}

/* ---------------------------------------------------------------- motion (GSAP) */
// Hooks in the markup: data-open (the opening), data-hero (a view's head: data-w words, data-in blocks, data-scr
// labels, data-hud photos, data-topo lines), data-rev (a block that plays as it scrolls into view: the same, plus
// data-c cards, data-li list items, data-row table rows), data-scan / data-sweep / data-ticker / data-par (loops and
// parallax, each paused while off screen), data-mag / data-tilt (follow a mouse pointer).

const SCRAMBLE = '01<>/+-#';
const some = (els) => els.length > 0;

/** The opening: radar and logo come up, DEFENCE decodes, then the blast doors part on the page. */
function playOpening(open, done) {
  const q = gsap.utils.selector(open);
  const word = q('[data-open-word]')[0];
  gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: done })
    .from(q('[data-open-radar]'), { scale: 0.5, opacity: 0, duration: 0.9 }, 0)
    .to(q('[data-sweep]'), { rotation: 540, duration: 1.7, ease: 'none' }, 0)
    .from(q('[data-open-logo]'), { y: 18, opacity: 0, duration: 0.7 }, 0.1)
    .fromTo(q('[data-open-line]'), { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'power3.inOut' }, 0.2)
    .to(word, { scrambleText: { text: word.textContent, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', speed: 0.6 }, duration: 0.9 }, 0.2)
    .to(q('[data-open-mark]'), { scale: 1.1, opacity: 0, duration: 0.35, ease: 'power2.in' }, 1.2)
    .to(q('.is-top'), { yPercent: -101, duration: 0.9, ease: 'expo.inOut' }, 1.3)
    .to(q('.is-bottom'), { yPercent: 101, duration: 0.9, ease: 'expo.inOut' }, 1.3)
    .set(open, { pointerEvents: 'none' }, 1.45);
}

function scramble(tl, el, at) {
  tl.from(el, { opacity: 0, duration: 0.2 }, at)
    .to(el, { scrambleText: { text: el.textContent, chars: SCRAMBLE, speed: 0.5, revealDelay: 0.15 }, duration: 1 }, at);
}

/** A photo frame: the photo wipes up into view, then the brackets fly in to its corners. */
function hudIn(tl, hud, at) {
  const inner = hud.querySelector('[data-hud-in]');
  const img = inner.querySelector(':scope > img'); // the slideshow's pictures sit inside .def-slide boxes and move with CSS
  tl.fromTo(inner, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath' }, at);
  if (img) tl.from(img, { scale: 1.3, duration: 1.8, clearProps: 'transform' }, at);
  tl.from(hud.querySelectorAll('[data-br]'), { opacity: 0, x: (i) => (i % 2 ? 28 : -28), y: (i) => (i < 2 ? -28 : 28), duration: 0.9, stagger: 0.06 }, at + 0.75);
}

/** A view's head plays straight away (after the opening, the first time). */
function heroIn(root, delay) {
  const hero = root.querySelector('[data-hero]');
  if (!hero) {
    gsap.from(root.querySelector('[data-view]'), { opacity: 0, y: 16, duration: 0.7, delay, ease: 'power3.out', clearProps: 'all' });
    return;
  }
  // Blocks that play on scroll (the Engineer's story) are left to reveals()
  const q = (sel) => gsap.utils.toArray(hero.querySelectorAll(sel)).filter((el) => !el.closest('[data-rev]'));
  const tl = gsap.timeline({ delay, defaults: { ease: 'expo.out' } });
  if (some(q('[data-w]'))) tl.from(q('[data-w]'), { yPercent: 118, rotate: 7, duration: 1.15, stagger: 0.04 }, 0);
  if (some(q('[data-in]'))) tl.from(q('[data-in]'), { y: 44, opacity: 0, duration: 1, stagger: 0.08 }, 0.2);
  q('[data-scr]').forEach((el) => scramble(tl, el, 0.05));
  q('[data-hud]').forEach((el) => hudIn(tl, el, 0.15));
  const lines = hero.querySelectorAll('[data-topo] path');
  if (lines.length) tl.fromTo(lines, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, stagger: 0.07, ease: 'power2.inOut' }, 0);
  const mark = hero.querySelector('[data-par]');
  if (mark) tl.from(mark, { xPercent: 14, opacity: 0, duration: 1.8 }, 0.1);
}

/** Each data-rev block plays once, as it comes into view. */
function reveals(root) {
  root.querySelectorAll('[data-rev]').forEach((block) => {
    const q = (sel) => gsap.utils.toArray(block.querySelectorAll(sel));
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    if (some(q('[data-w]'))) tl.from(q('[data-w]'), { yPercent: 118, rotate: 6, duration: 1.1, stagger: 0.035 }, 0);
    q('[data-scr]').forEach((el) => scramble(tl, el, 0));
    if (some(q('[data-c]'))) tl.from(q('[data-c]'), { y: 56, opacity: 0, duration: 1.1, stagger: 0.1 }, 0.1);
    if (some(q('[data-li]'))) tl.from(q('[data-li]'), { x: -24, opacity: 0, duration: 0.8, stagger: 0.05 }, 0.35);
    if (some(q('[data-row]'))) tl.from(q('[data-row]'), { x: -40, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.25);
    q('[data-hud]').forEach((el) => hudIn(tl, el, 0.1));
    ScrollTrigger.create({ trigger: block, start: 'top 90%', once: true, onEnter: () => tl.play() });
  });
}

/** The loops and the parallax, each paused while off screen. */
function loops(root) {
  root.querySelectorAll('[data-scan]').forEach((el) => {
    // Moved with a transform, not top (17 Dec 2026: top lays the page out again on every frame); the height it crosses
    // is read afresh at each pass
    gsap.set(el, { top: '-4%' });
    playInView(gsap.fromTo(el, { y: 0 }, { y: () => el.parentElement.offsetHeight * 1.08, duration: 2.6, ease: 'none', repeat: -1, repeatDelay: 1.4, repeatRefresh: true }), el.parentElement);
  });
  root.querySelectorAll('[data-sweep]').forEach((el) => {
    if (!el.closest('[data-open]')) playInView(gsap.to(el, { rotation: 360, duration: 5, ease: 'none', repeat: -1 }), el.parentElement);
  });
  root.querySelectorAll('[data-topo]').forEach((el) => {
    playInView(gsap.to(el, { rotation: 360, duration: 180, ease: 'none', repeat: -1, transformOrigin: '50% 50%' }), el.parentElement);
  });
  root.querySelectorAll('[data-ticker]').forEach((el) => marquee(el, { duration: 42 }));
  root.querySelectorAll('[data-par]').forEach((el) => {
    gsap.to(el, { yPercent: -40, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top top', end: 'bottom top', scrub: true } });
  });
}

/** Mouse only: buttons lean towards the pointer, photo frames tilt with it. */
function pointerFx(root) {
  const off = [];
  const on = (el, move, leave) => {
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', leave);
    off.push(() => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave); });
  };
  root.querySelectorAll('[data-mag]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    on(el, (e) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.22); y((e.clientY - r.top - r.height / 2) * 0.35); }, () => { x(0); y(0); });
  });
  root.querySelectorAll('[data-tilt]').forEach((el) => {
    gsap.set(el, { transformPerspective: 1000 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.7, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.7, ease: 'power3' });
    on(el, (e) => { const r = el.getBoundingClientRect(); rx(-((e.clientY - r.top) / r.height - 0.5) * 7); ry(((e.clientX - r.left) / r.width - 0.5) * 9); }, () => { rx(0); ry(0); });
  });
  return () => off.forEach((f) => f());
}

/* ---------------------------------------------------------------- even headlines (30 Nov 2026)
   The user asked for every block of text on Defence to end evenly on both sides. Paragraphs are justified by CSS
   (.def-even in index.css). A headline is justified too, but with three or four big words to a line, a word that just
   misses the line leaves wide gaps ("Keeping   those   who"). So each justified multi-line headline tries sizes from
   78 % to 108 % of its own and keeps the one closest to 100 % whose widest gap stays under half its letter height
   (else the one with the smallest gap). Word positions come from layout boxes (the word masks of <Words>, or text
   ranges), so the GSAP word rise does not disturb the measure. */

/** The widest gap between two words on any line but the last, in ems; 0 for a one-line heading. */
function widestGap(h) {
  const fs = parseFloat(getComputedStyle(h).fontSize);
  let boxes;
  const masks = h.querySelectorAll('[data-w]');
  if (masks.length) {
    boxes = Array.from(masks, (w) => { const m = w.parentElement; return { l: m.offsetLeft, r: m.offsetLeft + m.offsetWidth, t: m.offsetTop }; });
  } else {
    boxes = [];
    const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      for (const m of n.data.matchAll(/\S+/g)) {
        const r = document.createRange();
        r.setStart(n, m.index);
        r.setEnd(n, m.index + m[0].length);
        const b = r.getBoundingClientRect();
        if (b.width) boxes.push({ l: b.left, r: b.right, t: b.top });
      }
    }
  }
  const lines = [];
  boxes.forEach((b) => {
    let line = lines.find((x) => Math.abs(x.t - b.t) < fs * 0.5);
    if (!line) { line = { t: b.t, w: [] }; lines.push(line); }
    line.w.push(b);
  });
  let worst = 0;
  lines.slice(0, -1).forEach((line) => {
    line.w.sort((a, b) => a.l - b.l);
    for (let i = 1; i < line.w.length; i++) worst = Math.max(worst, (line.w[i].l - line.w[i - 1].r) / fs);
  });
  return worst;
}

function fitHeadings(root) {
  root.querySelectorAll('h1, h2').forEach((h) => {
    h.style.fontSize = '';
    if (h.hasAttribute('data-lines') || getComputedStyle(h).textAlign !== 'justify' || h.closest('[aria-hidden="true"]')) return;
    const base = parseFloat(getComputedStyle(h).fontSize);
    const tries = [];
    for (let k = 0.78; k <= 1.081; k += 0.01) {
      h.style.fontSize = `${(base * k).toFixed(2)}px`;
      tries.push({ k, gap: widestGap(h) });
    }
    const fine = tries.filter((x) => x.gap < 0.5).sort((a, b) => Math.abs(a.k - 1) - Math.abs(b.k - 1))[0];
    const pick = fine || tries.reduce((a, b) => (b.gap < a.gap ? b : a));
    h.style.fontSize = Math.abs(pick.k - 1) < 0.005 ? '' : `${(base * pick.k).toFixed(2)}px`;
  });
}

/* A title and its line as one block, both one width (12 Dec 2026, on request: "title and line same width"; the
   solution cards on Home, the four facts under each solution's photo, the two options under Confidential).
   [data-pair] holds [data-pair-a] (the title) and [data-pair-b] (its line). They meet in the middle: each is resized
   to the geometric mean of their widths, by no more than PAIR_LO–PAIR_HI of its own size. Where they are too far
   apart for that ("Instant" / "Takes over the moment supply drops"), the longer one first breaks into two balanced
   lines. If they still can't meet, the longer shrinks and the shorter grows as far as they may, and the shorter's
   letters take up what is left. Measured twice, as glyphs don't scale quite linearly. Phones (not justified) keep
   them as they are. */
// hero (12 Dec 2026, the solution openings): letter spacing within ±0.012 em only (wider read as another font), and
// the block may narrow to 72 % or grow to 112 % of its 430 px (DC Power Supply's paragraph only ends evenly in two lines,
// at about 465 px), each 10 % away from it costing 0.05 em of word gap
const EVEN = { gaps: { gaps: true }, cardtext: { gaps: true, narrow: 0.6, pull: 0.8, spread: 10 }, offer: { gaps: true, narrow: 0.5, pull: 0.6, spread: 10, maxGap: 0.8 }, hero: { gaps: true, track: 0.012, narrow: 0.72, widen: 1.12, weigh: 0.5 }, wide: { gaps: true, narrow: 0.45 }, card: { gaps: true, narrow: 0.45 }, text: { min: 0.86, linesMin: 0.8, narrow: 0.8 }, fill: { min: 0.86, linesMin: 0.8, narrow: 0.8, zoom: true }, note: { min: 0.86, linesMin: 0.8, narrow: 0.45 }, box: { min: 0.86, linesMin: 0.8 } };

const PAIR_LO = 0.75;
const PAIR_HI = 1.33;
const PAIR_PROPS = ['fontSize', 'width', 'whiteSpace', 'textWrap', 'textAlignLast', 'textJustify'];

/** The widest line of el as it is laid out now, px. */
function widestLine(el) {
  const r = document.createRange();
  r.selectNodeContents(el);
  const rects = Array.from(r.getClientRects()).filter((x) => x.width > 0);
  const rows = [];
  rects.forEach((x) => {
    let row = rows.find((y) => Math.abs(y.top - x.top) < x.height / 2);
    if (!row) { row = { top: x.top, l: x.left, r: x.right }; rows.push(row); }
    row.l = Math.min(row.l, x.left);
    row.r = Math.max(row.r, x.right);
  });
  return Math.max(0, ...rows.map((x) => x.r - x.l));
}

function fitPairs(root) {
  root.querySelectorAll('[data-pair]').forEach((box) => {
    const a = box.querySelector('[data-pair-a]');
    const b = box.querySelector('[data-pair-b]');
    if (!a || !b) return;
    [a, b].forEach((x) => PAIR_PROPS.forEach((p) => { x.style[p] = ''; }));
    if (getComputedStyle(b).textAlign !== 'justify') return;
    const pcs = getComputedStyle(a.parentElement);
    const avail = a.parentElement.clientWidth - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight);
    // One line each, at its own size
    // (text-wrap first: clearing it after white-space would clear the nowrap too, as both set text-wrap-mode)
    const oneLine = (x) => { x.style.textWrap = ''; x.style.whiteSpace = 'nowrap'; x.style.width = 'max-content'; return x.getBoundingClientRect().width; };
    const parts = [a, b].map((x) => ({ x, f: parseFloat(getComputedStyle(x).fontSize), w: oneLine(x), two: false }));
    const meets = () => Math.max(parts[0].w, parts[1].w) * PAIR_LO <= Math.min(parts[0].w, parts[1].w) * PAIR_HI;
    if (!meets()) {
      const long = parts[0].w > parts[1].w ? parts[0] : parts[1];
      if (/\s/.test(long.x.textContent.trim())) {
        long.x.style.whiteSpace = '';
        long.x.style.textWrap = 'balance';
        long.x.style.width = `${(long.w * 0.58).toFixed(1)}px`;
        long.w = widestLine(long.x);
        long.two = true;
      }
    }
    const [wa, wb] = [parts[0].w, parts[1].w];
    const lo = Math.max(wa, wb) * PAIR_LO;
    const hi = Math.min(wa, wb) * PAIR_HI;
    const target = Math.min(lo <= hi ? Math.min(Math.max(Math.sqrt(wa * wb), lo), hi) : lo, avail);
    parts.forEach((p) => {
      const k = Math.min(Math.max(target / p.w, PAIR_LO), PAIR_HI);
      p.x.style.fontSize = `${(p.f * k).toFixed(2)}px`;
      if (!p.two) {
        // the second measure: the exact size for the width
        const k2 = Math.min(Math.max(k * (target / oneLine(p.x)), PAIR_LO), PAIR_HI);
        p.x.style.fontSize = `${(p.f * k2).toFixed(2)}px`;
      }
      p.x.style.textWrap = p.two ? 'balance' : '';
      if (!p.two) p.x.style.whiteSpace = 'nowrap';
      p.x.style.width = `${target.toFixed(2)}px`;
      p.x.style.textAlignLast = 'justify';
      p.x.style.textJustify = 'inter-character';
    });
  });
}

/* A headline set in fixed lines (data-lines, 9 Dec 2026: "When the / cold wins, the / mission waits", asked for in three
   lines with both edges equal). No split of its words gives three lines of one width at one size, and stretching the
   gaps opened holes, so each line is sized instead, until it runs exactly as wide as the heading (whose width the page
   sets: it fills its column, so it ends on the same edge as the paragraph under it; 9 Dec 2026, the narrower lockup
   left a wide empty gap beside it). Measured twice, as glyphs don't scale quite linearly; text-align-last: justify
   takes up the last fraction of a pixel. */
function fitLines(root) {
  root.querySelectorAll('[data-lines]').forEach((h) => {
    const lines = Array.from(h.querySelectorAll(':scope > [data-line]'));
    if (!lines.length) return;
    lines.forEach((l) => { l.style.fontSize = ''; l.style.width = ''; });
    // A quote (the problem's, 12 Dec 2026) is set in lines only where text is justified: phones read it as a paragraph
    if (h.dataset.lines === 'quote' && getComputedStyle(h).textAlign !== 'justify') return;
    const base = parseFloat(getComputedStyle(h).fontSize);
    const widths = lines.map((l) => l.getBoundingClientRect().width);
    const target = h.clientWidth;
    lines.forEach((l, i) => {
      let size = (base * target) / widths[i];
      l.style.fontSize = `${size.toFixed(2)}px`;
      size *= target / l.getBoundingClientRect().width;
      l.style.fontSize = `${size.toFixed(2)}px`;
      l.style.width = `${target.toFixed(2)}px`;
    });
  });
}

