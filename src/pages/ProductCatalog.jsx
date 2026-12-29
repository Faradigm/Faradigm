import { useEffect, useRef, useState } from 'react';
import { useFillEffect } from '../hooks/useEvenWords.jsx';
import { Link, Navigate, useParams } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import Technology from '../components/Technology.jsx';
import ExploreGrid from '../components/home/ExploreGrid.jsx';
import Work from '../components/Work.jsx';
import ProductCard from '../components/ProductCard.jsx';
import RangeCard from '../components/RangeCard.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import Button from '../components/ui/Button.jsx';
import Rail from '../components/ui/Rail.jsx';
import LazyVideo from '../components/ui/LazyVideo.jsx';
import { Section, Wrap } from '../components/ui/Layout.jsx';
import { areas, site } from '../data/content.js';
import { cn } from '../lib/env.js';
import { fillAll, fillCard, fillFlow } from '../lib/evenLines.js';
import { CategorySkel, FamilySkel, ProductDetailSkel } from '../components/ui/Skeleton.jsx';
import { collectionFamily, powerConversionBySlug } from '../data/powerConversion.js';
import { CARD_W, DETAIL_W, curvesUrl, isPlainSpec, isWarm, photoUrl, powerTag, quickFacts, useCatalog, useCatalogStatus } from '../lib/catalog.js';
import { ZOOM_HINT, ZOOM_HINT_MOUSE, ZOOM_HINT_TOUCH, clickZoom } from '../lib/hoverZoom.js';

const grid = 'grid grid-cols-3 gap-6 max-lg:grid-cols-2 max-sm:grid-cols-1 *:min-w-0';

function CatalogueBanner() {
  return (
    <Reveal
      data-theme="dark"
      className="relative flex flex-wrap items-center justify-between gap-6 overflow-hidden bg-surface-panel p-[clamp(28px,4vw,44px)] text-white *:relative"
    >
      <div className="max-w-[640px]">
        <h2 className="text-[clamp(1.4rem,2.6vw,2rem)] text-white italic">Product catalogue</h2>
        <p className="mt-2 mb-0 text-[#BDBDD3]">The full range with specifications, in one PDF.</p>
      </div>
      <Button href={site.catalogUrl} target="_blank" rel="noopener" arrow>Open the catalogue (PDF)</Button>
    </Reveal>
  );
}

/** The range beyond the catalogue: storage devices, storage systems and converters, each with its photo. */
function Range() {
  return (
    <Section id="range" className="pb-0">
      <Wrap>
        <Reveal className="mb-10">
          <h2 className="text-[clamp(1.8rem,3.6vw,2.6rem)] italic">Storage, systems &amp; converters</h2>
          <p className="mt-2 mb-0 text-muted">Built to order. Every card opens an enquiry with the product filled in.</p>
        </Reveal>
        {areas.map((a) => (
          <div key={a.id} className="mb-14 last:mb-0">
            <Reveal>
              <h3 className="text-[clamp(1.3rem,2.4vw,1.7rem)]">{a.title}</h3>
              <p className="mt-1 mb-0 text-muted">{a.text}{a.also && <> Also: {a.also}.</>}</p>
              <Rail className="mb-8 mt-4" />
            </Reveal>
            <div className={grid}>
              {a.items.filter((p) => p.to !== '/products').map((p, i) => <RangeCard key={p.id} item={p} delay={i} />)}
            </div>
          </div>
        ))}
      </Wrap>
    </Section>
  );
}

/** `eager`: this family is at the top of the page, so its first row of photos loads straight away. */
function Groups({ family, eager = false }) {
  const { modelsOf } = useCatalog();
  return family.groups.map((g, gi) => (
    <div key={g.slug} id={g.slug} className="mb-14 last:mb-0">
      <Reveal>
        <h3 className="text-[clamp(1.3rem,2.4vw,1.7rem)]">{g.title}</h3>
        <p className="mt-1 mb-0 text-muted">{g.blurb}</p>
        <Rail className="mb-8 mt-4" />
      </Reveal>
      <div className={grid}>
        {modelsOf(g).map((p, i) => <ProductCard key={p.slug} product={p} delay={i} eager={eager && gi === 0 && i < 3} />)}
      </div>
    </div>
  ));
}

/** /products — the catalogue, family by family, then the Faradigm® ultracapacitors. */
export function ProductsPage() {
  const { categories, products } = useCatalog();
  const status = useCatalogStatus();
  return (
    <>
      <PageHero eyebrow="Products" title="Storage, systems &" bold="power converters.">
        Energy storage devices, the systems built on them and the converters that feed them: from KranKing starters and UCESS to power modules and Faradigm® ultracapacitors.
      </PageHero>
      <Section className="pb-0">
        <Wrap>
          <CatalogueBanner />
          <nav aria-label="Product families" className="mt-8 flex flex-wrap gap-3" data-count={products.length}>
            {categories.map((c) => (
              <Link key={c.slug} to={`/products/category/${c.slug}`} className="rounded-pill border px-4 py-2 font-mono text-xs tracking-[.08em] text-heading uppercase transition-colors hover:border-brand-cyan hover:bg-surface-highlight">
                {c.title}
              </Link>
            ))}
            <a href="#range" className="rounded-pill border px-4 py-2 font-mono text-xs tracking-[.08em] text-heading uppercase transition-colors hover:border-brand-cyan hover:bg-surface-highlight">Storage &amp; systems</a>
            <a href="#ultracapacitors" className="rounded-pill border px-4 py-2 font-mono text-xs tracking-[.08em] text-heading uppercase transition-colors hover:border-brand-cyan hover:bg-surface-highlight">Ultracapacitors</a>
          </nav>
        </Wrap>
      </Section>
      <Range />
      {status === 'loading' && <div role="status" aria-busy="true" className="skel-in"><span className="sr-only">Loading products…</span><FamilySkel /><FamilySkel /></div>}
      {categories.map((c, ci) => (
        <Section key={c.slug} id={c.slug}>
          <Wrap>
            <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-[clamp(1.8rem,3.6vw,2.6rem)] italic">{c.title}</h2>
              <Link to={`/products/category/${c.slug}`} className="font-semibold text-link underline underline-offset-[3px] hover:decoration-2">View this family →</Link>
            </Reveal>
            <Groups family={c} eager={ci === 0} />
          </Wrap>
        </Section>
      ))}
      <div id="ultracapacitors" className="bg-surface-alt">
        <Wrap className="pt-[clamp(48px,6vw,80px)]">
          <Reveal>
            <h2 className="text-[clamp(1.8rem,3.6vw,2.6rem)] italic">Faradigm® Ultracapacitors</h2>
          </Reveal>
        </Wrap>
        <Technology headless />
      </div>
      {/* Everything about our technology: the turnable power module, applications, about and support */}
      <ExploreGrid catalogueLink={false} />
      {/* Portfolio: the products at work (KranKing for the Indian Army, Project UPLIFT) */}
      <Work />
    </>
  );
}

/**
 * /products/category/:slug — one family with all its groups, or one of the Power Conversion collections
 * from the Products menu (data/powerConversion.js), which gathers groups across families.
 */
export function ProductCategory() {
  const { slug } = useParams();
  const { categories, categoryBySlug, modelsOf } = useCatalog();
  const status = useCatalogStatus();
  const collection = powerConversionBySlug(slug);
  const built = collection && collectionFamily(collection, categories);
  const family = categoryBySlug(slug) || (built?.groups.length ? built : null);
  if (!family) return status === 'loading' || status === 'cached' ? <CategorySkel /> : <Navigate to="/products" replace />;
  return (
    <>
      <PageHero
        eyebrow="Products"
        title={family.title}
        seoTitle={`${family.title}: Models & Specifications`}
        crumb={family.title}
        description={`${family.title} from FaraDigm®: ${family.blurb}. Every model with its full specifications and a quote on request.`}
        schema={categorySchema(family, modelsOf)}
      >
        {family.blurb}.
      </PageHero>
      <Section>
        <Wrap>
          {/* The page hero is the family's h1; the group titles below are h3 (as on /products) */}
          <h2 className="sr-only">{family.title} models</h2>
          <Groups family={family} eager />
          <Reveal className="mt-14 flex flex-wrap gap-4">
            <Button href={site.catalogUrl} target="_blank" rel="noopener" arrow>Product catalogue (PDF)</Button>
            <Button to="/products" variant="secondary">All products</Button>
          </Reveal>
        </Wrap>
      </Section>
    </>
  );
}

function SpecTable({ sections }) {
  return (
    <div className="border">
      {sections.map((sec, i) => (
        <div key={sec.section + i}>
          {sec.section && <h3 className="border-b bg-surface-highlight px-5 py-3 font-display text-[1.05rem] font-semibold text-heading not-italic [&:not(:first-child)]:border-t">{sec.section}</h3>}
          {isPlainSpec(sec) ? (
            <dl className="m-0">
              {sec.rows.map(([k, v]) => (
                <div key={k + v} className="grid grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] gap-4 border-b px-5 py-3 last:border-b-0 max-sm:grid-cols-1 max-sm:gap-1">
                  <dt className="text-[15px] text-muted">{k}</dt>
                  <dd data-phone-full="" className="m-0 text-[15px] text-ink [overflow-wrap:anywhere]">{v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[15px]">
                <thead>
                  <tr>{sec.columns.map((c, j) => <th key={j} scope="col" className="border-b bg-surface-alt px-5 py-2.5 font-mono text-xs font-medium tracking-[.08em] text-muted uppercase">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {sec.rows.map((r, j) => (
                    <tr key={j} className="border-b last:border-b-0">
                      {sec.columns.map((_, k) => <td key={k} className={k === 0 ? 'px-5 py-3 text-muted' : 'px-5 py-3 text-ink'}>{r[k]}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}


// ---- structured data (schema.org, through useSeo) -------------------------------------------------
const SITE_URL = import.meta.env.VITE_SITE_URL || '';
const absUrl = (u) => (u && u.startsWith('/') ? `${SITE_URL}${u}` : u);

/**
 * The link-preview image (1200x630 JPG; LinkedIn and some apps don't show WebP): a bundled photo has a ready-made
 * card in public/og/, an uploaded one is padded and converted by Cloudinary.
 */
const shareImage = (p) => {
  const src = p.image || `/products/${p.slug}.webp`;
  const bundled = src.match(/^\/products\/([\w-]+)\.webp$/);
  if (bundled) return `/og/${bundled[1]}.jpg`;
  return src.startsWith('https://res.cloudinary.com/') ? src.replace('/image/upload/', '/image/upload/c_pad,w_1200,h_630,b_rgb:F4F4F9,f_jpg,q_auto/') : src;
};

/**
 * A product's page title (17 Nov 2026): model, rating and type, e.g. "FUPLA0601500F-H0S 60 kW 1500 V EV Charging
 * Module", since buyers search by rating. Shortened step by step to stay within what search results show (about 60
 * characters with " | Faradigm®"); the rating is left out when the model name already says it (SkelMod 102V 88F).
 */
const TITLE_MAX = 63 - ' | Faradigm®'.length;
function productSeoTitle(p, type) {
  const tag = powerTag(p); // "60KW@1500V"
  const rating = tag ? tag.split('@').map((x) => x.replace(/^([\d.]+)\s*([a-z].*)$/i, (m, n, u) => `${n} ${u.replace(/^KW$/i, 'kW')}`)).join(' ') : '';
  const squash = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
  const rated = rating && !squash(p.model).includes(squash(rating)) ? ` ${rating}` : '';
  const shorter = [type, type.replace(/^DC Charging Power Module$/, 'EV Charging Module').replace(/ Power /, ' '), type.replace(/ (Power|Charging) /g, ' ')];
  const options = [...shorter.map((t) => `${p.model}${rated} ${t}`), `${p.model} ${type}`];
  return options.find((t) => t.length <= TITLE_MAX) || p.model;
}

/**
 * A product page: the Product, sold under the FaraDigm® brand, with its headline figures as properties. No
 * manufacturer or country of origin (17 Nov 2026): several ranges are sourced from partners, so neither is the same
 * for every product, and structured data must not claim what the page can't back up.
 */
const productSchema = (p, category, facts) => ({
  items: [
    {
      '@type': 'Product',
      '@id': `${SITE_URL}/products/${p.slug}#product`,
      name: p.model,
      model: p.model,
      sku: p.model,
      category,
      description: (p.description || p.sub || `${p.model} ${category}`).replace(/\s+/g, ' ').trim().slice(0, 5000),
      image: absUrl(photoUrl(p, DETAIL_W)),
      url: `${SITE_URL}/products/${p.slug}`,
      brand: { '@type': 'Brand', name: 'Faradigm®' },
      additionalProperty: facts.map(([name, value]) => ({ '@type': 'PropertyValue', name, value: String(value) })),
    },
  ],
});

/** A family page: the list of its models, in the order shown. */
const categorySchema = (family, modelsOf) => {
  const models = family.groups.flatMap((g) => modelsOf(g));
  return {
    pageType: 'CollectionPage',
    items: [
      {
        '@type': 'ItemList',
        name: family.title,
        numberOfItems: models.length,
        itemListElement: models.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.model, url: `${SITE_URL}/products/${p.slug}` })),
      },
    ],
  };
};

/**
 * The product page's main image: not faded in, fetched first, and its box sized up front. Until the
 * sharp copy arrives, the card copy (already cached from the list the visitor tapped) shows underneath.
 */
// Click (or tap) the photo to zoom in to 2.2× on that spot; while zoomed the mouse pans it; click again, Esc or moving
// off the photo zooms out (17 Nov 2026). The "Click to zoom" hint ("Tap to zoom" on touch screens) fades while zoomed.
const detailZoom = clickZoom(2.2);
const ZoomHint = () => (
  <span className={ZOOM_HINT}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-3.5"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5M11 8.5v5M8.5 11h5" /></svg><span className={ZOOM_HINT_MOUSE}>Click to zoom</span><span className={ZOOM_HINT_TOUCH}>Tap to zoom</span></span>
);

function DetailPhoto({ p }) {
  const src = photoUrl(p, DETAIL_W);
  const [loaded, setLoaded] = useState(() => isWarm(src)); // already downloaded: no placeholder needed
  // BESS cabinets are tall cut-outs: at full column width they ran a whole screen high, so they stand in a framed
  // box of set height, centred on white with a soft shadow under them (5 Nov 2026)
  if (p.offering?.range === 'bess') {
    return (
      <div data-zoom {...detailZoom} className="reg group/zoom flex h-[clamp(320px,40vw,500px)] cursor-zoom-in items-center data-[zooming]:cursor-zoom-out justify-center overflow-hidden border bg-white px-6 py-8">
        <img
          src={src}
          alt={p.sub ? `${p.model} — ${p.sub}` : p.model}
          width="1320"
          height="708"
          fetchPriority="high"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={cn('block h-auto max-h-full w-auto max-w-full object-contain drop-shadow-[0_12px_18px_rgba(3,2,47,.2)] transition-[opacity,transform] duration-[650ms] ease-[cubic-bezier(.22,.61,.36,1)] will-change-transform motion-reduce:transition-none', !loaded && 'opacity-0')}
        />
        <ZoomHint />
      </div>
    );
  }
  return (
    <div data-zoom {...detailZoom} className="reg group/zoom cursor-zoom-in overflow-hidden border bg-surface-alt data-[zooming]:cursor-zoom-out bg-cover bg-top" style={loaded ? undefined : { backgroundImage: `url("${photoUrl(p, CARD_W)}")` }}>
      <img
        src={src}
        alt={p.sub ? `${p.model} — ${p.sub}` : p.model}
        width="1320"
        height="708"
        fetchPriority="high"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={cn('block h-auto w-full transition-[opacity,transform] duration-[650ms] ease-[cubic-bezier(.22,.61,.36,1)] will-change-transform motion-reduce:transition-none', !loaded && 'opacity-0')}
      />
      <ZoomHint />
    </div>
  );
}

/** /products/:slug — one product: photo, headline figures, advantages, features, curves, full spec table. */
export function ProductDetail() {
  const { slug } = useParams();
  const { productBySlug, familyOf, groupOf, modelsOf } = useCatalog();
  const status = useCatalogStatus();
  const p = productBySlug(slug);
  // 18 Dec 2026 ("make the alignment even properly"): every line of the description and the advantage cards ends on
  // the right edge, the last ones too (lib/evenLines.js). The description's column takes the width its words fill
  // (fillCard, weighed around its own width; the photo takes the rest); the cards each take the width their words
  // fill, a few to a line (fillFlow). Phones keep text left-aligned. (The feature points were set the same way the
  // same day, 1 to 4 to a line, and put back in two columns on request: "undo this".)
  const top = useRef(null);
  const adv = useRef(null);
  useFillEffect(() => {
    const stops = [];
    if (top.current) stops.push(fillAll(top.current, { gaps: true, narrow: 1, around: 'own' }, fillCard));
    if (adv.current) stops.push(fillAll(adv.current, {}, fillFlow));
    return () => stops.forEach((stop) => stop());
  }, [slug, Boolean(p)]);
  if (!p) return status === 'loading' || status === 'cached' ? <ProductDetailSkel /> : <Navigate to="/products" replace />;
  const family = familyOf(p);
  const group = groupOf(p);
  const related = modelsOf(group).filter((x) => x.slug !== p.slug).slice(0, 3);
  const facts = quickFacts(p);

  return (
    <>
      <PageHero
        eyebrow={family.title}
        title={p.model}
        seoTitle={productSeoTitle(p, group?.title || family.title)}
        crumb={p.model}
        image={shareImage(p)}
        description={`${p.model}${p.sub ? `: ${p.sub}` : ''}. ${group?.title || family.title} from FaraDigm®, with full specifications${p.curves ? ', characteristic curves' : ''} and a quote on request.`}
        schema={productSchema(p, group?.title || family.title, facts)}
      >
        {p.sub || p.description.slice(0, 160)}
      </PageHero>

      <Section className="pb-0">
        <Wrap className="grid grid-cols-[1.15fr_.85fr] items-start gap-[clamp(28px,4vw,56px)] max-md:grid-cols-1 *:min-w-0">
          <DetailPhoto key={p.slug} p={p} />
          <Reveal delay={1}>
            <dl className="m-0 grid grid-cols-2 gap-px border bg-line max-sm:grid-cols-1">
              {facts.map(([k, v]) => (
                <div key={k} className="bg-surface-raised p-5">
                  <dt className="font-mono text-[11px] tracking-[.14em] text-muted uppercase">{k}</dt>
                  <dd className="m-0 mt-1 font-display text-[1.05rem] font-semibold text-heading [overflow-wrap:anywhere]">{v}</dd>
                </div>
              ))}
            </dl>
            {p.description && p.sub && (
              <div ref={top} data-even="card">
                <p data-fill="tracking" data-phone-full="" className="mt-6 mb-0 text-justify whitespace-pre-line text-muted hyphens-none max-sm:text-left">{p.description}</p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-4">
              <Button to={`/contact?product=${encodeURIComponent(p.model)}`} arrow>Request a quote</Button>
              {/* Only when the admin has added this model's own PDF (23 Dec 2026: the full-catalogue button is off product pages) */}
              {p.catalog && <Button href={p.catalog} target="_blank" rel="noopener" variant="secondary">Datasheet (PDF) ↗</Button>}
            </div>
            <p className="mt-5 mb-0 text-sm text-muted">
              {group.title} · <Link to={`/products/category/${family.slug}`} className="text-link underline underline-offset-[3px]">{family.title}</Link>
            </p>
          </Reveal>
        </Wrap>
      </Section>

      {p.advantages.length > 0 && (
        <Section className="pb-0">
          <Wrap>
            <Reveal><h2 className="mb-8 text-[clamp(1.5rem,2.8vw,2rem)]">Excellent advantages</h2></Reveal>
            {/* Two to a line as laid out (each half less half the gap and a hair, so rounding never pushes the second down); fillFlow
                (above) sets each card's width and how many share a line */}
            <div ref={adv} data-even-flow="3" className="flex flex-wrap gap-6">
              {p.advantages.map((a, i) => (
                <Reveal key={a.title} delay={i % 2} className="min-w-0 basis-[calc(50%-var(--spacing)*3-0.5px)] border border-l-4 border-l-brand-cyan bg-surface-raised p-6 max-md:basis-full">
                  <h3 data-phone-full="" className="text-[1.15rem]">{a.title}</h3>
                  {a.text && (
                    <div data-even>
                      <p data-fill="tracking" data-phone-full="" className="mt-2 mb-0 text-justify text-[15px] text-muted hyphens-none max-sm:text-left">{a.text}</p>
                    </div>
                  )}
                </Reveal>
              ))}
            </div>
          </Wrap>
        </Section>
      )}

      {p.features.length > 0 && (
        <Section className="pb-0">
          <Wrap>
            <Reveal><h2 className="mb-6 text-[clamp(1.5rem,2.8vw,2rem)]">Main features</h2></Reveal>
            <ul className="even-lines grid grid-cols-2 gap-x-10 max-md:grid-cols-1">
              {p.features.map((f) => (
                <li key={f} className="flex gap-3.5 border-b py-3.5 text-[15px] leading-normal text-ink before:mt-2 before:size-[9px] before:shrink-0 before:bg-brand-cyan"><span data-phone-full="" className="min-w-0 flex-1">{f}</span></li>
              ))}
            </ul>
          </Wrap>
        </Section>
      )}

      {p.video && (
        <Section className="pb-0">
          <Wrap>
            <Reveal><h2 className="mb-6 text-[clamp(1.5rem,2.8vw,2rem)]">Product video</h2></Reveal>
            <Reveal className="border bg-surface-raised p-4">
              <LazyVideo src={p.video} title={`${p.model} product video`} />
            </Reveal>
          </Wrap>
        </Section>
      )}

      {p.curves && (
        <Section className="pb-0">
          <Wrap>
            <Reveal><h2 className="mb-6 text-[clamp(1.5rem,2.8vw,2rem)]">Characteristic curves</h2></Reveal>
            <Reveal className="border bg-surface-raised p-4">
              <img src={curvesUrl(p, 1400)} alt={`Characteristic curves for ${p.model}`} width="1023" height="248" loading="lazy" decoding="async" className="block h-auto w-full" />
            </Reveal>
          </Wrap>
        </Section>
      )}

      <Section id="specifications">
        <Wrap>
          <Reveal><h2 className="mb-6 text-[clamp(1.5rem,2.8vw,2rem)]">Technical specifications</h2></Reveal>
          <SpecTable sections={p.specs} />
        </Wrap>
      </Section>

      {related.length > 0 && (
        <Section className="bg-surface-alt">
          <Wrap>
            <Reveal><h2 className="mb-8 text-[clamp(1.5rem,2.8vw,2rem)]">More in {group.title}</h2></Reveal>
            <div className={grid}>{related.map((r, i) => <ProductCard key={r.slug} product={r} delay={i} />)}</div>
          </Wrap>
        </Section>
      )}
    </>
  );
}
