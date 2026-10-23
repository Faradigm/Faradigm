import { site, trusted } from '../data/content.js';
import showcase from '../assets/film/showcase.webp';
import showcaseSmall from '../assets/film/showcase-sm.webp';
import useSeo from '../lib/seo.js';
import Reveal from './ui/Reveal.jsx';
import Eyebrow from './ui/Eyebrow.jsx';
import Rail from './ui/Rail.jsx';
import SectionHead from './ui/SectionHead.jsx';
import BackLink from './ui/BackLink.jsx';
import { Section, Wrap } from './ui/Layout.jsx';

// The About page's own sections (pages/CompanyPages.jsx, AboutPage). Every line restates a fact published
// elsewhere on the site or in the FaraDigm product booklet: no new figures or dates.

const icon = (d) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5">{d}</svg>
);

// "What we do": the three product areas, plus the defence work that runs through them
const work = [
  { title: 'Energy storage devices', text: 'Ultracapacitors, KranKing engine starters and supercapacitor banks.', icon: icon(<><rect x="3" y="7" width="16" height="10" rx="1" /><path d="M21 10v4M7 10v4M11 10v4" /></>) },
  { title: 'Energy storage applications', text: 'UCESS storage up to 5 MW and silent-watch power units.', icon: icon(<><path d="M4 20V9l8-5 8 5v11" /><path d="M9 20v-6h6v6" /></>) },
  { title: 'Power converters', text: 'DC supplies up to 1000 V, IGBT rectifiers and modules up to 1500 V.', icon: icon(<path d="M13 2 4 14h7l-1 8 9-12h-7z" />) },
  { title: 'Defence power', text: 'MIL grade JS55555, qualified by the Indian Army.', icon: icon(<><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></>) },
];

// Headline figures beside the photo
const figures = [
  { value: '2017', label: 'Founded' },
  { value: '5 MW', label: 'Storage systems, up to' },
  { value: '1500 V', label: 'Power conversion, up to' },
];

/** Dark title band: who FaraDigm is and what it does on the left, the range at work on the right. Sets the page's head. */
export function AboutHero() {
  useSeo({
    title: 'About Us',
    description: 'FaraDigm® is a direct current specialist, made in India: energy storage devices, energy storage applications and power converters. A 100% subsidiary of Aartech Solonics Ltd., founded in 2017.',
  });
  return (
    <section id="about" data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep pt-[128px] pb-[clamp(56px,7vw,96px)] text-white max-sm:pt-[108px]">
      {/* A faint blueprint grid and a cyan glow behind the photo */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_85%_40%,rgba(0,152,222,.22),transparent_70%),linear-gradient(rgba(92,196,244,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.06)_1px,transparent_1px)] bg-[length:auto,32px_32px,32px_32px]" />
      <Wrap className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] items-center gap-[clamp(32px,5vw,72px)] max-md:grid-cols-1">
        <Reveal>
          <BackLink className="mb-5 max-sm:mb-4" />
          <Eyebrow>Direct Current Specialist</Eyebrow>
          <h1 className="text-[clamp(2.6rem,6vw,4.4rem)] leading-[1.02] font-extrabold tracking-[-.025em] text-white italic">
            About <span className="text-[#5CC4F4]">FaraDigm<sup className="text-[.4em] align-[1.1em]">®</sup></span>
          </h1>
          <Rail short />
          <p className="mt-5 mb-0 max-w-[600px] text-[clamp(1.05rem,1.4vw,1.2rem)] leading-[1.65] text-white/80">
            We are a direct current specialist, made in India. We design and build the whole DC power chain: the devices that store energy, the systems that put it to work and the converters that make clean DC.
          </p>
          <p className="mt-3 mb-0 max-w-[600px] text-[15px] leading-[1.6] text-white/60">
            Faradigm® Ultracapacitors Pvt. Ltd. is a 100% subsidiary of{' '}
            <a href={site.aartech} target="_blank" rel="noopener" className="text-white underline underline-offset-[3px] hover:decoration-2">Aartech Solonics Ltd.</a>, founded in 2017.
          </p>

          {/* What we do */}
          <div className="mt-8 border border-white/12 bg-white/[.04] p-5 backdrop-blur-[2px]">
            <h2 className="m-0 mb-4 font-mono text-[11px] font-medium tracking-[.16em] text-[#5CC4F4] uppercase">What we do</h2>
            <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-4 p-0 max-sm:grid-cols-1">
              {work.map((w) => (
                <li key={w.title} className="flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center border border-white/15 text-[#5CC4F4]">{w.icon}</span>
                  <span>
                    <b className="block text-[15px] leading-tight font-semibold text-white">{w.title}</b>
                    <span className="mt-1 block text-[13.5px] leading-[1.5] text-white/65">{w.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* The range at work, with the headline figures under it */}
        <Reveal delay={2} className="min-w-0">
          <figure className="relative m-0 overflow-hidden border border-white/12">
            {/* The same picture the home page opens on (the first scene of its hero film) */}
            <img
              src={showcase}
              srcSet={`${showcaseSmall} 960w, ${showcase} 1536w`}
              sizes="(max-width: 920px) 100vw, 46vw"
              alt="FaraDigm DC power supplies, UCESS storage, KranKing starters and AAPM modules at a defence and grid site"
              width="1536"
              height="829"
              fetchPriority="high"
              className="block aspect-[1536/829] w-full object-cover"
            />
          </figure>
          <dl className="m-0 grid grid-cols-3 border-x border-b border-white/12">
            {figures.map((f) => (
              <div key={f.label} className="flex flex-col border-r border-white/12 px-4 py-4 last:border-r-0 max-sm:px-3">
                <dt className="order-2 mt-1 text-[12.5px] leading-[1.35] text-white/60">{f.label}</dt>
                <dd className="m-0 font-mono text-[clamp(1.2rem,2vw,1.6rem)] leading-none font-medium text-white">{f.value}</dd>
              </div>
            ))}
          </dl>
          <p id="trademark" className="mt-4 mb-0 text-[13px] text-white/50">Faradigm® is a registered trademark of Aartech Solonics Ltd.</p>
        </Reveal>
      </Wrap>
    </section>
  );
}

// The company's story in four steps: only facts stated elsewhere on the site
const steps = [
  { tag: 'Before 2017', title: 'Groundwork', text: 'Almost a decade of energy storage work inside Aartech Solonics.', icon: icon(<><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></>) },
  { tag: '2017', title: 'FaraDigm® founded', text: 'Incorporated to develop energy storage technologies and their applications.', icon: icon(<><path d="M4 21V8l8-5 8 5v13" /><path d="M9 21v-7h6v7" /></>) },
  { tag: 'Proven', title: 'Qualified in the field', text: 'MIL grade JS55555 and Indian Army qualified; Project UPLIFT with IIT Bombay saved over 25% of lift energy.', icon: icon(<><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></>) },
  { tag: 'Today & beyond', title: 'The full DC chain', text: 'Storage devices, storage applications and power converters, built by one team.', icon: icon(<path d="M13 2 4 14h7l-1 8 9-12h-7z" />), live: true },
];

/** Our Journey: four steps on one line (a column on phones); the line draws across as it comes into view. */
export function Journey() {
  return (
    <Section id="journey">
      <Wrap>
        <SectionHead eyebrow="Our Journey" title="From groundwork" bold="to the full DC chain." />
        <Reveal as="ol" className="relative m-0 grid list-none grid-cols-4 gap-6 p-0 max-md:grid-cols-1 max-md:gap-0">
          {/* The connecting line, behind the icons */}
          <span aria-hidden="true" className="absolute top-[26px] right-[12.5%] left-[12.5%] h-0.5 origin-left scale-x-0 bg-[linear-gradient(90deg,#060448,#0098DE)] transition-transform delay-200 duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] group-data-[in]/reveal:scale-x-100 max-md:hidden" />
          {steps.map((s, i) => (
            <li key={s.title} className="relative flex flex-col items-center text-center max-md:flex-row max-md:items-start max-md:gap-4 max-md:pb-8 max-md:text-left max-md:last:pb-0">
              {/* The phone layout's line runs down between the icons */}
              {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-[52px] bottom-0 left-[26px] hidden w-0.5 bg-line max-md:block" />}
              <span
                className="relative z-[1] grid size-[54px] shrink-0 place-items-center rounded-full border-2 border-brand-cyan bg-brand-navy text-[#5CC4F4]"
              >
                {s.icon}
                {s.live && <span aria-hidden="true" className="absolute -inset-1 animate-ping rounded-full border border-brand-cyan opacity-40" />}
              </span>
              <div className="mt-5 max-md:mt-1">
                <span className="font-mono text-[11px] font-medium tracking-[.16em] text-brand-cyan uppercase">{s.tag}</span>
                <h3 className="mt-1.5 mb-2 text-[1.2rem] leading-tight font-semibold text-heading">{s.title}</h3>
                <p className="m-0 mx-auto max-w-[260px] text-[14.5px] leading-[1.6] text-muted max-md:mx-0 max-md:max-w-none">{s.text}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </Wrap>
    </Section>
  );
}

// Vision, mission and shared values, as supplied by Aartech (23 Oct 2026). Wording kept as sent.
const vision = 'Wherever India cannot afford a power failure, Faradigm is inside.';
const mission = 'We measure the need, engineer the DC power system, and stand behind it for life.';
const values = [
  { title: 'DC to the core', text: 'We bring deep specialist knowledge of direct current to everything we build.' },
  { title: 'Precision', text: 'We measure the requirement first, then build.' },
  { title: 'Reliability', text: 'Our products perform in the harshest conditions, and we publish the numbers.' },
  { title: 'Ownership', text: 'One team answers for the whole chain, with no hand-offs.' },
  { title: 'Craftsmanship', text: 'Every solution is made to the requirement, tested and built to perform.' },
  { title: 'Long-term partnership', text: 'Our relationship with a customer starts at delivery.' },
  { title: 'Self-reliance', text: "We build in India for India's critical systems, and say plainly what is made in-house." },
];

/**
 * Vision and mission side by side (the vision on navy, the mission on white), then the seven shared values as
 * numbered cards (the seventh spans two columns, so the grid has no gap). Cards rise in one after another; on hover a cyan edge grows along the top.
 */
export function VisionValues() {
  return (
    <Section id="values" className="bg-surface-alt">
      <Wrap>
        <SectionHead eyebrow="What drives us" title="Vision, mission" bold="and shared values." />

        <div className="grid grid-cols-2 gap-5 max-md:grid-cols-1">
          <Reveal data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy p-[clamp(28px,4vw,44px)] text-white">
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_100%_0%,rgba(0,152,222,.3),transparent_70%),linear-gradient(rgba(92,196,244,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.06)_1px,transparent_1px)] bg-[length:auto,28px_28px,28px_28px]" />
            <span className="font-mono text-xs font-medium tracking-[.18em] text-[#5CC4F4] uppercase">Vision</span>
            <p className="mt-4 mb-0 font-display text-[clamp(1.4rem,2.4vw,1.9rem)] leading-[1.3] font-extrabold text-white italic">{vision}</p>
          </Reveal>
          <Reveal delay={1} className="relative border border-l-4 border-l-brand-cyan bg-surface-raised p-[clamp(28px,4vw,44px)]">
            <span className="font-mono text-xs font-medium tracking-[.18em] text-brand-cyan uppercase">Mission</span>
            <p className="mt-4 mb-0 font-display text-[clamp(1.4rem,2.4vw,1.9rem)] leading-[1.3] font-extrabold text-heading italic">{mission}</p>
          </Reveal>
        </div>

        <h3 className="mt-14 mb-6 font-mono text-xs font-medium tracking-[.18em] text-muted uppercase not-italic">Shared values</h3>
        <ol className="m-0 grid list-none grid-cols-4 gap-4 p-0 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {values.map((v, i) => (
            <Reveal
              as="li"
              key={v.title}
              delay={i % 4}
              className="group relative border bg-surface-raised p-6 last:col-span-2 max-sm:last:col-span-1 transition-[border-color,box-shadow,translate] duration-300 before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:origin-left before:scale-x-0 before:bg-brand-cyan before:transition-transform before:duration-500 hover:-translate-y-1 hover:border-brand-cyan/50 hover:shadow-[0_18px_40px_-24px_rgba(3,2,47,.4)] hover:before:scale-x-100"
            >
              <span aria-hidden="true" className="font-display text-[2.2rem] leading-none font-extrabold text-transparent italic [-webkit-text-stroke:1.5px_var(--color-brand-cyan)]">{String(i + 1).padStart(2, '0')}</span>
              <h4 className="mt-4 mb-2 text-[1.1rem] leading-tight font-semibold text-heading">{v.title}</h4>
              <p className="m-0 text-[14.5px] leading-[1.6] text-muted">{v.text}</p>
            </Reveal>
          ))}
        </ol>
      </Wrap>
    </Section>
  );
}

/** Trusted by: the customers and collaborators as logo tiles. */
export function TrustedGrid() {
  return (
    <Section id="trusted" aria-labelledby="trusted-title">
      <Wrap>
        <Reveal className="mb-10">
          <Eyebrow type>Trusted by</Eyebrow>
          <h2 id="trusted-title" className="text-[clamp(2rem,4vw,3rem)] leading-[1.06] font-extrabold tracking-[-.025em] italic">
            Our customers <b className="font-extrabold">and collaborators.</b>
          </h2>
          <Rail short />
        </Reveal>
        <ul className="m-0 grid list-none grid-cols-5 gap-4 p-0 max-lg:grid-cols-3 max-sm:grid-cols-2">
          {trusted.map((t, i) => (
            <Reveal
              as="li"
              key={t.logo}
              delay={i}
              className="group flex flex-col items-center justify-center gap-4 border bg-surface-raised px-4 py-7 text-center transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-brand-cyan hover:shadow-[0_18px_40px_-24px_rgba(3,2,47,.4)]"
            >
              <img src={`/trusted/${t.logo}.webp`} alt="" width={t.w} height={t.h} loading="lazy" decoding="async" className="h-16 w-auto max-w-full object-contain max-sm:h-12" />
              <span className="text-[14.5px] leading-tight font-semibold text-heading">{t.name}</span>
            </Reveal>
          ))}
        </ul>
      </Wrap>
    </Section>
  );
}
