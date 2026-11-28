import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Logo from '../components/ui/Logo.jsx';
import { WidePage, Wrap, WideWrap } from '../components/ui/Layout.jsx';
import Contact from '../components/Contact.jsx';
import logoImg from '../assets/logo-small.webp';
import { footerColumns } from '../data/content.js';
import { BASE, confidential, contactTo, defenceFooter, defenceHome, defenceTabs, engineer, solutions, standards } from '../data/defence.js';
import useSeo from '../lib/seo.js';
import { cn } from '../lib/env.js';

// Industries · Defence, opened from the "Defence" tab on the Industries page (28 Nov 2026). Its own header, tabs and
// green footer (the site's header and footer are left off it, App.jsx Layout), with these views:
//   /industries/defence                         Home (the "Defense-Home" brief)
//   /industries/defence/solutions               the four solutions ("Overview")
//   /industries/defence/solutions/<slug>        one solution (from "FaraDigm – Defense solutions (2).html")
//   /industries/defence/our-engineer-sahab      SAK Sir's story and photo
//   /industries/defence/contact                 the site's enquiry card
// Opening the page plays the Defence opening (.def-open in index.css); the site's own intro is skipped here.
// The words are in data/defence.js. Sign in: the gated part isn't built yet, so its buttons show but don't act.
// (25–28 Nov 2026 the page was a navy band with "DEFENCE" and a "Content coming soon" block.)

const OLIVE = '#556B2F';
const INK = '#2B3310'; // text on white and the light olive bands
const PALE = '#E6EBD2'; // text on olive
const ACCENT = '#C5DA8F';
const BAND = '#F3F6E6';
const EDGE = '#DCDFCB';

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
  if (parts[0] === 'solutions' && parts.length === 1) return { tab: 'solutions' };
  if (parts[0] === 'solutions' && parts.length === 2) {
    const solution = solutions.find((s) => s.slug === parts[1]);
    return solution ? { tab: 'solutions', solution } : null;
  }
  if (parts.length === 1 && parts[0] === 'our-engineer-sahab') return { tab: 'engineer' };
  if (parts.length === 1 && parts[0] === 'contact') return { tab: 'contact' };
  return null;
}

/* ---------------------------------------------------------------- the frame */

function DefenceHeader({ tab }) {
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
    <footer data-theme="dark" className="border-t border-white/20 text-white" style={{ background: OLIVE }}>
      <WideWrap className="pt-12 pb-6 max-sm:pt-10">
        <div className="grid grid-cols-[1.5fr_1fr_1.2fr_1fr] gap-10 max-lg:grid-cols-3 max-sm:grid-cols-1 max-sm:gap-8">
          <div className="max-lg:col-span-3 max-sm:col-span-1">
            <Logo plate className="inline-flex" />
            <p className="mt-5 mb-0 max-w-[380px] text-[14.5px] leading-[1.65]" style={{ color: PALE }}>{defenceFooter.text}</p>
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
      </WideWrap>
    </footer>
  );
}

/** The olive screen that opens the Defence page, then lifts away (CSS: .def-open in index.css). */
function Opening() {
  return (
    <div className="def-open" aria-hidden="true">
      <div className="def-mark">
        <span className="inline-flex bg-white px-4 py-2.5"><img src={logoImg} alt="" width="480" height="98" className="block h-[34px] w-auto" /></span>
        <span className="font-mono text-[13px] font-medium tracking-[.34em] text-white uppercase">Defence</span>
        <i className="def-line" />
      </div>
    </div>
  );
}

// Buttons on olive: the white one goes to Contact Us; "Sign in to know more" shows but waits for the gated part
const onOliveMain = 'inline-flex min-h-12 items-center justify-center bg-white px-6 text-[15px] font-semibold transition-colors hover:bg-[#E6EBD2] max-sm:w-full';
const onOliveSoon = 'inline-flex min-h-12 cursor-default items-center justify-center border border-white/70 px-6 text-[15px] font-semibold text-white max-sm:w-full';
const ConnectLink = ({ children = 'Connect with our Engineer Sahab' }) => <Link to={contactTo} className={onOliveMain} style={{ color: INK }}>{children}</Link>;
const SignInSoon = () => <span aria-disabled="true" title="Coming soon" className={onOliveSoon}>Sign in to know more</span>;

/* ---------------------------------------------------------------- Home */

function Photos() {
  const { photos } = defenceHome;
  const [on, setOn] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setOn((i) => (i + 1) % photos.length), 4000);
    return () => clearInterval(id);
  }, [photos.length]);
  return (
    // The frame takes the first photo's own shape, so the wide photos show whole (nothing cropped); a photo of
    // another shape (the upright unit) sits whole inside it on a pale ground
    <div className="def-rise relative self-center overflow-hidden rounded-md" style={{ '--d': 2, aspectRatio: `${photos[0].w} / ${photos[0].h}`, background: BAND }}>
      {photos.map((p, i) => (
        <Img key={p.src} p={p} priority={!i} className={cn('absolute inset-0 size-full transition-opacity duration-[900ms]', Math.abs(p.w / p.h - photos[0].w / photos[0].h) < 0.1 ? 'object-cover' : 'object-contain', i === on ? 'opacity-100' : 'opacity-0')} />
      ))}
      <span aria-hidden="true" className="absolute right-4 bottom-4 flex gap-1.5">
        {photos.map((p, i) => <i key={p.src} className={cn('block h-2 rounded-full bg-white transition-all', i === on ? 'w-5' : 'w-2 opacity-55')} />)}
      </span>
    </div>
  );
}

function HomeView() {
  return (
    <>
      <section className="bg-white pt-[clamp(40px,5vw,64px)] pb-[clamp(32px,4vw,48px)]">
        <Wrap className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-stretch gap-[clamp(32px,4vw,56px)] max-lg:grid-cols-1">
          <div>
            <h1 className={cn(display, 'def-rise m-0 text-[clamp(2rem,3.6vw,2.9rem)] leading-[1.08] tracking-[-.02em]')} style={{ color: INK, '--d': 0 }}>{defenceHome.title}</h1>
            <div className="def-rise max-w-[620px] text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] text-muted" style={{ '--d': 1 }}>
              {defenceHome.paras.map((t) => <p key={t} className="mt-5 mb-0 first:mt-6">{t}</p>)}
              <p className="mt-5 mb-0">{defenceHome.last[0]}<br />{defenceHome.last[1]}</p>
            </div>
          </div>
          <Photos />
        </Wrap>
      </section>
      {/* Our solutions, on white; each opens its own page */}
      <section className="bg-white pb-[clamp(48px,6vw,72px)]">
        <Wrap>
          <div className="def-rise border-t border-line pt-7" style={{ '--d': 3 }}>
            <h2 className={eyebrow} style={{ color: OLIVE }}>Our solutions</h2>
            <ul className="m-0 mt-4 flex list-none flex-wrap gap-2.5 p-0 max-sm:flex-col">
              {solutions.map((s) => (
                <li key={s.slug}>
                  <Link to={`${BASE}/solutions/${s.slug}`} className="inline-flex min-h-11 items-center border bg-white px-[18px] text-[14px] font-semibold transition-colors hover:bg-[#556B2F] hover:text-white max-sm:w-full" style={{ borderColor: OLIVE, color: INK }}>
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Wrap>
      </section>
    </>
  );
}

/* ---------------------------------------------------------------- Solutions */

// The row of solutions at the top of every Solutions view: Overview, then the four
function SolutionNav({ current }) {
  const items = [['Overview', `${BASE}/solutions`, !current], ...solutions.map((s) => [s.name, `${BASE}/solutions/${s.slug}`, current === s.slug])];
  return (
    <nav aria-label="Solutions" className="def-rise border-b border-white/20 py-5" style={{ '--d': 0 }}>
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

const Bullets = ({ items, onOlive = false }) => (
  <ul className="m-0 grid list-none gap-3 p-0">
    {items.map((t) => (
      <li key={typeof t === 'string' ? t : t[0]} className="flex gap-3.5 text-[15.5px] leading-[1.6]" style={{ color: onOlive ? PALE : INK }}>
        <span aria-hidden="true" className="mt-[7px] size-[9px] flex-none" style={{ background: onOlive ? '#A3BE5E' : OLIVE }} />
        <span>{typeof t === 'string' ? t : <><strong className="font-semibold" style={{ color: onOlive ? '#fff' : INK }}>{t[0]}</strong> {t[1]}</>}</span>
      </li>
    ))}
  </ul>
);

const Card = ({ children, className }) => <div className={cn('border-t-[3px] bg-white p-[clamp(20px,2.4vw,32px)]', className)} style={{ borderColor: OLIVE }}>{children}</div>;
const Eyebrow = ({ children, light = false }) => <p className={eyebrow} style={{ color: light ? ACCENT : OLIVE }}>{children}</p>;
const Note = ({ children }) => <p className="mt-6 mb-0 border-l-[3px] bg-white px-5 py-4 text-[15px] leading-[1.6]" style={{ borderColor: OLIVE, color: INK, boxShadow: `inset 0 0 0 1px ${EDGE}` }}>{children}</p>;

// Three or four small cards with a line over each ("What you can count on", the K9 Vajra steps, the standards)
function SmallCards({ items, cols = 3 }) {
  return (
    <ul className={cn('m-0 mt-7 grid list-none gap-4 p-0 max-md:grid-cols-1', cols === 4 ? 'grid-cols-4 max-lg:grid-cols-2' : 'grid-cols-3')}>
      {items.map(([small, title, text]) => (
        <li key={title} className="border border-t-[3px] bg-white p-5" style={{ borderColor: EDGE, borderTopColor: OLIVE }}>
          <Eyebrow>{small}</Eyebrow>
          <h3 className="mt-2 mb-0 text-[17px] leading-[1.35] font-semibold" style={{ color: INK }}>{title}</h3>
          <p className="mt-2 mb-0 text-[14.5px] leading-[1.6] text-muted">{text}</p>
        </li>
      ))}
    </ul>
  );
}

const Band = ({ children, tint = false }) => (
  <section className="py-[clamp(48px,6vw,80px)]" style={tint ? { background: BAND, borderTop: `1px solid ${EDGE}`, borderBottom: `1px solid ${EDGE}` } : { background: '#fff' }}>
    <Wrap>{children}</Wrap>
  </section>
);

function SolutionView({ s }) {
  // The bands after "The problem" (tinted) alternate white, tinted, white… in the order they appear
  let n = 0;
  const tint = () => n++ % 2 === 1;
  return (
    <>
      {/* Olive opening: the solutions row, the words beside the picture, four facts */}
      <section data-theme="dark" className="text-white" style={{ background: OLIVE }}>
        <Wrap>
          <SolutionNav current={s.slug} />
          <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-stretch gap-[clamp(32px,4vw,56px)] py-[clamp(40px,5vw,64px)] max-lg:grid-cols-1">
            <div className="def-rise" style={{ '--d': 1 }}>
              <Eyebrow light>{s.tag}</Eyebrow>
              <h1 className={cn(display, 'mt-4 mb-0 text-[clamp(2rem,4vw,3.4rem)] leading-[1.06] tracking-[-.02em] text-white')}>{s.title}</h1>
              <p className="mt-5 mb-0 max-w-[620px] text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7]" style={{ color: PALE }}>{s.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3"><ConnectLink /><SignInSoon /></div>
            </div>
            {/* The whole photo at its own shape (nothing cropped), no taller than 520px */}
            <div className="def-rise flex items-center justify-center self-center" style={{ '--d': 2 }}>
              <Img p={s.photo} priority className={cn('block h-auto max-h-[520px] w-auto max-w-full rounded-md', s.photo.contain && 'bg-white p-[6%]')} />
            </div>
          </div>
          <ul className="def-rise m-0 grid list-none grid-cols-4 border-t border-white/25 p-0 max-lg:grid-cols-2 max-sm:grid-cols-1" style={{ '--d': 3 }}>
            {s.facts.map(([title, text], i) => (
              <li key={title} className={cn('px-[clamp(16px,2vw,28px)] py-6', i && 'border-l border-white/25 max-lg:[&:nth-child(3)]:border-l-0 max-sm:border-l-0 max-sm:border-t')}>
                <b className={cn(display, 'block text-[clamp(1.25rem,1.8vw,1.6rem)] leading-[1.1] text-white')}>{title}</b>
                <span className="mt-2 block text-[14px] leading-[1.5]" style={{ color: PALE }}>{text}</span>
              </li>
            ))}
          </ul>
        </Wrap>
      </section>

      {/* The problem and what's at stake */}
      <Band tint>
        <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
          <Card>
            <Eyebrow>The problem</Eyebrow>
            <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}>{s.problem.title}</h2>
            {s.problem.paras.map((t) => <p key={t} className="mt-4 mb-0 text-[15.5px] leading-[1.7] text-muted">{t}</p>)}
          </Card>
          <Card>
            <Eyebrow>What’s at stake</Eyebrow>
            <h2 className={cn(h2, 'mt-3 mb-5')} style={{ color: INK }}>Why it matters</h2>
            <Bullets items={s.stakes.items} />
            {s.stakes.note && <Note>{s.stakes.note}</Note>}
          </Card>
        </div>
      </Band>

      {s.choose && (
        <Band tint={tint()}>
          <Eyebrow>{s.choose.eyebrow}</Eyebrow>
          <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}>{s.choose.title}</h2>
          <div className="mt-7 overflow-x-auto border" style={{ borderColor: EDGE }}>
            <table className="w-full min-w-[560px] border-collapse text-left text-[15px]">
              <thead>
                <tr className="text-white" style={{ background: OLIVE }}>
                  {s.choose.head.map((h) => <th key={h} scope="col" className="px-5 py-3 font-mono text-[11.5px] font-medium tracking-[.12em] uppercase">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {s.choose.rows.map(([need, start, to], i) => (
                  <tr key={need} style={{ background: i % 2 ? BAND : '#fff', borderTop: `1px solid ${EDGE}` }}>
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
          <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}>{s.count.title}</h2>
          <SmallCards items={s.count.items} />
        </Band>
      )}

      {s.proven && (
        <Band tint={tint()}>
          <Eyebrow>{s.proven.eyebrow}</Eyebrow>
          <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}>{s.proven.title}</h2>
          <p className="mt-4 mb-0 max-w-[760px] text-[15.5px] leading-[1.7] text-muted">{s.proven.text}</p>
          <SmallCards items={s.proven.steps} />
        </Band>
      )}

      {/* Who we solve it for (DC Power Supply has none) */}
      {s.serves && <Band tint={tint()}>
        <Eyebrow>Where it serves</Eyebrow>
        <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}>Who we solve it for</h2>
        <div className="mt-7 grid grid-cols-2 gap-6 max-lg:grid-cols-1">
          <Card className="border border-t-[3px]"><Bullets items={s.serves.items} /></Card>
          <Card className="border border-t-[3px]">
            {s.serves.text && <p className="m-0 text-[15.5px] leading-[1.7]" style={{ color: INK }}>{s.serves.text}</p>}
            {s.serves.aside && <Note><strong className="font-semibold">{s.serves.aside[0]}</strong> {s.serves.aside[1]}</Note>}
            {s.serves.cards && (
              <ul className="m-0 grid list-none gap-4 p-0">
                {s.serves.cards.map(([small, title, text]) => (
                  <li key={title} className="border border-t-[3px] p-5" style={{ borderColor: EDGE, borderTopColor: OLIVE }}>
                    <Eyebrow>{small}</Eyebrow>
                    <h3 className="mt-2 mb-0 text-[17px] font-semibold" style={{ color: INK }}>{title}</h3>
                    <p className="mt-2 mb-0 text-[14.5px] leading-[1.6] text-muted">{text}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </Band>}

      <StandardsAndConfidential />
    </>
  );
}

function StandardsAndConfidential() {
  return (
    <>
      <Band tint>
        <Eyebrow>{standards.eyebrow}</Eyebrow>
        <h2 className={cn(h2, 'mt-3')} style={{ color: INK }}>{standards.title}</h2>
        <SmallCards items={standards.items} cols={4} />
      </Band>
      <section data-theme="dark" className="py-[clamp(48px,6vw,80px)] text-white" style={{ background: '#3E4F22' }}>
        <Wrap>
          <Eyebrow light>{confidential.eyebrow}</Eyebrow>
          <h2 className={cn(h2, 'mt-3 max-w-[760px] text-white')}>{confidential.title}</h2>
          <p className="mt-4 mb-0 max-w-[820px] text-[15.5px] leading-[1.7]" style={{ color: PALE }}>{confidential.text}</p>
          <div className="mt-8 grid grid-cols-2 gap-5 max-lg:grid-cols-1">
            {[confidential.connect, confidential.signin].map(([small, title, text], i) => (
              <div key={title} className="flex flex-col items-start border border-white/20 p-[clamp(20px,2.4vw,32px)]" style={{ background: OLIVE }}>
                <Eyebrow light>{small}</Eyebrow>
                <h3 className={cn(display, 'mt-3 mb-0 text-[clamp(1.3rem,1.9vw,1.6rem)] leading-[1.2]')}>{title}</h3>
                <p className="mt-3 mb-6 text-[15px] leading-[1.65]" style={{ color: PALE }}>{text}</p>
                <div className="mt-auto max-sm:w-full">{i ? <SignInSoon /> : <ConnectLink />}</div>
              </div>
            ))}
          </div>
        </Wrap>
      </section>
    </>
  );
}

// "Overview": the four solutions, each opening its page
function OverviewView() {
  return (
    <>
      <section data-theme="dark" className="text-white" style={{ background: OLIVE }}>
        <Wrap>
          <SolutionNav />
          <div className="def-rise py-[clamp(40px,5vw,64px)]" style={{ '--d': 1 }}>
            <Eyebrow light>Our solutions</Eyebrow>
            <ul className="m-0 mt-6 grid list-none grid-cols-2 gap-5 p-0 max-md:grid-cols-1">
              {solutions.map((s) => (
                <li key={s.slug}>
                  <Link to={`${BASE}/solutions/${s.slug}`} className="group flex h-full flex-col border border-white/25 p-[clamp(20px,2.4vw,32px)] transition-colors hover:bg-white/10">
                    <Eyebrow light>{s.tag}</Eyebrow>
                    <h2 className={cn(display, 'mt-3 mb-0 text-[clamp(1.4rem,2.2vw,1.9rem)] leading-[1.15] text-white')}>{s.title}</h2>
                    <p className="mt-3 mb-5 text-[15px] leading-[1.65]" style={{ color: PALE }}>{s.intro}</p>
                    <span className="mt-auto font-mono text-[12px] tracking-[.12em] uppercase" style={{ color: ACCENT }}>{s.name} <span className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Wrap>
      </section>
      <StandardsAndConfidential />
    </>
  );
}

/* ---------------------------------------------------------------- Our Engineer Sahab */

function EngineerView() {
  const h3 = cn(display, 'mt-10 mb-0 text-[clamp(1.4rem,2vw,1.75rem)] leading-[1.2] text-white');
  const p = 'mt-4 mb-0 text-[clamp(1rem,1.2vw,1.0625rem)] leading-[1.7]';
  return (
    <section data-theme="dark" className="text-white" style={{ background: OLIVE }}>
      <Wrap className="grid grid-cols-[minmax(0,1fr)_minmax(0,460px)] items-start gap-[clamp(32px,4.5vw,64px)] py-[clamp(48px,6vw,80px)] max-lg:grid-cols-1">
        <div className="def-rise max-w-[780px]" style={{ '--d': 0 }}>
          <h1 className={cn(display, 'm-0 text-[clamp(2.3rem,4.6vw,3.75rem)] leading-[1.06] tracking-[-.02em]')}>{engineer.title}</h1>
          <h2 className={cn(display, 'mt-5 mb-0 text-[clamp(1.5rem,2.5vw,2.25rem)] leading-[1.15]')}>{engineer.subtitle}</h2>
          <p className="mt-5 mb-0 text-[clamp(1.1rem,1.5vw,1.25rem)] leading-[1.6] font-medium">{engineer.lead}</p>
          {engineer.intro.map((t) => <p key={t} className={p} style={{ color: PALE }}>{t}</p>)}
          {engineer.sections.map((sec) => (
            <div key={sec.title}>
              <h3 className={h3}>{sec.title}</h3>
              {sec.paras.map((t) => <p key={t} className={p} style={{ color: PALE }}>{t}</p>)}
              {sec.list && <div className="mt-5"><Bullets items={sec.list} onOlive /></div>}
              {sec.after?.map((t) => <p key={t} className={p} style={{ color: PALE }}>{t}</p>)}
            </div>
          ))}
        </div>
        {/* The photo stays in view beside the story on wide screens */}
        <figure className="def-rise sticky top-[96px] m-0 max-lg:static max-lg:mx-auto max-lg:w-full max-lg:max-w-[460px] max-lg:-order-1" style={{ '--d': 1 }}>
          <Img p={engineer.photo} priority className="block h-auto w-full rounded-md" />
        </figure>
      </Wrap>
    </section>
  );
}

/* ---------------------------------------------------------------- the page */

const SEO = {
  home: ['Defence: Power for Defence Applications', 'Keeping those who defend the nation, always one step ahead of ready. Rugged FaraDigm power equipment that starts in freezing cold and never loses supply.'],
  solutions: ['Defence Solutions', 'Cold starting, DC power supply, onboard power and DC short battery backup: FaraDigm UltraCap solutions for defence.'],
  engineer: ['Our Engineer Sahab', 'Mr. Sanjeev Kumar, Engineer Sahab: twenty years beside the Armed Forces’ equipment, from missile systems to the vehicles that move men and material.'],
  contact: ['Defence: Contact Us', 'Talk to the engineer behind our defence solutions.'],
};

export default function DefencePage() {
  const view = viewFor(useParams()['*'] || '');
  // The opening plays once, when the Defence page opens; moving between its tabs only fades the new view in
  const [first, setFirst] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setFirst(false), 2600);
    return () => clearTimeout(t);
  }, []);
  const [title, description] = view?.solution ? [`${view.solution.name}: Defence`, view.solution.intro] : SEO[view?.tab || 'home'];
  useSeo({ title, description, crumb: 'Defence', image: '/og/industries.jpg', schema: { pageType: 'CollectionPage' } });

  const key = view ? view.solution?.slug || view.tab : '';
  // Only a view opened after the first one fades in (the first one rises in with the opening)
  const firstKey = useRef(key);
  const moved = useRef(false);
  if (key !== firstKey.current) moved.current = true;
  if (!view) return <Navigate to={BASE} replace />;
  return (
    <WidePage>
      {first && <Opening />}
      <div className={cn(first && 'def-first')}>
        <DefenceHeader tab={view.tab} />
        <div key={key} className={cn(moved.current && 'def-view')}>
          {view.tab === 'home' && <HomeView />}
          {view.tab === 'solutions' && (view.solution ? <SolutionView s={view.solution} /> : <OverviewView />)}
          {view.tab === 'engineer' && <EngineerView />}
          {view.tab === 'contact' && <Contact />}
        </div>
        <DefenceFooter />
      </div>
    </WidePage>
  );
}
