import { site } from '../data/content.js';
import Reveal from './ui/Reveal.jsx';
import Rail from './ui/Rail.jsx';
import Eyebrow from './ui/Eyebrow.jsx';
import { Section, Wrap, titleClass } from './ui/Layout.jsx';
import usePauseOffscreen from '../hooks/usePauseOffscreen.js';

const points = [
  {
    title: 'Registered trademark',
    text: 'Faradigm® belongs to Aartech Solonics Ltd.',
    icon: <><circle cx="12" cy="12" r="9" /><path d="M9.5 16.5v-9h3.2a2.6 2.6 0 0 1 0 5.2H9.5M12.4 12.7l2.6 3.8" /></>,
  },
  {
    title: 'Open to partnerships',
    text: 'Collaborations & investments welcome',
    icon: <><circle cx="9" cy="12" r="5.5" /><circle cx="15" cy="12" r="5.5" /></>,
  },
];

// The company's story so far. Only facts stated elsewhere on the site, so no invented dates.
const log = [
  { tag: 'Before 2017', title: 'A decade of groundwork', text: 'Almost ten years of work in energy storage within Aartech Solonics.' },
  { tag: '2017', title: 'Faradigm® incorporated', text: 'Set up to develop state-of-the-art energy storage technologies and their applications.' },
  { tag: 'Milestone', title: 'MIL grade JS55555 qualified', text: 'Qualified by the Indian Army; field tested from −30 °C to +50 °C.' },
  { tag: 'Milestone', title: 'Project UPLIFT', text: 'More than 25% energy savings in high-rise elevators.' },
  { tag: 'Today', title: 'Beyond ultracapacitors', text: 'Exploring new energy storage technologies across diverse domains.', live: true },
];

/** Dark "company log": a timeline whose line draws down and whose nodes light up one after another. */
function CompanyLog() {
  return (
    <Reveal data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep text-white max-md:order-2 max-md:max-w-[560px]">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(55%_40%_at_100%_0%,rgba(0,147,221,.3),transparent_70%),radial-gradient(45%_35%_at_0%_100%,rgba(106,75,216,.25),transparent_70%),linear-gradient(rgba(92,193,242,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(92,193,242,.06)_1px,transparent_1px)] bg-[length:auto,auto,24px_24px,24px_24px]" />
      <div className="flex items-center justify-between border-b border-white/10 px-7 py-3.5 font-mono text-[10px] font-medium tracking-[.2em] text-white/60 max-sm:px-5">
        <span className="flex items-center gap-2.5"><i className="size-2 rounded-full bg-[#1FB978]" />FARADIGM® · COMPANY LOG</span>
        <span>EST. 2017</span>
      </div>

      {/* The parent's headline figure */}
      <div className="flex items-end gap-4 border-b border-white/10 px-7 py-6 max-sm:px-5">
        <strong className="font-mono text-[clamp(2.6rem,5vw,3.4rem)] leading-none font-medium text-white">100<span className="text-brand-cyan">%</span></strong>
        <span className="pb-1 font-mono text-[11px] leading-[1.5] tracking-[.12em] text-white/65 uppercase">Subsidiary of<br />Aartech Solonics Ltd.</span>
      </div>

      <ol className="relative m-0 list-none px-7 pt-7 pb-8 max-sm:px-5">
        {/* The timeline line draws itself down once the panel is revealed */}
        <span aria-hidden="true" className="absolute top-9 bottom-12 left-[calc(1.75rem+5px)] w-px origin-top scale-y-0 bg-[linear-gradient(180deg,#0093DD,rgba(0,147,221,.2))] transition-transform delay-300 duration-[1600ms] ease-[cubic-bezier(.16,1,.3,1)] group-data-[in]/reveal:scale-y-100 max-sm:left-[calc(1.25rem+5px)]" />
        {log.map((e, i) => (
          <li key={e.title} className="relative grid grid-cols-[11px_minmax(0,1fr)] gap-5 pb-6 last:pb-0">
            <span
              aria-hidden="true"
              className="relative mt-1.5 size-[11px] border-2 border-brand-cyan bg-brand-navy-deep transition-colors duration-500 group-data-[in]/reveal:bg-brand-cyan"
              style={{ transitionDelay: `${0.5 + i * 0.25}s` }}
            >
              {e.live && <span className="absolute -inset-0.5 animate-ping bg-brand-cyan opacity-60" />}
            </span>
            <div
              className="translate-x-2 opacity-0 transition-[opacity,translate] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-data-[in]/reveal:translate-x-0 group-data-[in]/reveal:opacity-100"
              style={{ transitionDelay: `${0.45 + i * 0.25}s` }}
            >
              <span className="font-mono text-[10px] font-medium tracking-[.18em] text-brand-cyan uppercase">{e.tag}</span>
              <b className="mt-1 block font-display text-[1.05rem] font-semibold text-white">{e.title}</b>
              <span className="mt-0.5 block text-sm leading-[1.55] text-white/65">{e.text}</span>
            </div>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}

export default function About({ headless = false }) {
  const live = usePauseOffscreen(); // looping animations stop while off screen
  return (
    <Section ref={live} id="about" className="isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(41,22,111,.045)_1px,transparent_1px),linear-gradient(90deg,rgba(41,22,111,.045)_1px,transparent_1px)] bg-[length:32px_32px] [mask-image:radial-gradient(ellipse_75%_70%_at_60%_45%,#000_25%,transparent_85%)]" />
      <Wrap className="grid grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)] items-center gap-[clamp(40px,6vw,88px)] max-md:grid-cols-1 *:min-w-0">
        <CompanyLog />

        <div>
          {!headless && <Reveal><Eyebrow>About Us</Eyebrow></Reveal>}
          {!headless && <Reveal as="h2" delay={1} className={titleClass}>
            A decade of energy storage, <b className="font-extrabold">one clear focus.</b>
          </Reveal>}
          {!headless && <Rail short />}
          <Reveal as="p" delay={2} className="mt-6 text-muted">
            <strong className="text-ink">Faradigm® Ultracapacitors Pvt. Ltd.</strong> is a 100% subsidiary of{' '}
            <a className="text-link underline underline-offset-[3px] hover:decoration-2" href={site.aartech} target="_blank" rel="noopener">Aartech Solonics Limited</a>. It was incorporated in 2017, after almost a decade of work in the field, to develop state-of-the-art energy storage technologies and their applications.
          </Reveal>
          <Reveal as="p" delay={2} className="text-muted">
            We started with ultracapacitors. Today we are exploring many exciting energy storage technologies across diverse domains. Faradigm® is a registered trademark of Aartech Solonics Limited, which currently markets all our products exclusively.
          </Reveal>
          <Reveal delay={3} className="mt-[30px] grid grid-cols-2 gap-4 max-sm:grid-cols-1">
            {points.map((p, i) => (
              <div
                key={p.title}
                id={i === 0 ? 'trademark' : undefined}
                className="group relative isolate flex gap-4 overflow-hidden border bg-surface-raised px-5 py-[18px] transition-colors duration-300 before:absolute before:inset-y-0 before:left-0 before:-z-10 before:w-1 before:bg-brand-cyan before:transition-[width] before:duration-500 before:ease-[cubic-bezier(.16,1,.3,1)] hover:border-brand-cyan hover:before:w-full"
              >
                <span className="grid size-10 shrink-0 place-items-center bg-cyan-100 text-brand-cyan transition-colors duration-300 group-hover:bg-white/15 group-hover:text-white">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5">{p.icon}</svg>
                </span>
                <span>
                  <b className="block font-display text-[15.5px] font-semibold text-heading transition-colors duration-300 group-hover:text-white">{p.title}</b>
                  <span className="text-sm text-muted transition-colors duration-300 group-hover:text-white/80">{p.text}</span>
                </span>
              </div>
            ))}
          </Reveal>
        </div>
      </Wrap>
    </Section>
  );
}
