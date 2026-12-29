import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import Rail from '../components/ui/Rail.jsx';
import ZoomFrame from '../components/ui/ZoomFrame.jsx';
import { ZOOM_IMG } from '../lib/hoverZoom.js';
import { Wrap } from '../components/ui/Layout.jsx';
import LineIcon from '../components/industries/LineIcon.jsx';
import { bleed, eyebrow, h2 } from '../components/industries/parts.jsx';
import { EVT, EVT_PATH } from '../data/evTrolley.js';
import useSeo, { productLd } from '../lib/seo.js';
import { cn } from '../lib/env.js';

// /products/electric-utility-trolley-v3 (21 Nov 2026): the Electric Utility Trolley V3.0, from its wireframe and the
// team's catalogue (data/evTrolley.js). In order: the path back, the photos beside the name, key figures, text and
// buttons; Key design points; Under the hood (grey band); the technical specifications as two tables; Built for the
// shop floor (grey band); the closing band.

const part = 'mt-[clamp(48px,6vw,80px)]';

/** The photos: the picked one large, the others as thumbnails under it. */
function Gallery() {
  const [at, setAt] = useState(0);
  const p = EVT.photos[at];
  return (
    <div className="min-w-0">
      {/* Click to zoom (a new frame for each photo, so switching photos starts zoomed out) */}
      <ZoomFrame key={p.src} label={`Zoom into the ${p.label.toLowerCase()}`} className="grid aspect-[4/3] place-items-center rounded-md border bg-[#EEF3F8]">
        <img src={p.src} alt={p.alt} width={p.w} height={p.h} fetchPriority="high" decoding="async" className={cn('h-full w-full', ZOOM_IMG, at === 0 ? 'object-cover' : 'object-contain bg-white p-4')} />
      </ZoomFrame>
      <div role="group" aria-label="Photos" className="mt-3 grid grid-cols-4 gap-3 max-sm:grid-cols-3">
        {EVT.photos.map((ph, i) => (
          <button
            key={ph.src}
            type="button"
            onClick={() => setAt(i)}
            aria-pressed={at === i}
            aria-label={`Show the ${ph.label.toLowerCase()}`}
            className={cn('grid aspect-[4/3] cursor-pointer place-items-center overflow-hidden rounded-sm border-2 bg-white p-0 transition-colors duration-200', at === i ? 'border-brand-navy' : 'border-line hover:border-brand-cyan')}
          >
            <img src={ph.thumb || ph.src} alt="" width={ph.w} height={ph.h} loading="lazy" decoding="async" className={cn('h-full w-full', i === 0 ? 'object-cover' : 'object-contain p-1')} />
          </button>
        ))}
      </div>
    </div>
  );
}

/** One of the two specification tables: No. · Parameter · Specification. Phones (29 Dec 2026): the number, then the
 * parameter with its specification under it, at the full width (three columns broke nearly every row unevenly). */
function SpecTable({ rows, from, label }) {
  return (
    <table role="table" className="w-full border-collapse border-l-[3px] border-l-brand-cyan bg-surface-raised text-left">
      <caption className="sr-only">{label}</caption>
      <thead className="max-sm:sr-only">
        <tr className="bg-brand-navy text-white">
          {['No.', 'Parameter', 'Specification'].map((h) => (
            <th key={h} scope="col" className="px-3.5 py-2.5 font-mono text-[11px] font-medium tracking-[.14em] uppercase first:w-[52px]">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map(([k, v], i) => (
          <tr key={k} role="row" className={cn('max-sm:grid max-sm:grid-cols-[30px_minmax(0,1fr)] max-sm:px-3.5 max-sm:py-2.5', i % 2 && 'bg-surface-alt')}>
            <td role="cell" className="px-3.5 py-2.5 font-mono text-[12.5px] max-sm:p-0 max-sm:leading-[1.75] font-semibold text-brand-red">{String(from + i + 1).padStart(2, '0')}</td>
            <th scope="row" role="rowheader" data-phone-full="" className="px-3.5 py-2.5 max-sm:p-0 text-[14.5px] font-semibold text-heading">{k}</th>
            <td role="cell" data-phone-full="" className="px-3.5 py-2.5 text-[14.5px] text-muted max-sm:col-start-2 max-sm:p-0">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ProductEvTrolley() {
  useSeo({
    title: 'Electric Utility Trolley V3.0 (EV Trolley)',
    description: 'FaraDigm® Electric Utility Trolley V3.0: a foldable flat-bed electric trolley with 250 kg load capacity, 48 V / 30 Ah lithium-ion battery, 10–15 km per charge and 16-inch off-road wheels.',
    crumb: EVT.model,
    image: EVT.photos[0].src,
    // The Product itself, from the figures beside its photo (22 Dec 2026)
    schema: {
      pageType: 'ItemPage',
      items: [productLd({ path: EVT_PATH, name: EVT.model, category: 'Electric utility trolley', description: EVT.description, image: EVT.photos[0].src, facts: EVT.figures })],
    },
  });
  const half = Math.ceil(EVT.specs.length / 2);

  return (
    <>
      {/* 01 · The path back, the photos beside the name, figures, text and buttons */}
      <section className="bg-surface pt-[118px] pb-0 max-sm:pt-[100px]">
        <Wrap>
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link to="/products" className="text-muted no-underline hover:text-link">Offerings</Link>
            <span aria-hidden="true" className="mx-2">›</span>
            <Link to="/products?type=evt" className="text-muted no-underline hover:text-link">EV Trolley</Link>
            <span aria-hidden="true" className="mx-2">›</span>
            <span aria-current="page" className="text-link">{EVT.model}</span>
          </nav>

          <div className="mt-6 grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-start gap-[clamp(28px,4vw,56px)] max-lg:grid-cols-1">
            <Gallery />
            <div className="min-w-0">
              <p data-phone-full="" className={eyebrow}>{EVT.tags.join(' · ')}</p>
              <h1 className="mt-2.5 mb-0 font-display text-[clamp(2rem,3.6vw,2.9rem)] leading-[1.06] font-extrabold tracking-[-.02em] text-heading italic">{EVT.model}</h1>
              <p data-phone-full="" className="mt-2 mb-0 text-[15px] text-muted">{EVT.sub}</p>

              <dl className="mt-6 mb-0 grid grid-cols-3 gap-px border bg-line max-sm:grid-cols-2">
                {EVT.figures.map(([k, v]) => (
                  <div key={k} className="bg-surface-raised px-4 py-3.5">
                    <dt className="font-mono text-[10.5px] tracking-[.14em] text-muted uppercase">{k}</dt>
                    <dd data-phone-full="" className="m-0 mt-1 text-[15px] font-semibold text-heading">{v}</dd>
                  </div>
                ))}
              </dl>

              <p data-phone-full="" className="even-lines mt-6 mb-0 text-[15.5px] leading-[1.7] text-muted">{EVT.description}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button to={EVT.quote} arrow>Request a quote</Button>
                {/* Off for now (23 Dec 2026): <Button href={EVT.catalogue} target="_blank" rel="noopener" variant="secondary">Catalogue (PDF) ↓</Button> */}
              </div>
              <p className="mt-5 mb-0 text-sm text-muted">
                {EVT.tags[0]} · <Link to="/products?type=evt" className="text-link underline underline-offset-[3px]">{EVT.tags[1]}</Link>
              </p>
            </div>
          </div>

          {/* 02 · Key design points */}
          <section aria-labelledby="evt-points" className={part}>
            <h2 id="evt-points" className={h2}>Key design points.</h2>
            <ol className="mt-6 mb-0 grid list-none grid-cols-5 gap-3.5 p-0 max-xl:grid-cols-3 max-sm:grid-cols-1">
              {EVT.points.map((t, i) => (
                <li key={t} className="hl-box rounded-md border px-5 py-4">
                  <span className="font-display text-[1.6rem] leading-none font-extrabold text-brand-cyan italic">{String(i + 1).padStart(2, '0')}</span>
                  <p data-phone-full="" className="mt-2.5 mb-0 text-[15px] leading-snug font-semibold text-heading">{t}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* 03 · Under the hood: the four systems, a grey band */}
          <section aria-labelledby="evt-hood" className={cn(part, bleed)}>
            <p className={eyebrow}>{EVT.hood.eyebrow}</p>
            <h2 id="evt-hood" data-phone-full="" className={cn(h2, 'mt-2.5')}>{EVT.hood.title}</h2>
            <ul className="mt-6 mb-0 grid list-none grid-cols-4 gap-4 p-0 max-xl:grid-cols-2 max-sm:grid-cols-1">
              {EVT.hood.parts.map((pt) => (
                <li key={pt.title} className="border-t-[3px] border-t-brand-cyan bg-surface-raised p-[clamp(16px,2vw,22px)] shadow-[0_10px_24px_-20px_rgba(3,2,47,.5)]">
                  <h3 className="m-0 text-[1.0625rem] font-semibold text-heading">{pt.title}</h3>
                  <ul className="even-box mt-2.5 mb-0 grid list-disc gap-1.5 pl-4.5 text-[14.5px] leading-relaxed text-muted marker:text-brand-cyan">
                    {pt.lines.map((l) => <li key={l} data-phone-full="">{l}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </section>

          {/* 04 · Technical specifications: the catalogue's 26 rows as two tables side by side */}
          <section aria-labelledby="evt-specs" className={part}>
            <p className={eyebrow}>Technical specifications</p>
            <h2 id="evt-specs" data-phone-full="" className={cn(h2, 'mt-2.5')}>Product data and configuration.</h2>
            <div className="mt-6 grid grid-cols-2 items-start gap-5 max-lg:grid-cols-1">
              <SpecTable rows={EVT.specs.slice(0, half)} from={0} label="Technical specifications, 1 to 13" />
              <SpecTable rows={EVT.specs.slice(half)} from={half} label="Technical specifications, 14 to 26" />
            </div>
          </section>

          {/* 05 · Built for the shop floor: a grey band, a drawing in a coloured ring for each */}
          <section aria-labelledby="evt-built" className={cn(part, bleed)}>
            <h2 id="evt-built" data-phone-full="" className="m-0 text-center text-[clamp(1.5rem,2.6vw,1.9rem)] leading-tight text-heading uppercase italic">Built for the shop floor</h2>
            <Rail short className="mx-auto mt-3" />
            <ul className="m-0 mt-8 grid list-none grid-cols-4 gap-x-4 gap-y-7 p-0 max-sm:grid-cols-2">
              {EVT.built.map((b) => (
                <li key={b.name} className="grid content-start justify-items-center gap-3 text-center">
                  <span className="grid size-24 place-items-center rounded-full border-2 bg-surface-raised text-brand-navy max-sm:size-[76px]" style={{ borderColor: b.ring }}>
                    <LineIcon name={b.icon} size={34} />
                  </span>
                  <span className="text-[13.5px] leading-snug font-semibold text-heading">{b.name}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 06 · Close: a navy band with the custom quote */}
          <section data-theme="dark" className={cn(part, 'mb-[clamp(48px,6vw,80px)] flex flex-wrap items-center justify-between gap-x-10 gap-y-5 bg-brand-navy-deep px-[clamp(20px,3.5vw,44px)] py-[clamp(26px,3.5vw,38px)] text-white')}>
            {/* The words take the room left of the button, so the button stays on the right (stacked on phones) */}
            <div className="min-w-0 flex-1 basis-[420px]">
              <p className="m-0 font-mono text-[11px] tracking-[.14em] text-[#5CC4F4] uppercase">Built to your requirement</p>
              <h2 data-phone-phrases="0.8" className="mt-2 mb-0 font-display text-[clamp(1.4rem,2.6vw,2rem)] leading-tight font-extrabold italic">Have a unique requirement? Let’s customize it for you.</h2>
              <p data-phone-full="" className="mt-2 mb-0 text-[clamp(1rem,1.3vw,1.0625rem)] text-white/80 max-sm:text-[13.5px]">Tell us about your operations. We’ll recommend the perfect configuration.</p>
            </div>
            <div className="shrink-0 max-sm:w-full">
              <Button to={EVT.custom} variant="accent" arrow className="whitespace-nowrap max-sm:w-full max-sm:px-3">Request a Custom Quote</Button>
              <p className="mt-2.5 mb-0 font-mono text-[11px] tracking-[.08em] text-white/60">No obligation</p>
            </div>
          </section>
        </Wrap>
      </section>
    </>
  );
}


