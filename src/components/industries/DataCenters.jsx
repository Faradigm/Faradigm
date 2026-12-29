import { cn } from '../../lib/env.js';
import { usePhone } from '../../hooks/useEvenWords.jsx';
import LineIcon from './LineIcon.jsx';
import { Even, bleed, evenFit, eyebrow, h2, h3item, note, part, small } from './parts.jsx';

// Industries · Data Centers, from the new wireframe (21 Nov 2026; data/industries.js → dc). The opening with the
// load-profile chart and the closing band are drawn by the page (pages/IndustriesPage.jsx); in between:
//   · A spike lasts seconds: three costs, a line over each
//   · Modular and scalable (grey band): the path Grid → UPS → PDU → Rack, and the three levels as boxes
//   · Ultracapacitor technology: six points, three across
//   · One team (grey band): its line and the three capabilities as white boxes
// Headings: h2 per part, h3 per item.
// Phones (22 Dec 2026, the user's screenshots, "do for all this also"): even as the C&I page (components/PhoneEven.jsx):
// a two-sentence heading one sentence a line, a one-sentence heading (with its note) edge to edge at a size of its own,
// every box's line edge to edge, the last one too (evenFit).

/** The path's drawings, in its order: Grid, UPS level, PDU level, Rack level. */
const PATH_ICONS = ['pylon', 'ups', 'pdu', 'rack'];

/** A small tag such as "UPS LEVEL". */
const tag = 'justify-self-start bg-cyan-100 px-2.5 py-1 font-mono text-[11px] font-medium tracking-[.14em] text-brand-navy uppercase';

export default function DataCenters({ dc }) {
  const { cost, levels, tech, team } = dc;
  const phone = usePhone();
  return (
    <>
      <section aria-labelledby="dc-cost" className={part}>
        <h2 id="dc-cost" data-phone-phrases="" className={h2}>{cost.title}</h2>
        <ul className="mt-6 mb-0 grid list-none grid-cols-3 gap-x-[clamp(20px,3vw,40px)] gap-y-6 p-0 max-lg:grid-cols-1">
          {cost.items.map((it) => (
            <li key={it.title} className="hl-box rounded-md border border-t-[3px] border-t-brand-cyan p-[clamp(16px,1.8vw,22px)]">
              <Even k={it.text}>
                <h3 className={h3item}>{it.title}</h3>
                <p {...evenFit(phone)} className={small}>{it.text}</p>
              </Even>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dc-levels" className={cn(part, bleed)}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <p className={eyebrow}>{levels.eyebrow}</p>
            <h2 id="dc-levels" data-phone-box="0.75" data-phone-fit="0.88,1.05" className={cn(h2, 'mt-2.5')}>{levels.title}</h2>
          </div>
          {/* Where it can sit, from the grid down to the rack */}
          {/* 29 Dec 2026, on request ("make it look more good and attractive"; it was four plain boxes with arrows, two to
              a row on phones): one line of current from the grid to the rack, the four across at every size. The grid is
              where the power comes from (solid navy); the three levels it can be added at are ringed in cyan */}
          <ol aria-label="From the grid to the rack" className="m-0 grid w-[min(100%,480px)] list-none grid-cols-4 p-0 max-sm:mt-1 max-sm:w-full">
            {levels.path.map((step, i) => (
              <li key={step} className="relative grid justify-items-center gap-2.5 text-center">
                {i > 0 && (
                  // From the circle before to this one, with an arrowhead at its end
                  <span aria-hidden="true" className="absolute top-[25px] right-[calc(50%+30px)] left-[calc(-50%+30px)] h-0.5 bg-brand-cyan after:absolute after:top-1/2 after:right-0 after:size-[7px] after:-translate-y-1/2 after:rotate-45 after:border-t-2 after:border-r-2 after:border-brand-cyan after:content-['']" />
                )}
                <span aria-hidden="true" className={cn('grid size-[52px] place-items-center rounded-full border-2', i ? 'border-brand-cyan bg-surface-raised text-brand-navy' : 'border-brand-navy bg-brand-navy text-white')}>
                  <LineIcon name={PATH_ICONS[i]} size={26} />
                </span>
                <span className="text-[13.5px] leading-tight font-semibold whitespace-nowrap text-heading max-sm:text-[12.5px]">{step}</span>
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
                  <p {...evenFit(phone)} className={small}>{l.text}</p>
                </Even>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dc-tech" className={part}>
        <p className={eyebrow}>{tech.eyebrow}</p>
        <h2 id="dc-tech" data-phone-box="0.75" data-phone-fit="0.88,1.05" className={cn(h2, 'mt-2.5')}>{tech.title}</h2>
        <ul className="mt-5 mb-0 grid list-none grid-cols-3 gap-4 p-0 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {tech.points.map((pt) => (
            <li key={pt.title} className="hl-box rounded-md border p-[clamp(16px,1.8vw,22px)]">
              <Even k={pt.text}>
                <h3 className={h3item}>{pt.title}</h3>
                <p {...evenFit(phone)} className={small}>{pt.text}</p>
              </Even>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dc-team" className={cn(part, bleed)}>
        {/* Each in a width of its own (as the C&I opening): at the heading's width the note's lines spread out */}
        <h2 id="dc-team" data-phone-box="0.75" data-phone-fit="0.88,1.05" className={h2}>{team.title}</h2>
        <p data-phone-box="0.72" data-phone-fit="0.94,1" className={cn(note, 'mt-2.5 max-w-[760px]')}>{team.text}</p>
        <ul className="mt-6 mb-0 grid list-none grid-cols-3 gap-4 p-0 max-lg:grid-cols-1">
          {team.caps.map((c) => (
            <li key={c.title} className="hl-box rounded-md border border-[#BFE3F5] border-t-[3px] border-t-brand-cyan p-[clamp(18px,2vw,24px)]">
              <Even k={c.text}>
                <h3 className={h3item}>{c.title}</h3>
                <p {...evenFit(phone)} className={small}>{c.text}</p>
              </Even>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
