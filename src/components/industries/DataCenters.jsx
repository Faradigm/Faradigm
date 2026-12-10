import { cn } from '../../lib/env.js';
import { Even, bleed, eyebrow, h2, h3item, note, part, small } from './parts.jsx';

// Industries · Data Centers, from the new wireframe (21 Nov 2026; data/industries.js → dc). The opening with the
// load-profile chart and the closing band are drawn by the page (pages/IndustriesPage.jsx); in between:
//   · A spike lasts seconds: three costs, a line over each
//   · Modular and scalable (grey band): the path Grid → UPS → PDU → Rack, and the three levels as boxes
//   · Ultracapacitor technology: six points, three across
//   · One team (grey band): its line and the three capabilities as white boxes
// Headings: h2 per part, h3 per item.

/** A small tag such as "UPS LEVEL". */
const tag = 'justify-self-start bg-cyan-100 px-2.5 py-1 font-mono text-[11px] font-medium tracking-[.14em] text-brand-navy uppercase';

export default function DataCenters({ dc }) {
  const { cost, levels, tech, team } = dc;
  return (
    <>
      <section aria-labelledby="dc-cost" className={part}>
        <h2 id="dc-cost" className={h2}>{cost.title}</h2>
        <ul className="mt-6 mb-0 grid list-none grid-cols-3 gap-x-[clamp(20px,3vw,40px)] gap-y-6 p-0 max-lg:grid-cols-1">
          {cost.items.map((it) => (
            <li key={it.title} className="hl-box rounded-md border border-t-[3px] border-t-brand-cyan p-[clamp(16px,1.8vw,22px)]">
              <Even k={it.text}>
                <h3 className={h3item}>{it.title}</h3>
                <p data-fill="lines" className={small}>{it.text}</p>
              </Even>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dc-levels" className={cn(part, bleed)}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <p className={eyebrow}>{levels.eyebrow}</p>
            <h2 id="dc-levels" className={cn(h2, 'mt-2.5')}>{levels.title}</h2>
          </div>
          {/* Where it can sit, from the grid down to the rack */}
          <ol aria-label="From the grid to the rack" className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
            {levels.path.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true" className="text-heading">→</span>}
                <span className="cursor-default border border-brand-navy bg-surface-raised px-3.5 py-2 text-[13.5px] font-semibold text-heading transition-colors duration-200 hover:bg-brand-navy hover:text-white">{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <ul className="mt-7 mb-0 grid list-none grid-cols-3 gap-4 p-0 max-lg:grid-cols-1">
          {levels.items.map((l) => (
            <li key={l.tag} className="hl-box grid content-start gap-3 rounded-md border border-[#BFE3F5] border-t-[3px] border-t-brand-cyan p-[clamp(18px,2vw,24px)]">
              <span className={tag}>{l.tag}</span>
              <div>
                <Even k={l.text}>
                  <h3 className={h3item}>{l.title}</h3>
                  <p data-fill="lines" className={small}>{l.text}</p>
                </Even>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dc-tech" className={part}>
        <p className={eyebrow}>{tech.eyebrow}</p>
        <h2 id="dc-tech" className={cn(h2, 'mt-2.5')}>{tech.title}</h2>
        <ul className="mt-5 mb-0 grid list-none grid-cols-3 gap-4 p-0 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {tech.points.map((pt) => (
            <li key={pt.title} className="hl-box rounded-md border p-[clamp(16px,1.8vw,22px)]">
              <Even k={pt.text}>
                <h3 className={h3item}>{pt.title}</h3>
                <p data-fill="lines" className={small}>{pt.text}</p>
              </Even>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dc-team" className={cn(part, bleed)}>
        <h2 id="dc-team" className={h2}>{team.title}</h2>
        <p className={cn(note, 'mt-2.5 max-w-[760px]')}>{team.text}</p>
        <ul className="mt-6 mb-0 grid list-none grid-cols-3 gap-4 p-0 max-lg:grid-cols-1">
          {team.caps.map((c) => (
            <li key={c.title} className="hl-box rounded-md border border-[#BFE3F5] border-t-[3px] border-t-brand-cyan p-[clamp(18px,2vw,24px)]">
              <Even k={c.text}>
                <h3 className={h3item}>{c.title}</h3>
                <p data-fill="lines" className={small}>{c.text}</p>
              </Even>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
