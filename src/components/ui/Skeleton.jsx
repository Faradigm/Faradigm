import { useLocation } from 'react-router-dom';
import { cn } from '../../lib/env.js';
import { ADMIN_BASE } from '../../lib/admin.js';
import { Section, Wrap } from './Layout.jsx';

/*
 * Loading skeletons. Each one copies the real layout (same paddings, grid and proportions) so the page
 * doesn't jump when the content arrives. A soft light sweeps across the grey blocks (.skel in index.css);
 * with reduced motion they stay still. The whole skeleton fades in after a short beat, so a fast load
 * never flashes it. Screen readers get one "Loading" status instead of the empty shapes.
 */

/** One grey block. */
export const Bone = ({ className, style }) => <span aria-hidden="true" className={cn('skel block', className)} style={style} />;

/** Lines of text; the last line is shorter, like a real paragraph. */
export const Lines = ({ count = 3, className, last = 'w-3/5' }) => (
  <span aria-hidden="true" className={cn('grid gap-2.5', className)}>
    {Array.from({ length: count }, (_, i) => <Bone key={i} className={cn('h-3.5', i === count - 1 ? last : 'w-full')} />)}
  </span>
);

/** Wrapper: the loading status and the delayed fade-in. */
export function Skeleton({ label = 'Loading', className, children }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={cn('skel-in', className)}>
      <span className="sr-only">{label}…</span>
      {children}
    </div>
  );
}

// ---- public site ----------------------------------------------------------------------------------

/** The title band every inner page opens with (see PageHero). */
export function HeroSkel({ lede = 2 }) {
  return (
    <section className="relative border-b bg-surface pt-[128px] pb-[clamp(40px,5vw,64px)] max-sm:pt-[108px]">
      <Wrap>
        <div className="max-w-[900px]">
          <Bone className="mb-5 h-3.5 w-32" />
          <Bone className="h-[clamp(2.2rem,5vw,3.6rem)] w-[78%]" />
          <Bone className="mt-3 h-[clamp(2.2rem,5vw,3.6rem)] w-[46%]" />
          <Bone className="mt-6 h-1 w-40" />
          {lede > 0 && <Lines count={lede} className="mt-6 max-w-[720px]" last="w-2/3" />}
        </div>
      </Wrap>
    </section>
  );
}

/** A product card (see ProductCard): 16:9 photo, name, two lines, link. */
export function CardSkel() {
  return (
    <div className="flex h-full flex-col border bg-surface-raised">
      <Bone className="aspect-[16/9] w-full" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3"><Bone className="h-5 w-1/2" /><Bone className="h-3 w-14" /></div>
        <Lines count={2} className="mt-3 mb-5" last="w-4/5" />
        <Bone className="mt-auto h-4 w-24" />
      </div>
    </div>
  );
}

export const CardGridSkel = ({ count = 6, cols = 'grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1' }) => (
  <div className={cn('grid gap-6 *:min-w-0', cols)}>{Array.from({ length: count }, (_, i) => <CardSkel key={i} />)}</div>
);

/** A family on the products page: its heading, then a grid of cards. */
export const FamilySkel = ({ cards = 3 }) => (
  <Section>
    <Wrap>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4"><Bone className="h-9 w-[40%] min-w-48" /><Bone className="h-4 w-32" /></div>
      <Bone className="mb-5 h-5 w-56" />
      <CardGridSkel count={cards} />
    </Wrap>
  </Section>
);

/** /products */
export const ProductsSkel = () => (
  <Skeleton label="Loading products">
    <HeroSkel />
    <Section className="pb-0">
      <Wrap>
        <Bone className="h-24 w-full" />
        <div className="mt-8 flex flex-wrap gap-3">{[28, 36, 32, 40, 30].map((w) => <Bone key={w} className="h-9 rounded-pill" style={{ width: `${w * 4}px` }} />)}</div>
      </Wrap>
    </Section>
    <FamilySkel />
    <FamilySkel />
  </Skeleton>
);

/** /products/category/:slug */
export const CategorySkel = () => (
  <Skeleton label="Loading products">
    <HeroSkel />
    <FamilySkel cards={6} />
  </Skeleton>
);

/** /products/:slug — photo beside the headline figures, then the spec table. */
export const ProductDetailSkel = () => (
  <Skeleton label="Loading product">
    <HeroSkel lede={1} />
    <Section className="pb-0">
      <Wrap className="grid grid-cols-[1.15fr_.85fr] items-start gap-[clamp(28px,4vw,56px)] max-md:grid-cols-1 *:min-w-0">
        <Bone className="aspect-[16/9] w-full" />
        <div>
          <div className="grid grid-cols-2 gap-px border bg-line max-sm:grid-cols-1">
            {[0, 1, 2, 3].map((i) => <div key={i} className="bg-surface-raised p-5"><Bone className="h-3 w-20" /><Bone className="mt-2.5 h-5 w-3/4" /></div>)}
          </div>
          <Lines count={3} className="mt-6" />
          <div className="mt-6 flex flex-wrap gap-4"><Bone className="h-12 w-44" /><Bone className="h-12 w-44" /></div>
        </div>
      </Wrap>
    </Section>
    <Section>
      <Wrap>
        <Bone className="mb-6 h-8 w-64" />
        <div className="border">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="grid grid-cols-[1fr_1.4fr] gap-6 border-b px-5 py-4 last:border-b-0"><Bone className="h-4 w-3/4" /><Bone className="h-4 w-1/2" /></div>
          ))}
        </div>
      </Wrap>
    </Section>
  </Skeleton>
);

/** Text pages (about, support, solutions, a case study…): two columns of copy, then a row of cards. */
export const ArticleSkel = () => (
  <Skeleton>
    <HeroSkel />
    <Section>
      <Wrap className="grid grid-cols-2 gap-[clamp(28px,5vw,72px)] max-md:grid-cols-1 *:min-w-0">
        <div><Bone className="mb-5 h-8 w-3/4" /><Lines count={5} /><Lines count={3} className="mt-6" last="w-1/2" /></div>
        <Bone className="aspect-[4/3] w-full" />
      </Wrap>
    </Section>
    <Section className="bg-surface-alt">
      <Wrap>
        <Bone className="mb-8 h-8 w-72" />
        <div className="grid grid-cols-3 gap-6 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {[0, 1, 2].map((i) => <div key={i} className="border bg-surface p-6"><Bone className="mb-4 size-10" /><Bone className="h-5 w-2/3" /><Lines count={3} className="mt-4" /></div>)}
        </div>
      </Wrap>
    </Section>
  </Skeleton>
);

/** Card pages (news, our work): the title band, then a grid of cards. */
export const CardsPageSkel = () => (
  <Skeleton>
    <HeroSkel />
    <Section><Wrap><CardGridSkel count={6} /></Wrap></Section>
  </Skeleton>
);

/** /contact: the enquiry form beside the dark "direct lines" panel. */
export const ContactSkel = () => (
  <Skeleton>
    <HeroSkel />
    <Section>
      <Wrap className="grid grid-cols-[1.65fr_1fr] gap-7 max-md:grid-cols-1 *:min-w-0">
        <div className="border bg-surface">
          <div className="flex justify-between border-b px-9 py-4 max-sm:px-5"><Bone className="h-3 w-28" /><Bone className="h-3 w-40" /></div>
          <div className="p-9 max-sm:p-5">
            <div className="grid grid-cols-2 gap-5 max-sm:grid-cols-1">{[0, 1].map((i) => <div key={i}><Bone className="mb-2.5 h-3 w-24" /><Bone className="h-14 w-full" /></div>)}</div>
            <Bone className="mt-6 mb-2.5 h-3 w-32" />
            <div className="flex flex-wrap gap-2">{[36, 40, 30, 42].map((w) => <Bone key={w} className="h-10" style={{ width: `${w * 3.6}px` }} />)}</div>
            <Bone className="mt-6 mb-2.5 h-3 w-24" /><Bone className="h-36 w-full" />
            <Bone className="mt-6 h-12 w-44" />
          </div>
        </div>
        <div data-theme="dark" className="bg-brand-navy p-6">
          <div className="mb-8 flex justify-between"><Bone className="h-3 w-24" /><Bone className="h-3 w-28" /></div>
          {[3, 1, 1, 1].map((n, i) => (
            <div key={i} className="mb-8 flex gap-4"><Bone className="size-10 shrink-0" /><div className="flex-1"><Bone className="h-3 w-20" /><Lines count={n} className="mt-3" last={n > 1 ? 'w-3/5' : 'w-4/5'} /></div></div>
          ))}
        </div>
      </Wrap>
    </Section>
  </Skeleton>
);

/** Home page, featured products (dark band): heading and four cards, until the catalogue arrives. */
export const FeaturedSkel = () => (
  <Section data-theme="dark" className="bg-brand-navy-deep">
    <Skeleton label="Loading products">
      <Wrap>
        <div className="mb-12"><Bone className="mb-4 h-3.5 w-28" /><Bone className="h-12 w-[55%]" /><Lines count={1} className="mt-5 max-w-[560px]" last="w-full" /></div>
        <div data-theme="light" className="grid grid-cols-4 gap-6 bg-transparent max-lg:grid-cols-2 max-sm:grid-cols-1 *:min-w-0">
          {[0, 1, 2, 3].map((i) => <CardSkel key={i} />)}
        </div>
      </Wrap>
    </Skeleton>
  </Section>
);

/** Picks the skeleton that matches the page being opened (the lazy page chunks load behind it). */
export function PageSkeleton() {
  const { pathname } = useLocation();
  if (pathname === '/products') return <ProductsSkel />;
  if (pathname.startsWith('/products/category/')) return <CategorySkel />;
  if (/^\/products\/(faradigm|oem)-ultracapacitors/.test(pathname)) return <ArticleSkel />;
  if (pathname.startsWith('/products/')) return <ProductDetailSkel />;
  if (pathname.startsWith('/contact')) return <ContactSkel />;
  if (/^\/(news|work)\/?$/.test(pathname)) return <CardsPageSkel />;
  return <ArticleSkel />;
}

// ---- admin ----------------------------------------------------------------------------------------

/** Dashboard body: title, four tiles, recent list and the side panel. */
export const AdminDashSkel = () => (
  <Skeleton label="Loading dashboard">
    <div className="mb-7"><Bone className="h-8 w-72 max-w-full" /><Bone className="mt-2.5 h-4 w-96 max-w-full" /></div>
    <div className="mb-8 grid grid-cols-4 gap-4 max-md:grid-cols-2">{[0, 1, 2, 3].map((i) => <div key={i} className="border bg-surface p-5"><Bone className="h-3 w-20" /><Bone className="mt-3 h-9 w-14" /></div>)}</div>
    <div className="grid grid-cols-[1.4fr_1fr] gap-6 max-lg:grid-cols-1">
      <div className="border bg-surface">
        <div className="border-b px-5 py-4"><Bone className="h-5 w-36" /></div>
        {[0, 1, 2, 3, 4].map((i) => <AdminRowSkel key={i} />)}
      </div>
      <div className="border bg-surface p-5"><Bone className="h-5 w-40" /><Lines count={3} className="mt-5" /></div>
    </div>
  </Skeleton>
);

/** One product row: thumbnail, name, category. */
export const AdminRowSkel = () => (
  <div className="flex items-center gap-3.5 border-b px-5 py-3 last:border-b-0">
    <Bone className="h-12 w-[72px] shrink-0" />
    <span className="min-w-0 flex-1"><Bone className="h-4 w-2/5" /><Bone className="mt-2 h-3 w-1/4" /></span>
    <Bone className="h-6 w-24 rounded-pill max-sm:hidden" />
    <Bone className="h-10 w-48 max-md:hidden" />
  </div>
);

/** Products list body: rows only (the page title and filters are already on screen). */
export const AdminListSkel = () => (
  <Skeleton label="Loading products" className="border bg-surface">
    {Array.from({ length: 8 }, (_, i) => <AdminRowSkel key={i} />)}
  </Skeleton>
);

/** Product form: sections of fields beside the publish panel. */
export const AdminFormSkel = () => (
  <Skeleton label="Loading product">
    <div className="mb-7"><Bone className="h-8 w-64 max-w-full" /><Bone className="mt-2.5 h-4 w-80 max-w-full" /></div>
    <div className="grid grid-cols-[minmax(0,1fr)_280px] items-start gap-6 max-lg:grid-cols-1">
      <div className="grid gap-6">
        {[3, 2, 4].map((n, s) => (
          <div key={s} className="border bg-surface p-6 max-sm:p-4">
            <Bone className="h-5 w-32" /><Bone className="mt-2 mb-6 h-3.5 w-64 max-w-full" />
            {Array.from({ length: n }, (_, i) => <div key={i} className="mb-5"><Bone className="mb-2 h-3.5 w-28" /><Bone className="h-11 w-full" /></div>)}
          </div>
        ))}
      </div>
      <div className="grid gap-4 max-lg:hidden"><Bone className="h-24 w-full" /><Bone className="h-44 w-full" /></div>
    </div>
  </Skeleton>
);

/** The admin frame while the admin code or the session check loads: sidebar/top bar and a dashboard. */
export function AdminFrameSkel() {
  const { pathname } = useLocation();
  if (pathname.startsWith(`${ADMIN_BASE}/login`)) return <AdminLoginSkel />;
  const body = pathname.endsWith('/products') || pathname.endsWith('/team') ? <AdminListSkel /> : /\/products\/.+/.test(pathname) ? <AdminFormSkel /> : <AdminDashSkel />;
  return (
    <div className="min-h-screen bg-surface-alt lg:pl-[240px]">
      <aside aria-hidden="true" className="fixed inset-y-0 left-0 hidden w-[240px] flex-col gap-8 bg-brand-navy-deep px-4 py-6 lg:flex">
        <span className="block h-[60px] rounded-control bg-white/90" />
        <span className="grid gap-2">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="block h-10 rounded-control bg-white/10" />)}</span>
      </aside>
      <header aria-hidden="true" className="flex items-center justify-between bg-brand-navy-deep px-4 py-3 lg:hidden">
        <span className="block h-9 w-24 rounded-control bg-white/90" /><span className="block size-10 rounded-control bg-white/10" />
      </header>
      <main className="px-8 py-8 max-lg:px-5 max-sm:px-4"><div className="mx-auto max-w-[1180px]">{body}</div></main>
    </div>
  );
}

/** The sign-in card. */
export const AdminLoginSkel = () => (
  <main className="grid min-h-screen place-items-center bg-surface-alt px-4">
    <Skeleton label="Loading sign in" className="w-full max-w-[420px] border bg-surface p-8">
      <Bone className="mb-6 h-12 w-36" /><Bone className="h-7 w-48" /><Bone className="mt-2 mb-6 h-3.5 w-64 max-w-full" />
      {[0, 1, 2, 3].map((i) => <div key={i} className="mb-4"><Bone className="mb-2 h-3.5 w-24" /><Bone className="h-11 w-full" /></div>)}
      <Bone className="mt-6 h-10 w-full" />
    </Skeleton>
  </main>
);
