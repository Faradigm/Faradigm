import { Link, Navigate, useParams } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import { Wrap } from '../components/ui/Layout.jsx';
import ZoomFrame from '../components/ui/ZoomFrame.jsx';
import { ZOOM_IMG } from '../lib/hoverZoom.js';
import { IconDot } from '../components/industries/LineIcon.jsx';
import { bleed, eyebrow, h2 } from '../components/industries/parts.jsx';
import { UC_BASE, UC_CUSTOM, ucBySlug, ucPhoto } from '../data/ultracaps.js';
import useSeo, { productLd } from '../lib/seo.js';
import { cn } from '../lib/env.js';

// /products/ultracapacitors/<slug> (21 Nov 2026): one ultracapacitor product, as on the team's ultracapacitor product
// pages (data/ultracaps.js). In order: the path back; the photo beside the name, six key figures, text and buttons; the
// feature boxes; four figures in a strip; the full specifications (grouped tables in two columns, grey band); other
// ultracapacitor products; the closing band.

const part = 'mt-[clamp(48px,6vw,80px)]';

/** One group of the specifications: its name on navy, then Parameter · Value rows. Phones (29 Dec 2026): the value under
 * its parameter at the full width; in a column of its own (about 150 px) it ran to nine short uneven lines. The roles keep
 * it a table for screen readers there. */
function SpecGroup({ title, rows }) {
  return (
    <table role="table" className="w-full border-collapse border-l-[3px] border-l-brand-cyan bg-surface-raised text-left">
      <caption className="bg-brand-navy px-4 py-2.5 text-left font-mono text-[11px] font-medium tracking-[.14em] text-white uppercase">{title}</caption>
      <tbody role="rowgroup">
        {rows.map(([k, v], i) => (
          <tr key={k} role="row" className={cn('max-sm:block max-sm:px-4 max-sm:py-2.5', i % 2 && 'bg-surface-alt')}>
            <th scope="row" role="rowheader" data-phone-full="" className="w-[42%] px-4 py-2.5 align-top max-sm:block max-sm:w-full max-sm:p-0 text-[14px] font-semibold text-heading">{k}</th>
            <td role="cell" data-phone-full="" className="px-4 py-2.5 align-top text-[14px] leading-relaxed text-muted max-sm:mt-0.5 max-sm:block max-sm:p-0">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Splits the groups into two columns of about the same number of rows, keeping their order. */
function twoColumns(groups) {
  const total = groups.reduce((n, [, r]) => n + r.length + 1.5, 0);
  let run = 0;
  const left = [];
  const right = [];
  groups.forEach((g) => {
    (run < total / 2 ? left : right).push(g);
    run += g[1].length + 1.5;
  });
  return [left, right];
}

export default function ProductUltracap() {
  const { slug } = useParams();
  const p = ucBySlug(slug);
  useSeo(p ? {
    title: p.model.replace(' Ultra-Capacitor', ''),
    description: `${p.model}: ${p.sub}. ${p.description.split('. ')[0]}.`,
    crumb: p.model,
    image: ucPhoto(p) || undefined,
    // The Product itself, from the figures beside its photo (22 Dec 2026)
    schema: {
      pageType: 'ItemPage',
      items: [productLd({ path: `${UC_BASE}/${p.slug}`, name: p.model, category: `Ultracapacitor ${p.type.toLowerCase()}`, description: p.description, image: ucPhoto(p) || undefined, facts: p.figures })],
    },
  } : { title: 'Ultracapacitors', noindex: true });
  if (!p) return <Navigate to="/products?type=uc" replace />;

  const [left, right] = twoColumns(p.specs);
  const related = p.related.map(ucBySlug).filter(Boolean);
  const kind = p.type.toLowerCase() === 'bank assembly' ? 'Bank assembly' : p.type;

  return (
    <section className="bg-surface pt-[118px] max-sm:pt-[100px]">
      <Wrap>
        <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
          <Link to="/products" className="text-muted no-underline hover:text-link">Offerings</Link>
          <span aria-hidden="true" className="mx-2">›</span>
          <Link to="/products?type=uc" className="text-muted no-underline hover:text-link">Ultracapacitors</Link>
          <span aria-hidden="true" className="mx-2">›</span>
          <span aria-current="page" className="text-link">{p.application}</span>
        </nav>

        {/* 01 · The photo beside the name, figures, text and buttons */}
        <div className="mt-6 grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-start gap-[clamp(28px,4vw,56px)] max-lg:grid-cols-1">
          {/* Click to zoom; the zoomed view loads the 900 px photo whatever the screen */}
          {p.photo ? (
            // The photo fills the box edge to edge less its padding and is fitted whole (object-contain), so tall photos
            // like the LE-64 are never cut off (21 Nov 2026: the box let them grow past its height)
            <ZoomFrame key={p.slug} label={`Zoom into the ${p.model} photo`} className="aspect-[4/3] rounded-md border bg-white">
              <img src={ucPhoto(p)} alt={p.model} width="1200" height="900" fetchPriority="high" decoding="async" className={cn('absolute inset-0 block size-full object-contain p-[clamp(16px,3vw,32px)]', ZOOM_IMG)} />
            </ZoomFrame>
          ) : (
            <div className="grid aspect-[4/3] place-items-center rounded-md border bg-white">
              <span className="font-mono text-[12px] tracking-[.12em] text-muted uppercase">Photo to come</span>
            </div>
          )}
          <div className="min-w-0">
            <p className={eyebrow}>Ultracapacitors · {kind}</p>
            <h1 data-phone-full="" className="mt-2.5 mb-0 font-display text-[clamp(1.9rem,3.4vw,2.7rem)] leading-[1.08] font-extrabold tracking-[-.02em] text-heading italic">{p.model}</h1>
            <p data-phone-full="" className="mt-2 mb-0 text-[15px] text-muted">{p.sub}</p>
            <dl className="mt-6 mb-0 grid grid-cols-3 gap-px border bg-line max-sm:grid-cols-2">
              {p.figures.map(([k, v]) => (
                <div key={k} className="bg-surface-raised px-4 py-3.5">
                  <dt className="font-mono text-[10.5px] tracking-[.14em] text-muted uppercase">{k}</dt>
                  <dd data-phone-full="" className="m-0 mt-1 text-[15px] font-semibold text-heading">{v}</dd>
                </div>
              ))}
            </dl>
            <p data-phone-full="" className="even-lines mt-6 mb-0 text-[15.5px] leading-[1.7] text-muted">{p.description}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button to={`/contact?product=${encodeURIComponent(p.model)}`} arrow>Request a quote</Button>
              {/* Off for now (23 Dec 2026; needs the site import from data/content.js): <Button href={site.catalogUrl} target="_blank" rel="noopener" variant="secondary">Catalogue (PDF) ↗</Button> */}
            </div>
            <Link to="/products?type=uc" className="mt-5 inline-block text-sm text-link underline underline-offset-[3px]">← Back to all ultracapacitors</Link>
          </div>
        </div>

        {/* 02 · Features */}
        <section aria-labelledby="uc-features" className={part}>
          <h2 id="uc-features" data-phone-full="" className={h2}>{p.featuresTitle}</h2>
          <ul className={cn('mt-6 mb-0 grid list-none gap-4 p-0 max-xl:grid-cols-2 max-sm:grid-cols-1', p.features.length === 3 ? 'grid-cols-3' : 'grid-cols-4')}>
            {p.features.map((f) => (
              <li key={f.title} className="hl-box flex flex-col gap-3 rounded-md border border-[#BFE3F5] border-t-[3px] border-t-brand-cyan p-[clamp(18px,2vw,24px)]">
                <IconDot name={f.icon} className="bg-white" />
                <h3 className="m-0 font-display text-[1.05rem] leading-snug font-extrabold text-heading">{f.title}</h3>
                <p data-phone-full="" className="even-box m-0 text-[14.5px] leading-[1.65] text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
          {/* Four figures in a strip */}
          <dl className="mt-8 mb-0 grid grid-cols-4 border-y max-md:grid-cols-2">
            {p.stats.map(([b, s], i) => (
              <div key={s} className={cn('px-[clamp(14px,2vw,24px)] py-4', i > 0 && 'border-l', 'max-md:[&:nth-child(3)]:border-l-0 max-md:[&:nth-child(n+3)]:border-t')}>
                <dt className="font-display text-[clamp(1.3rem,2.2vw,1.75rem)] leading-tight font-extrabold text-heading italic">{b}</dt>
                <dd data-phone-full="" className="m-0 mt-1.5 text-[13.5px] text-muted">{s}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* 03 · Specifications: grouped tables in two columns, on a grey band */}
        <section aria-labelledby="uc-specs" className={cn(part, bleed)}>
          <p className={eyebrow}>Specifications</p>
          <h2 id="uc-specs" className={cn(h2, 'mt-2.5')}>Full technical data.</h2>
          <div className="mt-6 grid grid-cols-2 items-start gap-5 max-lg:grid-cols-1">
            {[left, right].map((col, i) => (
              <div key={i} className="grid gap-5">
                {col.map(([t, rows]) => <SpecGroup key={t} title={t} rows={rows} />)}
              </div>
            ))}
          </div>
        </section>

        {/* 04 · Other ultracapacitor products */}
        <section aria-labelledby="uc-more" className={part}>
          <h2 id="uc-more" data-phone-full="" className={h2}>Other ultracapacitor products.</h2>
          <ul className="mt-6 mb-0 grid list-none grid-cols-3 gap-4 p-0 max-lg:grid-cols-1">
            {related.map((r) => (
              <li key={r.slug}>
                <Link to={`${UC_BASE}/${r.slug}`} className="hl-box group flex h-full items-center gap-4 border p-4 no-underline">
                  <span className="grid size-20 shrink-0 place-items-center overflow-hidden bg-white">
                    {r.photo ? <img src={ucPhoto(r, 160)} alt="" width="80" height="80" loading="lazy" decoding="async" className="h-full w-full object-contain" /> : <span className="px-1 text-center font-mono text-[9.5px] text-muted uppercase">Photo to come</span>}
                  </span>
                  <span className="min-w-0">
                    <b className="block text-[15px] leading-snug text-heading group-hover:text-link">{r.model}</b>
                    <span className="mt-1 block text-[13px] text-muted">{r.voltage} · {r.line}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 05 · Close */}
        <section data-theme="dark" className={cn(part, 'mb-[clamp(48px,6vw,80px)] flex flex-wrap items-center justify-between gap-x-10 gap-y-5 bg-brand-navy-deep px-[clamp(20px,3.5vw,44px)] py-[clamp(26px,3.5vw,38px)] text-white')}>
          <div className="min-w-0 flex-1 basis-[420px]">
            <p className="m-0 font-mono text-[11px] tracking-[.14em] text-[#5CC4F4] uppercase">Built to your requirement</p>
            <h2 data-phone-phrases="0.8" className="mt-2 mb-0 font-display text-[clamp(1.4rem,2.6vw,2rem)] leading-tight font-extrabold italic">Have a unique requirement? Let’s customize it for you.</h2>
            <p data-phone-full="" className="mt-2 mb-0 text-[clamp(1rem,1.3vw,1.0625rem)] text-white/80 max-sm:text-[13.5px]">Tell us your voltage, energy and discharge profile. We’ll recommend the perfect configuration.</p>
          </div>
          <div className="shrink-0 max-sm:w-full">
            <Button to={UC_CUSTOM} variant="accent" arrow className="whitespace-nowrap max-sm:w-full max-sm:px-3">Request a Custom Quote</Button>
            <p className="mt-2.5 mb-0 font-mono text-[11px] tracking-[.08em] text-white/60">No obligation</p>
          </div>
        </section>
      </Wrap>
    </section>
  );
}
