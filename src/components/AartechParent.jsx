import { useEffect, useRef, useState } from 'react';
import { aartech, site } from '../data/content.js';
import { fetchTeam } from '../lib/api.js';
import { optimize } from '../lib/catalog.js';
import Reveal from './ui/Reveal.jsx';
import CountUp from './ui/CountUp.jsx';
import SectionHead from './ui/SectionHead.jsx';
import Eyebrow from './ui/Eyebrow.jsx';
import { Section, useWide, Wrap } from './ui/Layout.jsx';
import { cn } from '../lib/env.js';

const linkClass = 'text-link underline underline-offset-[3px] hover:decoration-2';
const ease = 'ease-[cubic-bezier(.16,1,.3,1)]';
// A child that rises in after its <Reveal> parent comes into view; pair with an inline transitionDelay to stagger
const rise = `translate-y-3 opacity-0 transition-[opacity,translate] duration-700 ${ease} group-data-[in]/reveal:translate-y-0 group-data-[in]/reveal:opacity-100`;
const stagger = (i, base = 0.15, step = 0.08) => ({ transitionDelay: `${base + i * step}s` });

/** A coloured edge that draws down the left side of a panel once it is revealed. */
function DrawnEdge({ className = 'bg-brand-navy' }) {
  return <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 origin-top scale-y-0 transition-transform delay-200 duration-1000 ${ease} group-data-[in]/reveal:scale-y-100 ${className}`} />;
}

/** Founding story, headline years, vision, mission and shared values of Aartech Solonics. */
function Overview() {
  return (
    <Section id="aartech" className="bg-surface-alt">
      <Wrap>
        <SectionHead index="01" eyebrow="Our parent company" title="Aartech Solonics Ltd.," bold="since 1982.">
          {aartech.intro}
        </SectionHead>

        {/* Headline years: each cell rises in turn, the year counts up and a rule draws under it */}
        <Reveal as="dl" className="grid grid-cols-4 border-y bg-surface-raised max-md:grid-cols-2">
          {aartech.figures.map((f, i) => (
            <div
              key={f.id}
              style={stagger(i)}
              className={`group/fig relative border-r px-6 py-7 transition-colors duration-300 last:border-r-0 hover:bg-navy-100/50 max-md:nth-2:border-r-0 max-md:nth-[-n+2]:border-b max-sm:px-4 ${rise}`}
            >
              <dt className="font-mono text-[11px] font-medium tracking-[.16em] text-muted uppercase">{f.label}</dt>
              <dd className="m-0 mt-2 font-mono text-[clamp(1.8rem,3.4vw,2.4rem)] leading-none font-medium text-heading">
                <CountUp to={Number(f.value)} />
              </dd>
              <span
                aria-hidden="true"
                style={stagger(i, 0.5, 0.12)}
                className={`mt-4 block h-0.5 w-10 origin-left scale-x-0 bg-brand-cyan transition-transform duration-700 ${ease} group-data-[in]/reveal:scale-x-100 group-hover/fig:w-16`}
              />
            </div>
          ))}
        </Reveal>
        <Reveal as="p" className="mt-3 font-mono text-xs tracking-[.12em] text-muted uppercase">{aartech.listings}</Reveal>

        <div className="mt-12 grid grid-cols-2 gap-6 max-md:grid-cols-1">
          {[
            ['Vision', aartech.vision, <><circle cx="12" cy="12" r="3" /><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /></>],
            ['Mission', aartech.mission, <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>],
          ].map(([label, text, icon], i) => (
            <Reveal
              key={label}
              delay={i}
              className="relative border bg-surface-raised p-8 pl-9 transition-[translate,border-color] duration-300 hover:-translate-y-1 hover:border-brand-navy max-sm:p-6 max-sm:pl-7"
            >
              <DrawnEdge />
              <div className="mb-4 flex items-center gap-3">
                <span className="grid size-9 place-items-center bg-navy-100 text-brand-navy">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-[18px]">{icon}</svg>
                </span>
                <Eyebrow flush>{label}</Eyebrow>
              </div>
              <p className={`m-0 font-display text-[1.2rem] leading-[1.45] font-semibold text-heading ${rise}`} style={stagger(0, 0.35)}>{text}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-12">
          <Eyebrow>Shared values</Eyebrow>
          <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
            {aartech.values.map((v, i) => (
              <li
                key={v}
                style={stagger(i, 0.1, 0.07)}
                className={cn('cursor-default rounded-full border bg-surface-raised px-4 py-2 text-sm font-medium text-heading hover:border-brand-navy hover:bg-brand-navy hover:text-white', rise, 'transition-[opacity,translate,background-color,color,border-color]')}
              >
                {v}
              </li>
            ))}
          </ul>
        </Reveal>
      </Wrap>
    </Section>
  );
}

/**
 * Milestones from 1982 to today as a horizontally scrolling strip, strung on a timeline track that
 * draws across as it comes into view. Arrow buttons and a progress bar make the scroll obvious.
 */
function History() {
  const strip = useRef(null);
  const [progress, setProgress] = useState(0);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = strip.current;
    if (!el) return undefined;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 1);
      setEnds({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const step = (dir) => {
    const el = strip.current;
    const card = el?.querySelector('li');
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: 'smooth' });
  };

  const arrow = 'grid size-11 place-items-center border bg-surface-raised text-heading transition-colors duration-200 hover:border-brand-navy hover:bg-brand-navy hover:text-white disabled:pointer-events-none disabled:opacity-35';

  return (
    <Section id="history">
      <Wrap>
        <div className="flex items-end justify-between gap-6">
          <SectionHead index="02" eyebrow="Our history" title="Four decades of" bold="application engineering." />
          <div className="mb-12 flex shrink-0 gap-2 max-sm:hidden">
            <button type="button" className={arrow} onClick={() => step(-1)} disabled={ends.start} aria-label="Earlier milestones">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="size-5"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" className={arrow} onClick={() => step(1)} disabled={ends.end} aria-label="Later milestones">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="size-5"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>

        <Reveal>
          <ol
            ref={strip}
            tabIndex={0}
            aria-label="Aartech Solonics milestones"
            className="m-0 flex list-none snap-x snap-mandatory gap-5 overflow-x-auto p-0 pb-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-focus [&::-webkit-scrollbar]:hidden"
          >
            {aartech.history.map((h, i) => (
              <li key={h.year} className="group/card w-[300px] shrink-0 snap-start max-sm:w-[78vw]">
                {/* Timeline track: the line draws across and the node fills in, one milestone after another */}
                <div aria-hidden="true" className="relative mb-5 h-3">
                  <span
                    style={stagger(Math.min(i, 6), 0.2, 0.12)}
                    className={`absolute top-1/2 left-0 h-px w-[calc(100%+20px)] origin-left scale-x-0 bg-line transition-transform duration-700 ${ease} group-data-[in]/reveal:scale-x-100`}
                  />
                  <span
                    style={stagger(Math.min(i, 6), 0.35, 0.12)}
                    className={`absolute top-0 left-0 size-3 border-2 bg-surface transition-colors duration-500 ${h.faradigm ? 'border-brand-cyan group-data-[in]/reveal:bg-brand-cyan' : 'border-brand-navy group-data-[in]/reveal:bg-brand-navy'}`}
                  />
                </div>
                <div
                  style={stagger(Math.min(i, 6), 0.25, 0.1)}
                  className={`relative overflow-hidden border bg-surface-raised transition-[opacity,translate,border-color] duration-700 group-hover/card:border-brand-navy ${h.faradigm ? 'border-brand-cyan' : ''} translate-y-4 opacity-0 ${ease} group-data-[in]/reveal:translate-y-0 group-data-[in]/reveal:opacity-100`}
                >
                  <div className="overflow-hidden">
                    <img src={h.img} alt="" loading="lazy" decoding="async" width="398" height="223" className="aspect-[398/223] w-full bg-surface-alt object-cover transition-transform duration-700 group-hover/card:scale-105" />
                  </div>
                  <div className="p-5">
                    <span className="font-mono text-[1.5rem] leading-none font-medium text-heading">{h.year}</span>
                    <span aria-hidden="true" className="mt-3 block h-0.5 w-8 bg-brand-cyan transition-[width] duration-500 group-hover/card:w-16" />
                    <p className="mt-3 mb-0 text-[15px] leading-[1.5] text-muted">{h.text}</p>
                    {h.faradigm && <span className="mt-3 inline-block rounded-full bg-cyan-100 px-3 py-1 font-mono text-[10px] font-medium tracking-[.16em] text-brand-navy uppercase">Faradigm® begins</span>}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        {/* Scroll position through the timeline */}
        <div aria-hidden="true" className="mt-6 h-0.5 bg-line">
          <span className="block h-full origin-left bg-brand-navy transition-transform duration-150" style={{ transform: `scaleX(${Math.max(progress, 0.08)})` }} />
        </div>
      </Wrap>
    </Section>
  );
}

/**
 * Leadership team cards: a navy panel lifts off each portrait in turn, then name, role and credentials rise in.
 * Also shown on its own on the About page, with its own heading (`index`, `title`, `bold`).
 */
export function Team({ index = '03', eyebrow = 'Leadership', title = 'The team behind', bold = 'Aartech & Faradigm®.', center = false }) {
  // Managed from the admin (Team page). If the API is down or the list is empty, the built-in team is shown.
  const [team, setTeam] = useState(null);
  useEffect(() => {
    let alive = true;
    const builtIn = () => aartech.team.map(({ img, ...p }) => ({ ...p, image: img }));
    fetchTeam()
      .then((items) => alive && setTeam(items.length ? items : builtIn()))
      .catch(() => alive && setTeam(builtIn()));
    return () => { alive = false; };
  }, []);
  // On a full-screen page (About) the portraits grow a little with the column; their tall 9:16 shape keeps it modest
  const wide = useWide();
  return (
    <Section id="leadership" className="bg-surface-alt">
      <Wrap>
        <SectionHead index={index} eyebrow={eyebrow} title={title} bold={bold} center={center} />
        {/* Full, uncropped portraits (all close to 9:16), three to a row; a short last row is centred. On phones (one per
            row, full width) they are cut to 4:5 from the top, so a profile is not a whole screen of photo */}
        <ul aria-busy={!team} className={cn('mx-auto my-0 flex list-none flex-wrap justify-center gap-[clamp(20px,3vw,32px)] p-0 max-md:max-w-[360px]', wide ? 'max-w-[1120px]' : 'max-w-[980px]', !team && 'min-h-[560px]')}>
          {team?.map((p, i) => (
            <Reveal
              as="li"
              key={p.id || p.name}
              delay={i * 1.5}
              className="group relative flex w-[calc((100%_-_2_*_clamp(20px,3vw,32px))/3)] flex-col border bg-surface-raised max-md:w-full transition-[opacity,translate,border-color,box-shadow] duration-300 before:absolute before:top-0 before:left-0 before:z-[2] before:h-1 before:w-0 before:bg-brand-cyan before:transition-[width] before:duration-500 before:ease-[cubic-bezier(.2,.7,.2,1)] hover:border-brand-cyan hover:shadow-[0_24px_48px_-28px_rgba(3,2,47,.45)] hover:before:w-full"
            >
              <div className="relative overflow-hidden bg-navy-100">
                <img
                  src={optimize(p.image, 600)}
                  alt={p.name}
                  loading="lazy"
                  decoding="async"
                  width="196"
                  height="348"
                  style={stagger(i, 0.3, 0.15)}
                  className={`aspect-[9/16] w-full scale-110 object-cover object-top max-md:aspect-[4/5] transition-transform duration-[1400ms] ${ease} group-hover:!scale-[1.04] group-data-[in]/reveal:scale-100`}
                />
                {/* The curtain: a navy panel that lifts away to uncover the photo */}
                <span
                  aria-hidden="true"
                  style={stagger(i, 0.3, 0.15)}
                  className={`absolute inset-0 origin-top bg-brand-navy-deep transition-transform duration-[900ms] ${ease} group-data-[in]/reveal:scale-y-0`}
                />
                {/* A soft navy fade at the foot ties the different photo backdrops together */}
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgba(3,2,47,.35),transparent)]" />
              </div>
              <div className="flex flex-1 flex-col px-6 pt-5 pb-6">
                <h3 className={`m-0 font-display text-[1.25rem] leading-tight font-semibold text-heading not-italic ${rise}`} style={stagger(i, 0.75, 0.15)}>{p.name}</h3>
                <span className={`mt-2 block font-mono text-[11px] leading-[1.5] font-medium tracking-[.14em] text-muted uppercase ${rise}`} style={stagger(i, 0.85, 0.15)}>{p.role}</span>
                <span
                  aria-hidden="true"
                  style={stagger(i, 1, 0.15)}
                  className={`my-4 block h-0.5 w-10 origin-left scale-x-0 bg-brand-cyan transition-[scale,width] duration-700 ${ease} group-hover:w-20 group-data-[in]/reveal:scale-x-100`}
                />
                <p className={`m-0 text-[14.5px] leading-[1.6] text-muted ${rise}`} style={stagger(i, 1.05, 0.15)}>{p.bio}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </Wrap>
    </Section>
  );
}

/** Corporate film, partners and the registered office. */
function FilmAndPartners() {
  return (
    <Section id="aartech-more">
      <Wrap className="grid grid-cols-[1.3fr_1fr] items-start gap-[clamp(32px,5vw,64px)] max-md:grid-cols-1">
        <Reveal>
          <Eyebrow>Aartech corporate film</Eyebrow>
          <a
            href={aartech.film.href}
            target="_blank"
            rel="noopener"
            className="group relative block overflow-hidden border bg-brand-navy-deep"
            aria-label="Watch the Aartech corporate film on YouTube (opens in a new tab)"
          >
            <img src={aartech.film.poster} alt="" loading="lazy" decoding="async" width="960" height="540" className={`aspect-video w-full object-cover opacity-85 transition-[opacity,scale] duration-700 ${ease} group-hover:scale-105 group-hover:opacity-100`} />
            <span className="absolute inset-0 grid place-items-center">
              <span className="relative grid size-16 place-items-center">
                {/* Two rings ripple out from the play button, inviting the click */}
                <span aria-hidden="true" className="absolute inset-0 animate-hint-ring rounded-full border-2 border-white" />
                <span aria-hidden="true" className="absolute inset-0 animate-hint-ring rounded-full border-2 border-white [animation-delay:.8s]" />
                <span className="relative grid size-16 place-items-center rounded-full bg-white text-brand-navy shadow-lg transition-transform duration-300 group-hover:scale-110">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="ml-1 size-7"><path d="M7 4.5v15l13-7.5z" /></svg>
                </span>
              </span>
            </span>
          </a>
          <p className="mt-3 mb-0 text-sm text-muted">Living passion through engineering. Opens on YouTube.</p>
        </Reveal>

        <div className="grid gap-10">
          <Reveal delay={1}>
            <Eyebrow>Our partners</Eyebrow>
            <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0">
              {aartech.partners.map((p, i) => (
                <li
                  key={p.id || p.name}
                  style={stagger(i, 0.2, 0.12)}
                  className={cn('group/logo grid place-items-center border bg-white px-5 py-6 hover:border-brand-navy', rise, 'transition-[opacity,translate,border-color] group-data-[in]/reveal:hover:-translate-y-1')}
                >
                  <img src={p.logo} alt={p.name} loading="lazy" decoding="async" className="h-14 w-auto max-w-full object-contain opacity-70 grayscale transition-[opacity,filter] duration-300 group-hover/logo:opacity-100 group-hover/logo:grayscale-0" />
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={2} className="relative border bg-surface-alt p-7 pl-8">
            <DrawnEdge className="bg-brand-cyan" />
            <Eyebrow>Registered office</Eyebrow>
            <address className="text-[15px] leading-[1.6] text-ink not-italic">
              Aartech Solonics Limited<br />{aartech.office}
            </address>
            <p className="mt-3 mb-0 text-[15px] text-muted">
              Toll free <a className={`${linkClass} font-mono`} href={aartech.tollFreeHref}>{aartech.tollFreeDisplay}</a>
              {' · '}
              <a className={linkClass} href={site.aartech} target="_blank" rel="noopener">aartechsolonics.com ↗</a>
            </p>
          </Reveal>
        </div>
      </Wrap>
    </Section>
  );
}

export default function AartechParent() {
  return (
    <>
      <Overview />
      <History />
      <Team />
      <FilmAndPartners />
    </>
  );
}
