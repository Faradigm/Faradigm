import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { admin as api } from '../../lib/api.js';
import { ADMIN_BASE } from '../../lib/admin.js';
import { buildCatalog, optimize, photoUrl, posterUrl } from '../../lib/catalog.js';
import { cn } from '../../lib/env.js';
import { AdminDashSkel, AdminFormSkel, AdminListSkel } from '../../components/ui/Skeleton.jsx';
import { FILTERS, RANGES } from '../../data/offeringFilters.js';
import { btn, btnDanger, btnGhost, btnPrimary, inputClass, Notice, PageHead, useAdmin } from './AdminShell.jsx';

const StatusPill = ({ status }) => (
  <span className={cn('inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 font-mono text-[11px] tracking-[.08em] whitespace-nowrap uppercase', status === 'published' ? 'bg-[#E3F7EE] text-[#0E6B45]' : 'bg-[#FFF3D6] text-[#7A5200]')}>
    <span className={cn('size-1.5 rounded-full', status === 'published' ? 'bg-[#1FB978]' : 'bg-[#E0A100]')} />
    {status === 'published' ? 'Published' : 'Waiting'}
  </span>
);
const Tag = ({ children }) => <span className="rounded-control border px-1.5 py-0.5 font-mono text-[10px] tracking-[.06em] text-muted uppercase">{children}</span>;
const Thumb = ({ p, className }) =>
  p.image
    ? <img src={photoUrl(p, 160)} alt="" loading="lazy" className={cn('h-12 w-[72px] shrink-0 border bg-white object-contain', className)} />
    : <span className={cn('grid h-12 w-[72px] shrink-0 place-items-center border border-dashed bg-surface-alt text-[10px] text-muted', className)}>no image</span>;

/** "3 min ago", "yesterday", "12 Sep" */
const ago = (d) => {
  if (!d) return '';
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 172800) return 'yesterday';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: s > 3e7 ? 'numeric' : undefined });
};

/** What still stops a product from going live (mirrors the server's publish rules). */
const missingForPublish = (p) => [
  !p.image && 'image',
  !(p.description || p.sub) && 'description',
  !p.specs?.some((s) => s.rows?.some((r) => r.some(Boolean))) && 'specifications',
].filter(Boolean);

function useProducts() {
  const { sessionEnded } = useAdmin();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => api.list().then(setItems).catch((e) => !sessionEnded(e) && setError(e.message)), [sessionEnded]);
  useEffect(() => { load(); }, [load]);
  return { items, error, load };
}

// ---- dashboard ----------------------------------------------------------------------------------

export function AdminDashboard() {
  const { admin } = useAdmin();
  const { items, error } = useProducts();
  useEffect(() => { document.title = 'Dashboard · Admin'; }, []);

  const stats = useMemo(() => {
    if (!items) return null;
    const published = items.filter((p) => p.status === 'published').length;
    return {
      total: items.length, published, waiting: items.length - published,
      families: new Set(items.map((p) => p.familySlug)).size,
      videos: items.filter((p) => p.video).length,
      incomplete: items.filter((p) => missingForPublish(p).length),
      recent: [...items].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 6),
    };
  }, [items]);

  const tile = (label, value, to, accent) => (
    <Link to={to} className="border bg-surface p-5 transition-colors hover:border-line-control">
      <span className="block font-mono text-[11px] tracking-[.14em] text-muted uppercase">{label}</span>
      <span className={cn('mt-2 block font-display text-[2.2rem] leading-none font-extrabold italic', accent || 'text-heading')}>{value}</span>
    </Link>
  );

  return (
    <>
      <PageHead title={`Welcome back${admin?.username ? `, ${admin.username}` : ''}`} sub="Here is how the product catalogue looks right now.">
        <Link to={`${ADMIN_BASE}/products/new`} className={btnPrimary}>+ Add product</Link>
      </PageHead>
      <Notice note={error ? { kind: 'error', text: error } : null} />
      {!stats ? <AdminDashSkel /> : (
        <>
          <div className="mb-8 grid grid-cols-4 gap-4 max-md:grid-cols-2">
            {tile('Products', stats.total, `${ADMIN_BASE}/products`)}
            {tile('Live on site', stats.published, `${ADMIN_BASE}/products?status=published`, 'text-[#0E6B45]')}
            {tile('Waiting', stats.waiting, `${ADMIN_BASE}/products?status=draft`, 'text-[#7A5200]')}
            {tile('With video', stats.videos, `${ADMIN_BASE}/products?has=video`)}
          </div>

          <div className="grid grid-cols-[1.4fr_1fr] gap-6 max-lg:grid-cols-1">
            <section className="border bg-surface">
              <h2 className="flex items-center justify-between border-b px-5 py-3.5 text-[1.05rem]">Recently edited <Link to={`${ADMIN_BASE}/products?sort=updated`} className="text-sm font-medium text-link">See all</Link></h2>
              <ul>
                {stats.recent.map((p) => (
                  <li key={p._id} className="border-b last:border-b-0">
                    <Link to={`${ADMIN_BASE}/products/${p._id}`} className="flex items-center gap-3.5 px-5 py-3 hover:bg-surface-alt">
                      <Thumb p={p} className="h-10 w-[60px]" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-heading">{p.model}</span>
                        <span className="block truncate text-[13px] text-muted">{p.groupTitle}</span>
                      </span>
                      <span className="text-right">
                        <StatusPill status={p.status} />
                        <span className="mt-1 block text-xs text-muted">{ago(p.updatedAt)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
                {stats.recent.length === 0 && <li className="px-5 py-8 text-center text-muted">No products yet.</li>}
              </ul>
            </section>

            <section className="border bg-surface">
              <h2 className="border-b px-5 py-3.5 text-[1.05rem]">Needs attention</h2>
              {stats.incomplete.length === 0 ? (
                <p className="m-0 px-5 py-6 text-[15px] text-muted">Every product has an image, a description and specifications. Nothing to fix.</p>
              ) : (
                <ul>
                  {stats.incomplete.slice(0, 8).map((p) => (
                    <li key={p._id} className="border-b last:border-b-0">
                      <Link to={`${ADMIN_BASE}/products/${p._id}`} className="block px-5 py-3 hover:bg-surface-alt">
                        <span className="block font-semibold text-heading">{p.model}</span>
                        <span className="text-[13px] text-brand-red">Missing: {missingForPublish(p).join(', ')}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid gap-2 border-t bg-surface-alt px-5 py-4 text-sm">
                <span className="font-mono text-[11px] tracking-[.14em] text-muted uppercase">Quick links</span>
                <Link to={`${ADMIN_BASE}/products/new`} className="text-link">Add a product</Link>
                <a href="/products" target="_blank" rel="noopener" className="text-link">See the products page on the site ↗</a>
                <Link to={`${ADMIN_BASE}/account`} className="text-link">Change your sign-in details</Link>
                <span className="text-muted">{stats.families} product {stats.families === 1 ? 'family' : 'families'} in the catalogue</span>
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}

// ---- list -------------------------------------------------------------------------------------

const SORTS = { order: 'Site order', updated: 'Recently edited', name: 'Name A–Z' };
const PAGE_SIZE = 10;

/** Page numbers to show: always the first and last, the current one with a neighbour each side, gaps as '…'. */
const pageList = (page, pages) => {
  const want = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return want.flatMap((n, i) => (i && n - want[i - 1] > 1 ? ['…', n] : [n]));
};

function Pager({ page, pages, onPage }) {
  if (pages < 2) return null;
  const item = 'grid min-h-9 min-w-9 place-items-center rounded-control border px-2 text-sm font-medium';
  return (
    <nav aria-label="Product pages" className="flex flex-wrap items-center gap-1.5">
      <button type="button" disabled={page === 1} onClick={() => onPage(page - 1)} className={cn(btnGhost, 'min-h-9 px-3')}>← Prev</button>
      {pageList(page, pages).map((n, i) => (n === '…'
        ? <span key={`gap-${i}`} className="px-1 text-muted">…</span>
        : <button key={n} type="button" aria-current={n === page ? 'page' : undefined} onClick={() => onPage(n)}
            className={cn(item, n === page ? 'border-action bg-action text-surface' : 'cursor-pointer border-line-control text-heading hover:bg-surface-highlight')}>{n}</button>))}
      <button type="button" disabled={page === pages} onClick={() => onPage(page + 1)} className={cn(btnGhost, 'min-h-9 px-3')}>Next →</button>
    </nav>
  );
}

export function AdminProducts() {
  const { sessionEnded } = useAdmin();
  const { items, error, load } = useProducts();
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const status = params.get('status') || 'all';
  const family = params.get('family') || '';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'order';
  const has = params.get('has') || '';
  const [q, setQ] = useState('');
  const [note, setNote] = useState({ kind: '', text: '' });
  const [confirming, setConfirming] = useState(null);
  const [working, setWorking] = useState(null);
  const clearNote = useCallback(() => setNote({ kind: '', text: '' }), []);

  useEffect(() => { document.title = 'Products · Admin'; }, []);
  // Filters live in the URL, so the dashboard can link straight to "waiting" and the back button works
  const setParam = (k, v) => {
    const next = new URLSearchParams(location.search);
    if (k !== 'page') next.delete('page'); // a new filter starts again from page 1
    if (v && v !== 'all' && !(k === 'sort' && v === 'order') && !(k === 'page' && Number(v) === 1)) next.set(k, v); else next.delete(k);
    navigate({ search: next.toString() }, { replace: true });
  };

  const families = useMemo(() => (items ? buildCatalog(items).categories : []), [items]);
  const counts = useMemo(() => ({
    all: items?.length || 0,
    published: items?.filter((p) => p.status === 'published').length || 0,
    draft: items?.filter((p) => p.status === 'draft').length || 0,
  }), [items]);
  const shown = useMemo(() => {
    if (!items) return [];
    const term = q.trim().toLowerCase();
    const list = items.filter((p) =>
      (status === 'all' || p.status === status) && (!family || p.familySlug === family) && (has !== 'video' || p.video) &&
      (!term || [p.model, p.sub, p.groupTitle, p.familyTitle].some((x) => x?.toLowerCase().includes(term))));
    if (sort === 'name') return [...list].sort((a, b) => a.model.localeCompare(b.model));
    if (sort === 'updated') return [...list].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return list;
  }, [items, q, status, family, sort, has]);
  // Only one page of rows is drawn (and so only its thumbnails load); a page past the end shows the last one
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(params.get('page'), 10) || 1));
  const paged = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const goToPage = (n) => {
    setParam('page', String(n));
    document.getElementById('product-list')?.scrollIntoView({ block: 'start' });
  };
  const search = (v) => {
    setQ(v);
    if (params.get('page')) setParam('page', '');
  };

  const act = async (p, fn, ok) => {
    setNote({ kind: '', text: '' }); setWorking(p._id);
    try { await fn(); setNote({ kind: 'ok', text: ok }); setConfirming(null); await load(); }
    catch (e) { if (!sessionEnded(e)) setNote({ kind: 'error', text: `${p.model}: ${e.message}` }); }
    finally { setWorking(null); }
  };
  const setStatus = (p, s) => act(p, () => api.setStatus(p._id, s), s === 'published' ? `${p.model} is now live on the site.` : `${p.model} is waiting: hidden from the site.`);
  const remove = (p) => act(p, () => api.remove(p._id), `${p.model} was deleted.`);

  const actions = (p) => (
    <div className="flex flex-wrap justify-end gap-2 max-md:justify-start">
      <Link to={`${ADMIN_BASE}/products/${p._id}`} className={btnGhost}>Edit</Link>
      {p.status === 'published' && <a href={`/products/${p.slug}`} target="_blank" rel="noopener" className={btnGhost} aria-label={`View ${p.model} on the site`}>View ↗</a>}
      {p.status === 'published'
        ? <button type="button" disabled={working === p._id} onClick={() => setStatus(p, 'draft')} className={btnGhost}>Unpublish</button>
        : <button type="button" disabled={working === p._id} onClick={() => setStatus(p, 'published')} className={cn(btnGhost, 'border-[#1FB978] text-[#0E6B45]')}>Publish</button>}
      {confirming === p._id ? (
        <>
          <button type="button" disabled={working === p._id} onClick={() => remove(p)} className={cn(btn, 'border-brand-red bg-brand-red text-white')}>Yes, delete</button>
          <button type="button" onClick={() => setConfirming(null)} className={btnGhost}>Keep</button>
        </>
      ) : <button type="button" onClick={() => setConfirming(p._id)} className={btnDanger} aria-label={`Delete ${p.model}`}>Delete</button>}
    </div>
  );
  const tags = (p) => (p.video || p.curves || p.catalog || p.offering?.range ? <span className="flex gap-1.5">{p.offering?.range && <Tag>{p.offering.range === 'bess' ? 'BESS' : 'Power Converters'} offering</Tag>}{p.video && <Tag>Video</Tag>}{p.curves && <Tag>Curves</Tag>}{p.catalog && <Tag>PDF</Tag>}</span> : null);

  return (
    <>
      <PageHead title="Products" sub={items ? `${counts.all} in the catalogue · ${counts.published} live · ${counts.draft} waiting` : ' '}>
        <Link to={`${ADMIN_BASE}/products/new`} className={btnPrimary}>+ Add product</Link>
      </PageHead>
      <Notice note={note.text ? note : error ? { kind: 'error', text: error } : null} onClear={clearNote} />

      <div id="product-list" className="mb-4 flex scroll-mt-20 flex-wrap items-center gap-3 border bg-surface p-3">
        <div role="group" aria-label="Filter by status" className="flex rounded-control bg-surface-alt p-1">
          {[['all', 'All'], ['published', 'Live'], ['draft', 'Waiting']].map(([k, label]) => (
            <button key={k} type="button" aria-pressed={status === k} onClick={() => setParam('status', k)}
              className={cn('cursor-pointer rounded-control px-3 py-1.5 text-sm font-medium text-muted', status === k && 'bg-surface text-heading keep-shadow shadow-[0_0_0_1px_var(--border)]')}>
              {label} <span className="font-mono text-xs">{counts[k]}</span>
            </button>
          ))}
        </div>
        <input type="search" value={q} onChange={(e) => search(e.target.value)} placeholder="Search name, description or category…" aria-label="Search products" className={cn(inputClass, 'min-w-[200px] flex-1 py-2')} />
        <select value={family} onChange={(e) => setParam('family', e.target.value)} aria-label="Filter by family" className={cn(inputClass, 'w-auto py-2 max-sm:w-full')}>
          <option value="">All families</option>
          {families.map((f) => <option key={f.slug} value={f.slug}>{f.title}</option>)}
        </select>
        <select value={sort} onChange={(e) => setParam('sort', e.target.value)} aria-label="Sort" className={cn(inputClass, 'w-auto py-2 max-sm:w-full')}>
          {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {has === 'video' && <button type="button" onClick={() => setParam('has', '')} className={cn(btnGhost, 'min-h-9')}>With video ✕</button>}
      </div>

      {!items ? <AdminListSkel /> : shown.length === 0 ? (
        <div className="border bg-surface px-6 py-12 text-center text-muted">
          {items.length === 0 ? <>No products yet. <Link to={`${ADMIN_BASE}/products/new`} className="text-link">Add the first one</Link>.</> : 'No products match these filters.'}
        </div>
      ) : (
        <>
          {/* Desktop / tablet: table */}
          <div className="border bg-surface max-md:hidden">
            <table className="w-full border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b bg-surface-alt font-mono text-[11px] tracking-[.1em] text-muted uppercase">
                  <th className="px-4 py-3 font-medium">Product</th><th className="px-4 py-3 font-medium max-lg:hidden">Category</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((p) => (
                  <tr key={p._id} className="border-b last:border-b-0 hover:bg-surface-alt/60">
                    <td className="px-4 py-3">
                      <Link to={`${ADMIN_BASE}/products/${p._id}`} className="group flex items-center gap-3.5">
                        <Thumb p={p} />
                        <span className="min-w-0">
                          <span className="block font-semibold text-heading group-hover:text-link">{p.model}</span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">Edited {ago(p.updatedAt)} {tags(p)}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted max-lg:hidden"><span className="block text-ink">{p.groupTitle}</span>{p.familyTitle}</td>
                    <td className="px-4 py-3"><StatusPill status={p.status} /></td>
                    <td className="px-4 py-3">{actions(p)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Phones: cards */}
          <ul className="grid gap-3 md:hidden">
            {paged.map((p) => (
              <li key={p._id} className="border bg-surface p-4">
                <Link to={`${ADMIN_BASE}/products/${p._id}`} className="mb-3 flex items-start gap-3">
                  <Thumb p={p} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold break-words text-heading">{p.model}</span>
                    <span className="block text-[13px] text-muted">{p.groupTitle}</span>
                  </span>
                </Link>
                <p className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted"><StatusPill status={p.status} /> Edited {ago(p.updatedAt)} {tags(p)}</p>
                {actions(p)}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-sm text-muted">
              Showing {(page - 1) * PAGE_SIZE + 1}–{(page - 1) * PAGE_SIZE + paged.length} of {shown.length}
              {shown.length !== items.length && ` (${items.length} in total)`}
            </p>
            <Pager page={page} pages={pages} onPage={goToPage} />
          </div>
        </>
      )}
    </>
  );
}

// ---- form pieces ---------------------------------------------------------------------------------

let uid = 0;
const withKey = (o) => ({ ...o, _k: ++uid });
const blankSpec = () => withKey({ section: '', columns: ['Parameter', 'Value'], rows: [['', '']] });
const blankOffering = () => ({ range: '', badge: '', rating: '', line: '', efficiency: '', power: 0, tags: {} });
const blank = () => ({ model: '', sub: '', description: '', image: '', curves: '', video: '', catalog: '', familyTitle: '', groupTitle: '', groupBlurb: '', advantages: [], features: [], specs: [blankSpec()], offering: blankOffering(), status: 'draft' });

export const Label = ({ children, hint, error }) => (
  <span className="mb-1.5 block text-sm font-semibold text-ink">{children}{hint && <span className="ml-2 font-normal text-muted">{hint}</span>}{error && <span role="alert" className="mt-1 block font-normal text-brand-red">{error}</span>}</span>
);
const Card = ({ id, title, sub, children }) => (
  <section id={id} className="mb-6 scroll-mt-24 border bg-surface p-6 max-sm:p-4">
    <h2 className="text-[1.15rem]">{title}</h2>
    {sub && <p className="mt-1 mb-0 text-sm text-muted">{sub}</p>}
    <div className="mt-5">{children}</div>
  </section>
);
const SECTIONS = [['basics', 'Basics'], ['category', 'Category'], ['offering', 'Offering card'], ['specs', 'Specifications'], ['extras', 'Advantages & features'], ['video', 'Video'], ['catalog', 'Catalogue PDF'], ['visibility', 'Visibility']];
// What gets saved, without the editor-only keys, so "unsaved changes" compares like with like
const snapshot = (f, fam, grp) => JSON.stringify([f, fam, grp], (k, v) => (k === '_k' ? undefined : v));

export function ImageField({ label, value, onChange, error, onError, kind, hint = 'JPG, PNG or WebP, up to 5 MB' }) {
  const [busy, setBusy] = useState(false);
  const { sessionEnded } = useAdmin();
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try { onChange(await api.upload(file, kind)); onError(''); } catch (err) { if (!sessionEnded(err)) onError(err.message); } finally { setBusy(false); }
  };
  return (
    <div>
      <Label error={error}>{label}</Label>
      <div className="flex flex-wrap items-center gap-4">
        {value ? <img src={optimize(value, 400)} alt="" className="h-28 w-44 border bg-surface-alt object-contain" /> : <div className="grid h-28 w-44 place-items-center border border-dashed text-sm text-muted">No image</div>}
        <div className="flex flex-col gap-2">
          <label className={cn(btnGhost, 'cursor-pointer')}>
            {busy ? 'Uploading…' : value ? 'Replace image' : 'Choose image'}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} disabled={busy} className="sr-only" aria-label={label} />
          </label>
          {value && <button type="button" onClick={() => onChange('')} className={btnDanger}>Remove</button>}
          <span className="text-xs text-muted">{hint}</span>
        </div>
      </div>
    </div>
  );
}

function VideoField({ value, onChange, error, onError }) {
  const [progress, setProgress] = useState(null); // null = idle, 0-100 while uploading
  const { sessionEnded } = useAdmin();
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProgress(0);
    try { onChange(await api.uploadVideo(file, setProgress)); onError(''); } catch (err) { if (!sessionEnded(err)) onError(err.message); } finally { setProgress(null); }
  };
  const busy = progress !== null;
  return (
    <div>
      <Label error={error} hint="optional, shown on the product page">Product video</Label>
      <div className="flex flex-wrap items-center gap-4">
        {/* The original upload plays here: the compressed copy for the site may still be processing */}
        {value ? <video src={value} poster={posterUrl(value)} controls preload="none" playsInline className="h-28 w-44 border bg-black object-contain" /> : <div className="grid h-28 w-44 place-items-center border border-dashed text-sm text-muted">{busy ? `${progress}%` : 'No video'}</div>}
        <div className="flex flex-col gap-2">
          <label className={cn(btnGhost, 'cursor-pointer', busy && 'pointer-events-none opacity-70')}>
            {busy ? `Uploading… ${progress}%` : value ? 'Replace video' : 'Choose video'}
            <input type="file" accept="video/mp4,video/quicktime,video/webm,video/x-m4v" onChange={pick} disabled={busy} className="sr-only" aria-label="Product video" />
          </label>
          {value && !busy && <button type="button" onClick={() => onChange('')} className={btnDanger}>Remove</button>}
          <span className="max-w-xs text-xs text-muted">MP4, MOV or WebM, up to 100 MB. It is compressed automatically for the site with no visible loss in quality; long videos can take a few minutes to finish processing after upload.</span>
        </div>
      </div>
    </div>
  );
}

/** The product's catalogue PDF: upload one (replacing the old file), paste a link instead, or remove it. */
function PdfField({ value, onChange, error, onError }) {
  const [busy, setBusy] = useState(false);
  const { sessionEnded } = useAdmin();
  const uploaded = /^\/uploads\/|^https:\/\/res\.cloudinary\.com\//.test(value);
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf') { onError('Choose a PDF file.'); return; }
    if (file.size > 10 * 1024 * 1024) { onError('The PDF is over 10 MB. Please compress it and try again.'); return; }
    setBusy(true);
    try { onChange(await api.uploadPdf(file)); onError(''); } catch (err) { if (!sessionEnded(err)) onError(err.message); } finally { setBusy(false); }
  };
  return (
    <div className="grid gap-4">
      <div>
        <Label error={error} hint="optional, opens from the product page">Catalogue PDF</Label>
        <div className="flex flex-wrap items-center gap-4">
          <div className={cn('grid h-28 w-44 place-items-center border text-center text-sm', value ? 'bg-surface-alt' : 'border-dashed text-muted')}>
            {busy ? 'Uploading…' : value ? <span><b className="block font-mono text-lg text-heading">PDF</b><a href={value} target="_blank" rel="noopener" className="text-link underline underline-offset-[3px]">Open ↗</a></span> : 'No PDF'}
          </div>
          <div className="flex flex-col gap-2">
            <label className={cn(btnGhost, 'cursor-pointer', busy && 'pointer-events-none opacity-70')}>
              {busy ? 'Uploading…' : value ? 'Replace PDF' : 'Choose PDF'}
              <input type="file" accept="application/pdf" onChange={pick} disabled={busy} className="sr-only" aria-label="Catalogue PDF" />
            </label>
            {value && !busy && <button type="button" onClick={() => onChange('')} className={btnDanger}>Remove</button>}
            <span className="max-w-xs text-xs text-muted">PDF up to 10 MB. Replacing or removing it deletes the old file once you save.</span>
          </div>
        </div>
      </div>
      <label className="block">
        <Label hint="instead of uploading, e.g. a Google Drive share link">Or link to a PDF</Label>
        <input
          type="url"
          value={uploaded ? '' : value}
          onChange={(e) => { onChange(e.target.value); onError(''); }}
          placeholder={uploaded ? 'Using the uploaded PDF' : 'https://…'}
          disabled={busy}
          className={inputClass}
        />
      </label>
    </div>
  );
}

function ListEditor({ label, items, onChange, render, blankItem, addLabel }) {
  return (
    <div>
      <Label>{label}</Label>
      {items.map((it, i) => (
        <div key={it._k ?? i} className="mb-3 flex items-start gap-2">
          <div className="min-w-0 flex-1">{render(it, (patch) => onChange(items.map((x, j) => (j === i ? (typeof x === 'string' ? patch : { ...x, ...patch }) : x))))}</div>
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label={`Remove ${label} ${i + 1}`} className={cn(btnDanger, 'px-3')}>✕</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, blankItem()])} className={btnGhost}>+ {addLabel}</button>
    </div>
  );
}

/** Spec tables: any number of sections, each with editable column headings, and rows you can add or remove. */
function SpecsEditor({ specs, onChange, error }) {
  const setSpec = (i, patch) => onChange(specs.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const cell = 'w-full min-w-[120px] rounded-control border border-line-control bg-surface px-2.5 py-2 text-sm text-ink focus:border-focus focus:outline-2 focus:outline-focus';
  return (
    <div>
      {error && <p role="alert" className="mb-3 text-sm text-brand-red">{error}</p>}
      {specs.map((s, i) => (
        <div key={s._k} className="mb-6 border p-4">
          <div className="mb-3 flex items-center gap-2">
            <input value={s.section} onChange={(e) => setSpec(i, { section: e.target.value })} placeholder="Section title, e.g. Basic Indicators" aria-label={`Section ${i + 1} title`} className={cn(inputClass, 'font-semibold')} />
            <button type="button" onClick={() => onChange(specs.filter((_, j) => j !== i))} className={btnDanger}>Remove section</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  {s.columns.map((c, k) => (
                    <th key={k} className="p-1 align-top">
                      <div className="flex gap-1">
                        <input value={c} onChange={(e) => setSpec(i, { columns: s.columns.map((x, m) => (m === k ? e.target.value : x)) })} aria-label={`Section ${i + 1} column ${k + 1} heading`} className={cn(cell, 'bg-surface-alt font-mono text-xs uppercase')} />
                        {s.columns.length > 2 && <button type="button" onClick={() => setSpec(i, { columns: s.columns.filter((_, m) => m !== k), rows: s.rows.map((r) => r.filter((_, m) => m !== k)) })} aria-label={`Remove column ${k + 1}`} className="px-1.5 text-brand-red">✕</button>}
                      </div>
                    </th>
                  ))}
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody>
                {s.rows.map((r, j) => (
                  <tr key={j}>
                    {s.columns.map((_, k) => (
                      <td key={k} className="p-1">
                        <input value={r[k] ?? ''} onChange={(e) => setSpec(i, { rows: s.rows.map((x, m) => (m === j ? s.columns.map((__, n) => (n === k ? e.target.value : x[n] ?? '')) : x)) })} aria-label={`Section ${i + 1} row ${j + 1} column ${k + 1}`} className={cell} />
                      </td>
                    ))}
                    <td className="p-1"><button type="button" onClick={() => setSpec(i, { rows: s.rows.filter((_, m) => m !== j) })} aria-label={`Remove row ${j + 1}`} className="px-1.5 text-brand-red">✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setSpec(i, { rows: [...s.rows, s.columns.map(() => '')] })} className={btnGhost}>+ Add row</button>
            {s.columns.length < 8 && <button type="button" onClick={() => setSpec(i, { columns: [...s.columns, `Column ${s.columns.length + 1}`], rows: s.rows.map((r) => [...r, '']) })} className={btnGhost}>+ Add column</button>}
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...specs, blankSpec()])} className={btnGhost}>+ Add section</button>
    </div>
  );
}

/**
 * The product's card on the Offering page (/products): which tab it is listed under (or none), what the card says,
 * and its value in each of that tab's filters. Each filter suggests the values other products already use, so the
 * same option is spelled the same way and the products share one checkbox.
 */
function OfferingEditor({ value, onChange, all, self }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const groups = FILTERS[value.range] || [];
  const used = (title) => {
    const preset = groups.find((g) => g.title === title)?.options || [];
    const others = all.filter((p) => p._id !== self && p.offering?.range === value.range).map((p) => p.offering?.tags?.[title]).filter(Boolean);
    return [...new Set([...preset, ...others])];
  };
  const field = (name, label, hint, placeholder, extra = {}) => (
    <label className="block">
      <Label hint={hint}>{label}</Label>
      <input value={value[name] ?? ''} onChange={(e) => set({ [name]: extra.type === 'number' ? e.target.value.replace(/[^\d.]/g, '') : e.target.value })} placeholder={placeholder} className={inputClass} {...extra} type="text" />
    </label>
  );
  return (
    <div className="grid gap-5">
      <label className="block">
        <Label hint="only published products are shown">Show on the Offering page</Label>
        <select value={value.range} onChange={(e) => set({ range: e.target.value })} className={inputClass}>
          <option value="">Not shown on the Offering page</option>
          {RANGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </label>
      {value.range && (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            {field('badge', 'Badge', 'over the photo', value.range === 'bess' ? 'BESS' : 'e.g. AC-DC')}
            {field('rating', 'Headline figure', 'big text on the card', value.range === 'bess' ? 'e.g. 261 kWh' : 'e.g. 60 kW')}
          </div>
          {field('line', 'One line', 'under the figure; empty = the short description', value.range === 'bess' ? 'e.g. 125 kW · Liquid Cooled · 2800 kg' : 'e.g. AC-DC · 1500 V · <29 kg')}
          <div className="grid gap-5 sm:grid-cols-2">
            {field('power', 'Power in kW', 'number, for "Sort by power"', 'e.g. 60', { inputMode: 'decimal', type: 'number' })}
            {field('efficiency', 'Peak efficiency', 'optional; shows the efficiency bar', 'e.g. >97%')}
          </div>
          <div>
            <Label hint="pick a suggestion or type a new value; empty = not under that filter">Filters</Label>
            <div className="grid gap-3 sm:grid-cols-2">
              {groups.map((g) => {
                const id = `offer-${g.title.replace(/\W+/g, '-')}`;
                return (
                  <label key={g.title} className="block">
                    <span className="mb-1 block font-mono text-[11px] tracking-[.1em] text-muted uppercase">{g.title}</span>
                    <input list={id} value={value.tags?.[g.title] ?? ''} onChange={(e) => set({ tags: { ...value.tags, [g.title]: e.target.value } })} className={inputClass} />
                    <datalist id={id}>{used(g.title).map((v) => <option key={v} value={v} />)}</datalist>
                  </label>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ---- the form (add + edit) -----------------------------------------------------------------------

const NEW = '__new';

export function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionEnded } = useAdmin();
  const [form, setForm] = useState(null);
  const [all, setAll] = useState([]);
  const [fam, setFam] = useState('');
  const [grp, setGrp] = useState('');
  const [saved, setSaved] = useState(null); // { slug, status } of the stored product
  const [errors, setErrors] = useState({});
  const [note, setNote] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [baseline, setBaseline] = useState(''); // the form as last loaded or saved
  const clearNote = useCallback(() => setNote({ kind: '', text: '' }), []);

  const categories = useMemo(() => buildCatalog(all).categories, [all]);

  useEffect(() => {
    document.title = id ? 'Edit product · Admin' : 'Add product · Admin';
    setErrors({}); setNote(location.state?.note ?? { kind: '', text: '' }); // a just-created product arrives here with its "saved" message
    (async () => {
      try {
        const list = await api.list();
        setAll(list);
        if (!id) { const f = blank(); setForm(f); setFam(''); setGrp(''); setSaved(null); setBaseline(snapshot(f, '', '')); return; }
        const p = await api.get(id);
        const f = { ...blank(), ...p, offering: { ...blankOffering(), ...p.offering, tags: { ...p.offering?.tags } }, specs: p.specs.map(withKey), advantages: p.advantages.map(withKey), features: p.features.map((x) => x) };
        setForm(f); setFam(p.familySlug); setGrp(p.groupSlug); setSaved({ slug: p.slug, status: p.status, updatedAt: p.updatedAt });
        setBaseline(snapshot(f, p.familySlug, p.groupSlug));
      } catch (e) { if (!sessionEnded(e)) setNote({ kind: 'error', text: e.message }); }
    })();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = Boolean(form) && snapshot(form, fam, grp) !== baseline;

  // Warn before closing the tab or reloading with unsaved edits
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  // Ctrl/Cmd+S saves
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); document.getElementById('product-form')?.requestSubmit(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!form) return note.text ? <Notice note={note} /> : <AdminFormSkel />;
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const family = categories.find((c) => c.slug === fam);
  const setField = (name) => (e) => set({ [name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    const familyTitle = fam === NEW ? form.familyTitle : family?.title || '';
    const group = family?.groups.find((g) => g.slug === grp);
    const groupTitle = grp === NEW ? form.groupTitle : group?.title || '';
    const payload = {
      ...form, familyTitle, groupTitle, groupBlurb: grp === NEW ? form.groupBlurb : group?.blurb || form.groupBlurb,
      specs: form.specs.map(({ _k, ...s }) => s), advantages: form.advantages.map(({ _k, ...a }) => a),
    };
    setBusy(true); setErrors({}); setNote({ kind: '', text: '' });
    try {
      const item = id ? await api.update(id, payload) : await api.create(payload);
      setSaved({ slug: item.slug, status: item.status, updatedAt: item.updatedAt });
      setBaseline(snapshot(form, fam, grp));
      const done = { kind: 'ok', text: item.status === 'published' ? 'Saved and published. It is live on the site now.' : 'Saved as waiting. It is stored but hidden from the site.' };
      setNote(done);
      if (!id) navigate(`${ADMIN_BASE}/products/${item._id}`, { replace: true, state: { note: done } });
    } catch (err) {
      if (sessionEnded(err)) return;
      setErrors(err.fields || {});
      setNote({ kind: 'error', text: err.message });
    } finally { setBusy(false); }
  };

  const missing = missingForPublish(form);
  const checks = [
    ['Name', form.model.trim().length >= 2],
    ['Family and category', Boolean((fam === NEW ? form.familyTitle.trim() : fam) && (grp === NEW ? form.groupTitle.trim() : grp))],
    ['Product image', !missing.includes('image')],
    ['Description', !missing.includes('description')],
    ['Specification row', !missing.includes('specifications')],
  ];
  const ready = checks.every(([, ok]) => ok);
  const leave = (e) => { if (dirty && !window.confirm('You have unsaved changes. Leave without saving?')) e.preventDefault(); };
  const saveLabel = busy ? 'Saving…' : form.status === 'published' ? 'Save and publish' : 'Save as waiting';

  return (
    <form id="product-form" onSubmit={save} noValidate className="max-lg:pb-20">
      <PageHead
        onBack={leave}
        title={id ? form.model || 'Edit product' : 'Add product'}
        sub={id ? `${saved?.status === 'published' ? 'Live on the site' : 'Waiting (hidden from the site)'}${saved?.updatedAt ? ` · last saved ${ago(saved.updatedAt)}` : ''}` : 'Fill in the details, then save it as waiting or publish it.'}
      >
        {saved?.status === 'published' && <a href={`/products/${saved.slug}`} target="_blank" rel="noopener" className={btnGhost}>View on site ↗</a>}
        <Link to={`${ADMIN_BASE}/products`} onClick={leave} className={btnGhost}>All products</Link>
      </PageHead>
      <Notice note={note} onClear={clearNote} />

      <div className="grid grid-cols-[minmax(0,1fr)_280px] items-start gap-6 max-lg:grid-cols-1">
        <div className="min-w-0">
          <Card id="basics" title="Basics" sub="What the product is called and how it looks on the site.">
            <div className="grid gap-5">
              <label className="block"><Label error={errors.model}>Name</Label><input value={form.model} onChange={setField('model')} className={inputClass} placeholder="e.g. MXR150060B-850" /></label>
              <label className="block"><Label hint="one line, shown on cards">Short description</Label><input value={form.sub} onChange={setField('sub')} className={inputClass} placeholder="e.g. 60KW@1500V EV DC Charging Power Module" /></label>
              <label className="block"><Label error={errors.description}>Description</Label><textarea rows={5} value={form.description} onChange={setField('description')} className={inputClass} /></label>
              <ImageField label="Product image" value={form.image} onChange={(image) => set({ image })} error={errors.image} onError={(m) => setErrors((x) => ({ ...x, image: m }))} />
            </div>
          </Card>

          <Card id="category" title="Category" sub="Where it appears in the Products menu.">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <Label error={errors.familyTitle}>Family</Label>
                <select value={fam} onChange={(e) => { setFam(e.target.value); setGrp(''); }} className={inputClass}>
                  <option value="">Choose a family…</option>
                  {categories.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
                  <option value={NEW}>+ New family…</option>
                </select>
                {fam === NEW && <input value={form.familyTitle} onChange={setField('familyTitle')} placeholder="New family name" aria-label="New family name" className={cn(inputClass, 'mt-2')} />}
              </label>
              <label className="block">
                <Label error={errors.groupTitle}>Category</Label>
                <select value={grp} onChange={(e) => setGrp(e.target.value)} className={inputClass} disabled={!fam}>
                  <option value="">Choose a category…</option>
                  {(family?.groups || []).map((g) => <option key={g.slug} value={g.slug}>{g.title}</option>)}
                  <option value={NEW}>+ New category…</option>
                </select>
                {grp === NEW && (
                  <>
                    <input value={form.groupTitle} onChange={setField('groupTitle')} placeholder="New category name" aria-label="New category name" className={cn(inputClass, 'mt-2')} />
                    <input value={form.groupBlurb} onChange={setField('groupBlurb')} placeholder="One line about this category (optional)" aria-label="New category description" className={cn(inputClass, 'mt-2')} />
                  </>
                )}
              </label>
            </div>
          </Card>

          <Card id="offering" title="Offering card" sub="The product's card on the Offering page: which tab it is under, what the card says, and its filters.">
            <OfferingEditor value={form.offering} onChange={(offering) => set({ offering })} all={all} self={id} />
          </Card>

          <Card id="specs" title="Specifications" sub="The technical tables on the product page. At least one row is needed to publish.">
            <SpecsEditor specs={form.specs} onChange={(specs) => set({ specs })} error={errors.specs} />
          </Card>

          <Card id="extras" title="Advantages and features" sub="Optional.">
            <div className="grid gap-6">
              <ListEditor
                label="Advantages" addLabel="Add advantage" items={form.advantages} onChange={(advantages) => set({ advantages })} blankItem={() => withKey({ title: '', text: '' })}
                render={(a, edit) => (<><input value={a.title} onChange={(e) => edit({ title: e.target.value })} placeholder="Title" aria-label="Advantage title" className={inputClass} /><textarea rows={2} value={a.text} onChange={(e) => edit({ text: e.target.value })} placeholder="Details" aria-label="Advantage details" className={cn(inputClass, 'mt-2')} /></>)}
              />
              <ListEditor
                label="Features" addLabel="Add feature" items={form.features} onChange={(features) => set({ features })} blankItem={() => ''}
                render={(f, edit) => <input value={f} onChange={(e) => edit(e.target.value)} placeholder="Feature" aria-label="Feature" className={inputClass} />}
              />
              <ImageField label="Characteristic curves image" value={form.curves} onChange={(curves) => set({ curves })} error={errors.curves} onError={(m) => setErrors((x) => ({ ...x, curves: m }))} />
            </div>
          </Card>

          <Card id="video" title="Video" sub="Optional. Shown on the product page and loaded only when a visitor scrolls to it.">
            <VideoField value={form.video} onChange={(video) => set({ video })} error={errors.video} onError={(m) => setErrors((x) => ({ ...x, video: m }))} />
          </Card>

          <Card id="catalog" title="Catalogue PDF" sub="Optional. The product page's datasheet button opens this file; without one it opens the full product catalogue.">
            <PdfField value={form.catalog} onChange={(catalog) => set({ catalog })} error={errors.catalog} onError={(m) => setErrors((x) => ({ ...x, catalog: m }))} />
          </Card>

          <Card id="visibility" title="Visibility">
            <fieldset className="grid gap-3">
              <legend className="sr-only">Visibility</legend>
              <label className="flex items-start gap-3"><input type="radio" name="status" checked={form.status === 'draft'} onChange={() => set({ status: 'draft' })} className="mt-1.5" /><span><b>Waiting</b><br /><span className="text-sm text-muted">Saved to the database but hidden from the site. Save unfinished work here.</span></span></label>
              <label className="flex items-start gap-3"><input type="radio" name="status" checked={form.status === 'published'} onChange={() => set({ status: 'published' })} className="mt-1.5" /><span><b>Published</b><br /><span className="text-sm text-muted">Live on the site. Needs an image, a description and at least one specification row.</span></span></label>
            </fieldset>
          </Card>
        </div>

        {/* Side panel: save button, publish checklist and section links, always in reach (scrolls on its own on short screens) */}
        <aside className="sticky top-6 grid max-h-[calc(100dvh-3rem)] gap-4 overflow-y-auto overscroll-contain max-lg:static max-lg:order-first max-lg:max-h-none max-lg:overflow-visible">
          <div className="border bg-surface p-5 max-lg:hidden">
            <button type="submit" disabled={busy} className={cn(btnPrimary, 'w-full')}>{saveLabel}</button>
            <p className="mt-2.5 mb-0 text-center text-xs text-muted">{dirty ? <span className="text-[#7A5200]">● Unsaved changes</span> : 'All changes saved'} · Ctrl+S</p>
          </div>
          <div className="border bg-surface p-5">
            <h2 className="mb-3 font-mono text-[11px] font-medium tracking-[.14em] text-muted uppercase">Ready to publish?</h2>
            <ul className="grid gap-1.5 text-sm">
              {checks.map(([label, ok]) => (
                <li key={label} className={cn('flex items-center gap-2', ok ? 'text-ink' : 'text-muted')}>
                  <span aria-hidden="true" className={cn('grid size-[18px] place-items-center rounded-full text-[11px] font-bold', ok ? 'bg-[#1FB978] text-white' : 'border border-line-control')}>{ok ? '✓' : ''}</span>
                  {label}<span className="sr-only">{ok ? ': done' : ': missing'}</span>
                </li>
              ))}
            </ul>
            <p className={cn('mt-3 mb-0 text-[13px]', ready ? 'text-[#0E6B45]' : 'text-muted')}>{ready ? 'Everything needed to go live is here.' : 'You can still save it as waiting.'}</p>
          </div>
          <nav aria-label="Form sections" className="border bg-surface p-3 max-lg:hidden">
            {SECTIONS.map(([k, label]) => <a key={k} href={`#${k}`} className="block rounded-control px-2.5 py-1.5 text-sm text-muted hover:bg-surface-alt hover:text-ink">{label}</a>)}
          </nav>
        </aside>
      </div>

      {/* Phones and tablets: the save bar stays pinned to the bottom of the screen */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t bg-surface px-5 py-3 shadow-[0_-4px_16px_rgba(3,2,47,.08)] max-sm:px-4 lg:hidden">
        <button type="submit" disabled={busy} className={btnPrimary}>{saveLabel}</button>
        <Link to={`${ADMIN_BASE}/products`} onClick={leave} className={btnGhost}>Cancel</Link>
        {dirty && <span className="ml-auto text-xs text-[#7A5200]">● Unsaved</span>}
      </div>
    </form>
  );
}
