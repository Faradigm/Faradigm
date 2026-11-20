import CabinetStage from '../industries/CabinetStage.jsx';
import ModuleCabinet from '../industries/ModuleCabinet.jsx';
import Rail from '../ui/Rail.jsx';
import { WideWrap, titleClass } from '../ui/Layout.jsx';
import { INDUSTRY_RANGES } from '../../data/industries.js';
import { CARD_W, photoUrl, useCatalog } from '../../lib/catalog.js';
import { cn } from '../../lib/env.js';

// Offerings · the up-close band under a type's product list (20 Nov 2026, moved here from the Industries page at the
// team's request): BESS shows its two cabinets on the stage (click the one at the back to bring it forward) with
// their key figures; Power Converters show "Pick a module", the four modules racked in a charger cabinet.

const bess = INDUSTRY_RANGES.find((r) => r.id === 'bess');
const pcs = INDUSTRY_RANGES.find((r) => r.id === 'pcs');

function BessShowcase() {
  return (
    <section aria-labelledby="bess-up-close" className="border-t bg-surface-alt py-[clamp(48px,6vw,88px)]">
      <WideWrap>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <p className="m-0 font-mono text-[11.5px] tracking-[.16em] text-[#0077B0] uppercase">BESS · Up close</p>
            <h2 id="bess-up-close" className={cn(titleClass, 'mt-2 text-[clamp(1.9rem,3.6vw,3rem)]')}>Meet the cabinets.</h2>
            <Rail short />
          </div>
          <p className="m-0 max-w-[460px] text-[clamp(1rem,1.25vw,1.0625rem)] leading-[1.65] text-muted">
            Two FaraDigm battery energy storage cabinets for C&amp;I sites, one air cooled and one liquid cooled. Click the cabinet at the back to bring it forward.
          </p>
        </div>

        <CabinetStage items={bess.offerStage} {...bess.stageText} />

        {/* The two cabinets' key figures, side by side under the stage */}
        <ul className="m-0 mt-5 grid list-none grid-cols-2 gap-4 p-0 max-md:grid-cols-1">
          {bess.offerSpecs.map((s) => (
            <li key={s.model} className="border border-l-[3px] border-l-brand-cyan bg-surface-raised px-[clamp(18px,2.2vw,26px)] py-5">
              <p className="m-0 font-mono text-[11px] tracking-[.14em] text-muted uppercase">{s.label}</p>
              <h3 className="mt-1.5 mb-0 font-display text-[clamp(1.15rem,1.7vw,1.4rem)] leading-tight font-extrabold text-heading italic">{s.model}</h3>
              <dl className="m-0 mt-4 grid grid-cols-3 gap-3 border-t pt-4 max-sm:grid-cols-1">
                {s.figures.map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-[10.5px] tracking-[.12em] text-muted uppercase">{k}</dt>
                    <dd className="m-0 mt-1 text-[16px] font-semibold text-heading">{v}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </WideWrap>
    </section>
  );
}

function PcsShowcase() {
  const { productBySlug } = useCatalog();
  // Each module's photo and its own product page come from the catalogue (same model)
  const modules = pcs.products.map((m) => {
    const p = productBySlug(m.model.toLowerCase());
    return { ...m, img: p ? photoUrl(p, CARD_W) : null, to: p ? `/products/${p.slug}` : `/contact?product=${encodeURIComponent(m.model)}` };
  });
  return <ModuleCabinet modules={modules} cta="VIEW DETAILS" />;
}

/** The band for the picked type, or nothing (Ultracapacitors and Flywheel have none). */
export default function RangeShowcase({ tab }) {
  if (tab === 'bess') return <BessShowcase />;
  if (tab === 'pcs') return <PcsShowcase />;
  return null;
}
