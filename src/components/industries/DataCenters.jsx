import Button from '../ui/Button.jsx';
import { cn } from '../../lib/env.js';

// Industries · Data Centers (17 Nov 2026), from the wireframe docs/page-wireframes/industries-data-centers.html with the
// team's content (data/industries.js → dc). Six parts, in the wireframe's section order: 01 opening (headline and line
// with the load-profile chart beside them, then three figures). Headings: h2 per part, h3 per item (the range's
// name above is the page's h1), 03 modular and scalable, 04 the technology, 05 why us,
// 06 the 1 MW example, 08 the close and references. (Sections 02 and 07 were removed by the team.)

const eyebrow = 'm-0 font-mono text-[11.5px] tracking-[.14em] text-brand-cyan uppercase';
const h3 = 'mt-2.5 mb-0 font-display text-[clamp(1.5rem,2.6vw,2.1rem)] leading-tight font-extrabold text-heading italic';
const lead = 'even-lines mt-3 mb-0 max-w-[760px] text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] text-muted';
const h3item = 'm-0 text-[1.0625rem] leading-snug font-semibold text-heading';
const small = 'mt-1 mb-0 text-[15px] leading-relaxed text-muted';
const part = 'mt-[clamp(48px,6vw,72px)]';

export default function DataCenters({ dc }) {
  const { tech, why, roi, cta, refs } = dc;
  return (
    <div>
      {/* 01 · Opening: the headline and its line, the load profile beside them; the three figures underneath */}
      <div className="mt-7 grid grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-center gap-[clamp(24px,3vw,40px)] max-xl:grid-cols-1">
        <div>
          <h2 className="m-0 font-display text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.05] font-extrabold text-heading italic">{dc.headline}</h2>
          <p className={cn(lead, 'mt-4')}>{dc.lead}</p>
        </div>
        <figure className="m-0 max-xl:max-w-[560px]">
          <img src={dc.chart.src} alt={dc.chart.alt} width={dc.chart.w} height={dc.chart.h} loading="lazy" decoding="async" className="block h-auto w-full rounded-md shadow-[0_18px_36px_-22px_rgba(6,4,72,.45)]" />
        </figure>
      </div>
      <dl className="mt-[clamp(28px,3.5vw,40px)] mb-0 grid grid-cols-3 border-t-2 border-brand-navy max-sm:grid-cols-1">
        {dc.stats.map(([b, s]) => (
          <div key={b} className="pt-4 pr-4 max-sm:pt-3.5">
            <dt className="font-display text-[clamp(1.6rem,2.6vw,2rem)] leading-none font-extrabold text-heading italic">{b}</dt>
            <dd className="m-0 mt-2 text-[15px] text-muted">{s}</dd>
          </div>
        ))}
      </dl>

      {/* 03 · Modular and scalable: rack, PDU and UPS levels */}
      <section aria-labelledby="dc-levels" className={part}>
        <h2 id="dc-levels" className="m-0 font-mono text-[12px] leading-normal font-medium tracking-[.14em] text-heading uppercase">{dc.levelsLabel}</h2>
        <ul className="mt-4 mb-0 grid list-none gap-3 p-0">
          {dc.levels.map((l) => (
            <li key={l.tag} className="grid grid-cols-[132px_minmax(0,1fr)] items-baseline gap-4 border border-l-[3px] border-l-brand-cyan bg-surface-raised px-[clamp(16px,2vw,22px)] py-4 max-sm:grid-cols-1 max-sm:gap-2">
              <span className="justify-self-start bg-cyan-100 px-2.5 py-1 font-mono text-[11px] font-medium tracking-[.14em] text-brand-navy uppercase">{l.tag}</span>
              <div>
                <h3 className={h3item}>{l.title}</h3>
                <p className={small}>{l.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 04 · The technology: six points, two across */}
      <section aria-labelledby="dc-tech" className={part}>
        <p className={eyebrow}>{tech.eyebrow}</p>
        <h2 id="dc-tech" className={h3}>{tech.title}</h2>
        <ul className="mt-5 mb-0 grid list-none grid-cols-2 gap-x-[clamp(24px,3vw,40px)] p-0 max-sm:grid-cols-1">
          {tech.points.map((pt) => (
            <li key={pt.title} className="border-t-2 border-cyan-100 py-4">
              <h3 className={h3item}>{pt.title}</h3>
              <p className={small}>{pt.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 05 · Why us: the big figure and its words, the line, three capabilities */}
      <section aria-labelledby="dc-why" className={part}>
        <p className={eyebrow}>{why.eyebrow}</p>
        <h2 id="dc-why" className="mt-2.5 mb-0 flex flex-wrap items-end gap-x-5 gap-y-1">
          <span className="font-display text-[clamp(3rem,6vw,4.5rem)] leading-[.9] font-extrabold text-brand-cyan italic">{why.big}</span>
          <span className="max-w-[420px] font-display text-[clamp(1.25rem,2.2vw,1.6rem)] leading-tight font-extrabold text-heading italic">{why.words}</span>
        </h2>
        <p className={lead}>{why.text}</p>
        <ul className="mt-6 mb-0 grid list-none grid-cols-3 gap-3.5 p-0 max-lg:grid-cols-1">
          {why.caps.map((c) => (
            <li key={c.title} className="border bg-surface-alt px-5 py-4">
              <h3 className={h3item}>{c.title}</h3>
              <p className={small}>{c.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 06 · An example: a 1 MW data center in four rows, then the fine print */}
      <section aria-labelledby="dc-roi" className={part}>
        <p className={eyebrow}>{roi.eyebrow}</p>
        <h2 id="dc-roi" className={h3}>{roi.title}</h2>
        <p className={lead}>{roi.text}</p>
        <dl className="mt-6 mb-0 border bg-surface-raised">
          {roi.rows.map((r, i) => (
            <div key={r.label} className={cn('grid grid-cols-[minmax(0,240px)_minmax(0,1fr)] gap-5 px-[clamp(16px,2vw,22px)] py-4 max-sm:grid-cols-1 max-sm:gap-1', i && 'border-t')}>
              <dt className="text-[15px] text-muted">{r.label}</dt>
              <dd className="m-0">
                <b className={cn('block font-display text-[clamp(1.3rem,2vw,1.55rem)] leading-tight font-extrabold italic', i === roi.rows.length - 1 ? 'text-brand-cyan' : 'text-heading')}>{r.value}</b>
                <span className="mt-1 block text-[15px] text-muted">{r.text}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3.5 mb-0 text-sm leading-relaxed text-muted">{roi.fine}</p>
      </section>

      {/* 08 · Close: a navy band with the button to Contact, then the references and the note */}
      <section aria-labelledby="dc-cta" data-theme="dark" className={cn(part, 'bg-brand-navy-deep px-[clamp(20px,3.5vw,40px)] py-[clamp(26px,3.5vw,38px)] text-white')}>
        <h2 id="dc-cta" className="m-0 font-display text-[clamp(1.6rem,3vw,2.3rem)] leading-tight font-extrabold italic">{cta.title}</h2>
        <p className="mt-3 mb-6 max-w-[680px] text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] text-white/80">{cta.text}</p>
        <Button to="/contact" variant="accent" arrow className="max-sm:w-full">{cta.button}</Button>
      </section>
      <div className="mt-7 pb-[clamp(48px,6vw,80px)]">
        <h2 className="m-0 text-[15px] leading-normal font-semibold text-heading">{refs.title}</h2>
        <ul className="mt-2.5 mb-0 grid list-disc gap-1.5 pl-5 text-sm leading-relaxed text-muted">
          {refs.list.map((r) => (
            <li key={r.label}>
              {r.href ? <a href={r.href} target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-2">{r.label}</a> : r.label}
            </li>
          ))}
        </ul>
        <p className="mt-3.5 mb-0 text-[13px] text-muted">{refs.note}</p>
      </div>
    </div>
  );
}
