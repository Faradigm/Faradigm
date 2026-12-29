import { cn } from '../../lib/env.js';
import { usePhone } from '../../hooks/useEvenWords.jsx';
import { Even, ValueBox, bleed, evenFit, eyebrow, h2, h3item, note, part, small } from './parts.jsx';

// Industries · Mobility, from the new wireframe (21 Nov 2026; data/industries.js → mob). The opening with the outdoor
// photo and the closing band are drawn by the page (pages/IndustriesPage.jsx); in between:
//   · the four key figures in a strip
//   · Built for what the grid needs most: the team photo, the four points as boxes two across
//   · Specifications (grey band): the table, the workshop photo beside it
//   · Why OXTO Flywheel: its line on the left, the three points numbered on the right
// (Until 21 Nov 2026 the page ended on a red "Drop your email to know more" box; the band's button replaces it.)
// The photos are 400 px square, so they are shown at most 400 px wide (any larger and they blur).

function Photo({ p, className }) {
  return (
    <img src={p.src} alt={p.alt} width="400" height="400" loading="lazy" decoding="async" className={cn('block aspect-square w-full max-w-[400px] rounded-md object-cover shadow-[0_18px_36px_-22px_rgba(6,4,72,.45)]', className)} />
  );
}

export default function Mobility({ mob }) {
  const { figures, needs, specs, why } = mob;
  // Phones (22 Dec 2026, the user's screenshots): "Why OXTO Flywheel?" note and points even, as Data Centers
  const phone = usePhone();
  return (
    <>
      <dl className="mt-[clamp(32px,4vw,48px)] mb-0 grid grid-cols-4 border-y max-md:grid-cols-2">
        {figures.map(([b, s], i) => (
          <div key={s} className={cn('px-[clamp(14px,2vw,24px)] py-4', i > 0 && 'border-l', 'max-md:[&:nth-child(3)]:border-l-0 max-md:[&:nth-child(n+3)]:border-t')}>
            <dt className="font-display text-[clamp(1.5rem,2.4vw,1.9rem)] leading-none font-extrabold text-heading italic">{b}</dt>
            <dd className="m-0 mt-2 text-[13.5px] text-muted">{s}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="mob-needs" className={cn(part, 'grid grid-cols-[minmax(0,400px)_minmax(0,1fr)] items-stretch gap-[clamp(24px,3vw,48px)] max-lg:grid-cols-1')}>
        <Photo p={needs.photo} className="max-lg:order-last max-lg:justify-self-center lg:aspect-auto lg:h-full" />
        <div>
          <h2 id="mob-needs" className={h2}>{needs.title}</h2>
          <ul data-phone-cards="" className="mt-5 mb-0 grid list-none grid-cols-2 gap-4 p-0 max-sm:grid-cols-1">
            {needs.points.map((pt) => <ValueBox key={pt.title} pt={pt} />)}
          </ul>
        </div>
      </section>

      <section aria-labelledby="mob-specs" className={cn(part, bleed, 'grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-stretch gap-[clamp(24px,3vw,48px)] max-lg:grid-cols-1')}>
        <div>
          <p className={eyebrow}>{specs.eyebrow}</p>
          <h2 id="mob-specs" className={cn(h2, 'mt-2.5')}>{specs.title}</h2>
          <table className="mt-5 w-full border-collapse border-l-[3px] border-l-brand-cyan bg-surface-raised text-left">
            <caption className="sr-only">OXTO Flywheel specifications</caption>
            <thead>
              <tr className="bg-brand-navy text-white">
                <th scope="col" className="px-[clamp(14px,1.8vw,20px)] py-2.5 font-mono text-[11px] font-medium tracking-[.14em] uppercase">Specification</th>
                <th scope="col" className="px-[clamp(14px,1.8vw,20px)] py-2.5 text-right font-mono text-[11px] font-medium tracking-[.14em] uppercase">Value</th>
              </tr>
            </thead>
            <tbody>
              {specs.rows.map(([label, value], i) => (
                <tr key={label} className={cn('transition-colors duration-200 hover:bg-cyan-100', i % 2 && 'bg-surface-alt')}>
                  <th scope="row" className="px-[clamp(14px,1.8vw,20px)] py-2.5 text-[14.5px] font-normal text-muted">{label}</th>
                  <td className="px-[clamp(14px,1.8vw,20px)] py-2.5 text-right font-display text-[clamp(1rem,1.3vw,1.1rem)] font-extrabold whitespace-nowrap text-heading italic max-sm:whitespace-normal">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Photo p={specs.photo} className="justify-self-center lg:aspect-auto lg:h-full" />
      </section>

      {/* 23 Nov 2026: the headline and its line, then the three points in one row under them */}
      <section aria-labelledby="mob-why" className={part}>
        <h2 id="mob-why" className={h2}>{why.title}</h2>
        <p data-phone-box="0.72" data-phone-fit="0.94,1" className={cn(note, 'mt-2.5')}>{why.text}</p>
        <ol className="m-0 mt-6 grid list-none grid-cols-3 gap-x-[clamp(20px,3vw,40px)] gap-y-5 p-0 max-md:grid-cols-1">
          {why.points.map((pt, i) => (
            <li key={pt.title} className="grid grid-cols-[48px_minmax(0,1fr)] items-baseline hl-box rounded-md border border-t-[3px] border-t-brand-cyan p-[clamp(16px,1.8vw,22px)]">
              <span aria-hidden="true" className="font-display text-[clamp(1.3rem,2vw,1.6rem)] leading-none font-extrabold text-brand-cyan italic">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <Even k={pt.text}>
                  <h3 className={h3item}>{pt.title}</h3>
                  <p {...evenFit(phone)} className={small}>{pt.text}</p>
                </Even>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
