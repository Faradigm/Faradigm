import { Link } from 'react-router-dom';
import { FeaturedSkel } from '../ui/Skeleton.jsx';
import { photoUrl, useCatalog, useCatalogStatus } from '../../lib/catalog.js';
import { cn } from '../../lib/env.js';
import ProductCard from '../ProductCard.jsx';
import Button from '../ui/Button.jsx';
import Reveal from '../ui/Reveal.jsx';
import SectionHead from '../ui/SectionHead.jsx';
import { Section, Wrap } from '../ui/Layout.jsx';
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js';

const COUNT = 4;
const ROWS = [
  { speed: '70s', reverse: false },
  { speed: '90s', reverse: true },
  { speed: '80s', reverse: false },
  { speed: '100s', reverse: true },
  { speed: '75s', reverse: false },
  // extra rows so the wall still fills the much taller single-column section on phones (not rendered on wider screens)
  { speed: '95s', reverse: true, phone: true },
  { speed: '85s', reverse: false, phone: true },
  { speed: '105s', reverse: true, phone: true },
];

/**
 * Behind the section: every product photo on a tilted 3D wall, in rows streaming in opposite
 * directions. Each row is the list twice over, so sliding it by half (the marquee) loops seamlessly.
 */
// The bundled photos have 320px thumbnails (public/products/wall/); anything else (Cloudinary, uploads) is resized by photoUrl
const wallSrc = (p) => (p.image === `/products/${p.slug}.webp` ? `/products/wall/${p.slug}.webp` : photoUrl(p, 320));

function ProductWall({ products }) {
  const rows = ROWS.map((row, r) => ({ ...row, items: products.filter((_, i) => i % ROWS.length === r) }));
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [perspective:1400px]">
      <div className="absolute top-1/2 left-1/2 flex w-[180%] flex-col gap-6 [transform:translate(-50%,-50%)_rotateX(22deg)_rotateZ(-9deg)]">
        {rows.map((row) => (
          <div key={row.speed} className={cn('flex w-max animate-marquee gap-6', row.phone && 'hidden max-sm:flex')} style={{ animationDuration: row.speed, animationDirection: row.reverse ? 'reverse' : 'normal' }}>
            {[...row.items, ...row.items, ...row.items, ...row.items].map((p, i) => (
              <img
                key={`${p.slug}-${i}`}
                src={wallSrc(p)}
                width="320"
                height="180"
                alt=""
                loading="lazy"
                decoding="async"
                className="aspect-[16/9] w-[300px] shrink-0 border border-white/10 object-cover opacity-30 grayscale-[.4] max-sm:w-[200px]"
              />
            ))}
          </div>
        ))}
      </div>
      {/* Keep the foreground readable: a deep vignette, a cyan glow and a fine grid over the wall */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,rgba(26,14,74,.5),rgba(26,14,74,.88)_80%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(40%_35%_at_80%_20%,rgba(0,147,221,.28),transparent_70%),radial-gradient(35%_30%_at_12%_85%,rgba(106,75,216,.25),transparent_70%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(92,193,242,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(92,193,242,.07)_1px,transparent_1px)] bg-[length:48px_48px]" />
      <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--color-brand-cyan),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,var(--color-brand-cyan),transparent)]" />
    </div>
  );
}

/**
 * A taste of the catalogue on the home page: one product from each product family (so the preview
 * shows the range, not four variants of the same module), over a moving wall of the whole range.
 * Uses the live catalogue, so only published products appear, and whatever the admin changes shows here.
 * data-theme="dark" flips the role colours for the head and button; the cards are pinned to the light theme.
 */
export default function FeaturedProducts() {
  const live = usePauseOffscreen(); // looping animations stop while off screen
  const { products, categories, modelsOf } = useCatalog();
  // The first product of each family (EV AC-DC, EV DC-DC, liquid cooling, energy storage...)
  const picks = categories
    .map((c) => c.groups.map((g) => modelsOf(g)[0]).find(Boolean))
    .filter(Boolean)
    .slice(0, COUNT);
  const status = useCatalogStatus();
  if (!picks.length) return status === 'loading' ? <FeaturedSkel /> : null; // skeleton while the catalogue loads

  return (
    <Section ref={live} id="featured-products" data-theme="dark" className="isolate overflow-hidden bg-brand-navy-deep">
      <ProductWall products={products} />
      <Wrap>
        <SectionHead eyebrow="Our products" title="Featured" bold="products.">
          Power modules and energy storage, engineered for the hardest jobs. {products.length} models and counting.
        </SectionHead>
        {/* The cards stay in the light theme: solid white on the dark section, so they never blend into the wall */}
        <div data-theme="light" className="grid grid-cols-4 gap-6 bg-transparent max-lg:grid-cols-2 max-sm:grid-cols-1 *:min-w-0">
          {picks.map((p, i) => <ProductCard key={p.slug} product={p} delay={i} />)}
        </div>
        <Reveal className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <Button to="/products" arrow>View all products</Button>
          <Link to="/contact" className="inline-block py-2 font-mono text-xs font-medium tracking-[.16em] text-link uppercase hover:text-heading">Need a custom module? →</Link>
        </Reveal>
      </Wrap>
    </Section>
  );
}
