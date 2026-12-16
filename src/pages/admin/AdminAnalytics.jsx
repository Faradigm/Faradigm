import { useCallback, useEffect, useMemo, useState } from 'react';
import { admin as api } from '../../lib/api.js';
import { cn } from '../../lib/env.js';
import { btn, btnDanger, btnGhost, inputClass, Notice, PageHead, useAdmin } from './AdminShell.jsx';

// The admin's Analytics page: who visited the website, from where, what they read and for how long, which products
// they looked at and what they did. Data from the public pages' tracker (lib/track.js -> server routes/track.js).
// A visitor's name and email appear only when they sent the contact form (they typed it themselves).

// Records are kept 30 days (15 Dec 2026, server/src/models/Analytics.js), so longer ranges would show nothing more
const RANGES = [[1, 'Today'], [7, '7 days'], [30, '30 days']];
const ACTION_LABEL = {
  enquire: 'Enquire clicks', enquiry_sent: 'Enquiries sent', shortlist: 'Shortlisted', unshortlist: 'Removed from shortlist',
  pdf: 'Catalogue / PDF opened', video: 'Video played', whatsapp: 'WhatsApp clicks', call: 'Phone clicks', email: 'Email clicks',
};

const countryName = (() => {
  let names;
  try { names = new Intl.DisplayNames(['en'], { type: 'region' }); } catch { /* old browser: show the code */ }
  return (code) => (code ? names?.of(code) || code : 'Unknown');
})();
const place = (v) => [v.city, v.region, countryName(v.country)].filter((x) => x && x !== 'Unknown').join(', ') || 'Unknown';
const dur = (ms) => {
  const s = Math.round((ms || 0) / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} m ${String(s % 60).padStart(2, '0')} s`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} m`;
};
const when = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const num = (n) => (n || 0).toLocaleString('en-IN');
const cleanTitle = (t, path) => (t || '').replace(/\s*[|·–-]\s*FaraDigm.*$/i, '').trim() || path;

const Panel = ({ title, sub, children, className }) => (
  <section className={cn('min-w-0 border bg-surface', className)}>
    <h2 className="border-b px-5 py-3.5 text-[1.05rem]">{title}{sub && <span className="ml-2 text-sm font-normal text-muted">{sub}</span>}</h2>
    {children}
  </section>
);
const Empty = ({ children = 'No visits in this period yet.' }) => <p className="m-0 px-5 py-6 text-[15px] text-muted">{children}</p>;

/** Rows of label + figures, with a thin bar for the first figure (the share of the largest row). */
function BarTable({ rows, cols, label }) {
  if (!rows.length) return <Empty />;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <table className="w-full border-collapse text-left text-sm">
      <thead>
        <tr className="border-b bg-surface-alt font-mono text-[10.5px] tracking-[.1em] text-muted uppercase">
          <th className="px-5 py-2.5 font-medium">{label}</th>
          {cols.map((c) => <th key={c} className="px-3 py-2.5 text-right font-medium whitespace-nowrap">{c}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className="border-b last:border-b-0">
            <td className="max-w-0 px-5 py-2.5">
              <span className="block truncate text-ink" title={r.hint || r.name}>{r.name}</span>
              {r.hint && <span className="block truncate font-mono text-[11px] text-muted">{r.hint}</span>}
              <span className="mt-1.5 block h-1 rounded-full bg-surface-alt"><span className="block h-1 rounded-full bg-brand-cyan" style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }} /></span>
            </td>
            {r.cells.map((c, i) => <td key={i} className="px-3 py-2.5 text-right whitespace-nowrap text-ink tabular-nums">{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Visitors per day: one series, so no legend; hover (or focus) a bar for the day's figures. */
function DailyChart({ daily, days }) {
  const [hover, setHover] = useState(null);
  // Every day in the range, including days with no visits
  const series = useMemo(() => {
    const by = new Map(daily.map((d) => [d.day, d]));
    const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });
    return Array.from({ length: days }, (_, i) => {
      const day = fmt.format(new Date(Date.now() - (days - 1 - i) * 86400000));
      return { day, visitors: by.get(day)?.visitors || 0, views: by.get(day)?.views || 0 };
    });
  }, [daily, days]);
  const max = Math.max(...series.map((d) => d.visitors), 1);
  const label = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const tick = Math.max(1, Math.ceil(series.length / 8));
  const h = hover !== null ? series[hover] : null;
  return (
    <div className="px-5 pt-4 pb-3">
      <div className="mb-2 h-5 text-sm text-muted" aria-live="polite">
        {h ? <><b className="text-ink">{label(h.day)}</b> · {num(h.visitors)} visitors · {num(h.views)} page views</> : `Most in a day: ${num(max)} visitors`}
      </div>
      <div className="relative flex h-44 items-end gap-[2px] border-b border-line-control" onMouseLeave={() => setHover(null)}>
        {series.map((d, i) => (
          <button
            key={d.day}
            type="button"
            aria-label={`${label(d.day)}: ${d.visitors} visitors, ${d.views} page views`}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            className="group flex h-full min-w-0 flex-1 cursor-default items-end"
          >
            <span className={cn('block w-full rounded-t-[4px] transition-opacity', d.visitors ? 'bg-brand-cyan' : 'bg-transparent', hover !== null && hover !== i && 'opacity-45')} style={{ height: `${(d.visitors / max) * 100}%`, minHeight: d.visitors ? 3 : 0 }} />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex gap-[2px] font-mono text-[10.5px] text-muted">
        {series.map((d, i) => <span key={d.day} className="min-w-0 flex-1 overflow-visible text-left whitespace-nowrap">{i % tick === 0 ? label(d.day) : ''}</span>)}
      </div>
      {/* The same figures as a table, for screen readers */}
      <table className="sr-only">
        <caption>Visitors per day</caption>
        <thead><tr><th>Day</th><th>Visitors</th><th>Page views</th></tr></thead>
        <tbody>{series.map((d) => <tr key={d.day}><td>{label(d.day)}</td><td>{d.visitors}</td><td>{d.views}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

/** One visitor in full: who (if they told us), where, device, every page with its time, and the timeline. */
function VisitorDrawer({ vid, onClose, onDeleted }) {
  const { sessionEnded } = useAdmin();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    setData(null); setError(''); setConfirm(false);
    api.analytics.visitor(vid).then(setData).catch((e) => !sessionEnded(e) && setError(e.message));
  }, [vid]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const remove = async () => {
    try { await api.analytics.removeVisitor(vid); onDeleted(); } catch (e) { if (!sessionEnded(e)) setError(e.message); }
  };
  const v = data?.visitor;
  const fact = (k, val) => val ? <div className="border-b py-2 last:border-b-0"><dt className="font-mono text-[10.5px] tracking-[.1em] text-muted uppercase">{k}</dt><dd className="m-0 mt-0.5 break-words text-ink">{val}</dd></div> : null;
  return (
    <>
      <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-[90] bg-[rgba(3,2,47,.45)]" />
      <aside role="dialog" aria-modal="true" aria-label="Visitor details" className="fixed top-0 right-0 bottom-0 z-[100] flex w-[min(560px,100vw)] flex-col bg-surface shadow-[-20px_0_50px_-20px_rgba(3,2,47,.4)]">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="m-0 text-[1.2rem]">{data?.enquiries[0]?.name || 'Visitor'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 cursor-pointer place-items-center rounded-control border text-lg text-muted hover:text-ink">×</button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <Notice note={error ? { kind: 'error', text: error } : null} />
          {!v ? (!error && <p className="text-muted">Loading…</p>) : (
            <>
              {data.enquiries.length > 0 && (
                <div className="mb-5 border border-l-4 border-l-[#1FB978] bg-surface-alt p-4">
                  <span className="font-mono text-[10.5px] tracking-[.1em] text-muted uppercase">Sent {data.enquiries.length === 1 ? 'an enquiry' : `${data.enquiries.length} enquiries`}</span>
                  {data.enquiries.map((e) => (
                    <div key={e.id} className="mt-2 border-t pt-2 first:border-t-0 first:pt-0">
                      <b className="block text-ink">{e.name}</b>
                      <a href={`mailto:${e.email}`} className="text-link">{e.email}</a>
                      <span className="ml-2 text-xs text-muted">{when(e.at)}</span>
                      <p className="mt-1 mb-0 text-sm whitespace-pre-line text-muted">{e.message}</p>
                    </div>
                  ))}
                </div>
              )}
              <dl className="m-0 mb-6 grid grid-cols-2 gap-x-6 text-sm max-sm:grid-cols-1">
                {fact('Location', place(v))}
                {fact('IP address', v.ip)}
                {fact('Device', `${v.device} · ${v.os} · ${v.browser}`)}
                {fact('Came from', v.utm?.source ? `${v.utm.source}${v.utm.campaign ? ` (${v.utm.campaign})` : ''}` : v.referrer || 'Direct / typed the address')}
                {fact('First visit', when(v.firstSeen))}
                {fact('Last seen', when(v.lastSeen))}
                {fact('Visits', num(v.sessions))}
                {fact('First page', v.landing)}
              </dl>

              <h3 className="mb-2 text-base">Pages, by time spent</h3>
              <ul className="mb-6 border">
                {data.pages.map((p) => (
                  <li key={p.path} className="flex items-center gap-3 border-b px-3 py-2 text-sm last:border-b-0">
                    <span className="min-w-0 flex-1"><span className="block truncate text-ink">{cleanTitle(p.title, p.path)}</span><span className="block truncate font-mono text-[11px] text-muted">{p.path}</span></span>
                    <span className="text-right whitespace-nowrap tabular-nums"><b className="text-ink">{dur(p.ms)}</b><span className="block text-xs text-muted">{p.views} {p.views === 1 ? 'view' : 'views'}</span></span>
                  </li>
                ))}
                {data.pages.length === 0 && <li className="px-3 py-3 text-sm text-muted">No pages recorded.</li>}
              </ul>

              <h3 className="mb-2 text-base">Timeline</h3>
              <ol className="mb-6 border-l-2 border-line pl-4">
                {data.events.map((e, i) => (
                  <li key={i} className="relative mb-3 text-sm before:absolute before:top-1.5 before:-left-[21px] before:size-2 before:rounded-full before:bg-brand-cyan">
                    <span className="text-xs text-muted">{when(e.at)}</span>
                    {e.type === 'view'
                      ? <span className="block text-ink">Viewed <b>{cleanTitle(e.title, e.path)}</b> <span className="text-muted">for {dur(e.ms)}</span></span>
                      : <span className="block text-ink">{ACTION_LABEL[e.name] || e.name}{e.label || e.product ? <>: <b>{e.label || e.product}</b></> : null}</span>}
                  </li>
                ))}
              </ol>

              <div className="border-t pt-4">
                {confirm ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted">Delete this visitor's browsing record?</span>
                    <button type="button" onClick={remove} className={cn(btn, 'border-brand-red bg-brand-red text-white')}>Yes, delete</button>
                    <button type="button" onClick={() => setConfirm(false)} className={btnGhost}>Keep</button>
                  </div>
                ) : <button type="button" onClick={() => setConfirm(true)} className={btnDanger}>Delete this visitor's data</button>}
                <p className="mt-2 mb-0 text-xs text-muted">For a privacy request. Removes the pages and actions recorded for this browser; any enquiry they sent is kept.</p>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}

export function AdminAnalytics() {
  const { sessionEnded } = useAdmin();
  const [days, setDays] = useState(30);
  const [sum, setSum] = useState(null);
  const [list, setList] = useState(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [identified, setIdentified] = useState(false);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');
  const [names, setNames] = useState(new Map());

  useEffect(() => { document.title = 'Analytics · Admin'; }, []);
  // Product names for the slugs in the reports
  useEffect(() => { api.list().then((items) => setNames(new Map(items.map((p) => [p.slug, p.model])))).catch(() => {}); }, []);
  const fail = useCallback((e) => !sessionEnded(e) && setError(e.message), [sessionEnded]);
  useEffect(() => { setSum(null); api.analytics.summary(days).then(setSum).catch(fail); }, [days, fail]);
  const loadList = useCallback(() => api.analytics.visitors({ days, page, q: q.trim(), identified }).then(setList).catch(fail), [days, page, q, identified, fail]);
  useEffect(() => {
    const t = setTimeout(loadList, q ? 300 : 0); // typing in the search waits a moment
    return () => clearTimeout(t);
  }, [loadList, q]);

  const t = sum?.totals;
  const tile = (label, value, hint) => (
    <div className="border bg-surface p-4">
      <span className="block font-mono text-[10.5px] tracking-[.12em] text-muted uppercase">{label}</span>
      <span className="mt-1.5 block font-display text-[1.9rem] leading-none font-extrabold text-heading italic">{value}</span>
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </div>
  );
  const productRows = sum ? [
    ...sum.products.map((p) => ({ key: p.product, name: names.get(p.product) || cleanTitle(p.title, p.product), hint: `/products/${p.product}`, value: p.views, a: p.actions, cells: [num(p.views), num(p.visitors), dur(p.ms)] })),
    ...sum.cardActions.map((c) => ({ key: `card-${c.label}`, name: names.get(c.label) || c.label, hint: 'acted on from the Offering page', value: 0, a: c.actions, cells: ['–', '–', '–'] })),
  ].map((r) => ({ ...r, cells: [...r.cells, num(r.a.enquire), num((r.a.shortlist || 0)), num(r.a.pdf)] })) : [];

  return (
    <>
      <PageHead title="Analytics" sub="Who visits the website, from where, what they read and what they do.">
        <div role="group" aria-label="Period" className="flex rounded-control bg-surface-alt p-1">
          {RANGES.map(([d, label]) => (
            <button key={d} type="button" aria-pressed={days === d} onClick={() => { setDays(d); setPage(1); }}
              className={cn('cursor-pointer rounded-control px-3 py-1.5 text-sm font-medium text-muted', days === d && 'bg-surface text-heading keep-shadow shadow-[0_0_0_1px_var(--border)]')}>
              {label}
            </button>
          ))}
        </div>
      </PageHead>
      <Notice note={error ? { kind: 'error', text: error } : null} onClear={() => setError('')} />

      <p className="mb-5 border border-l-4 border-l-brand-cyan bg-surface p-4 text-sm text-muted">
        Location is worked out from the visitor's IP address (city level, approximate). A visitor's <b className="text-ink">name and email</b> appear only once they send the contact form; until then they are an anonymous visitor. Browsers set to “Do Not Track” are not recorded, and records are deleted automatically after 30 days, one day at a time.
      </p>

      <div className="mb-6 grid grid-cols-6 gap-3 max-xl:grid-cols-3 max-sm:grid-cols-2">
        {tile('Visitors', t ? num(t.visitors) : '…', t && `${num(t.newVisitors)} new`)}
        {tile('Visits', t ? num(t.sessions) : '…')}
        {tile('Page views', t ? num(t.views) : '…')}
        {tile('Avg. time on a page', t ? dur(t.avgMs) : '…')}
        {tile('Total time on site', t ? dur(t.ms) : '…')}
        {tile('Enquiries', t ? num(t.enquiries) : '…', 'contact form')}
      </div>

      <Panel title="Visitors per day" className="mb-6">{sum ? <DailyChart daily={sum.daily} days={days} /> : <Empty>Loading…</Empty>}</Panel>

      <div className="mb-6 grid grid-cols-2 gap-6 max-xl:grid-cols-1">
        <Panel title="Pages" sub="by total time spent">
          {sum && <BarTable label="Page" cols={['Time', 'Views', 'Avg.']} rows={sum.pages.map((p) => ({ key: p.path, name: cleanTitle(p.title, p.path), hint: p.path, value: p.ms, cells: [dur(p.ms), num(p.views), dur(p.views ? p.ms / p.views : 0)] }))} />}
        </Panel>
        <Panel title="Where visitors are" sub="city, region, country">
          {sum && <BarTable label="Place" cols={['Visitors', 'Views']} rows={sum.places.map((p) => ({ key: `${p.country}|${p.region}|${p.city}`, name: place(p), value: p.visitors, cells: [num(p.visitors), num(p.views)] }))} />}
        </Panel>
      </div>

      <Panel title="Products" sub="views, time and what visitors did" className="mb-6">
        {sum && <div className="overflow-x-auto"><BarTable label="Product" cols={['Views', 'Visitors', 'Time', 'Enquire', 'Shortlist', 'PDF']} rows={productRows} /></div>}
      </Panel>

      <div className="mb-6 grid grid-cols-3 gap-6 max-xl:grid-cols-1">
        <Panel title="Actions">
          {sum && <BarTable label="Action" cols={['Times', 'Visitors']} rows={sum.actions.map((a) => ({ key: a.name, name: ACTION_LABEL[a.name] || a.name, value: a.n, cells: [num(a.n), num(a.visitors)] }))} />}
        </Panel>
        <Panel title="How they found us" sub="new visitors">
          {sum && <BarTable label="Source" cols={['Visitors']} rows={sum.sources.map((s) => ({ key: s.source, name: s.source, value: s.n, cells: [num(s.n)] }))} />}
        </Panel>
        <Panel title="Devices">
          {sum && <BarTable label="Device · system · browser" cols={['Visitors']} rows={[...sum.devices.device, ...sum.devices.os, ...sum.devices.browser].map((d, i) => ({ key: `${i}-${d.name}`, name: d.name.charAt(0).toUpperCase() + d.name.slice(1), value: d.n, cells: [num(d.n)] }))} />}
        </Panel>
      </div>

      <Panel title="Visitors" sub={list ? `${num(list.total)} in this period` : ''}>
        <div className="flex flex-wrap items-center gap-3 border-b p-3">
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search IP, city, country, browser, source…" aria-label="Search visitors" className={cn(inputClass, 'min-w-[220px] flex-1 py-2')} />
          <label className="flex items-center gap-2 text-sm text-ink"><input type="checkbox" checked={identified} onChange={(e) => { setIdentified(e.target.checked); setPage(1); }} /> Only visitors who sent an enquiry</label>
        </div>
        {!list ? <Empty>Loading…</Empty> : list.items.length === 0 ? <Empty>No visitors match.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b bg-surface-alt font-mono text-[10.5px] tracking-[.1em] text-muted uppercase">
                  {['Visitor', 'Location', 'IP address', 'Device', 'Pages', 'Time', 'Most time on', 'Last seen'].map((h) => <th key={h} className="px-4 py-2.5 font-medium whitespace-nowrap">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {list.items.map((v) => (
                  <tr key={v.vid} onClick={() => setOpen(v.vid)} className="cursor-pointer border-b last:border-b-0 hover:bg-surface-alt">
                    <td className="px-4 py-2.5">
                      <button type="button" onClick={(e) => { e.stopPropagation(); setOpen(v.vid); }} className="cursor-pointer text-left font-semibold text-link hover:underline">
                        {v.name || 'Anonymous'}
                      </button>
                      {v.email ? <span className="block text-xs text-muted">{v.email}</span> : <span className="block font-mono text-[11px] text-muted">{v.sessions} {v.sessions === 1 ? 'visit' : 'visits'}</span>}
                    </td>
                    <td className="px-4 py-2.5 text-ink">{place(v)}</td>
                    <td className="px-4 py-2.5 font-mono text-xs whitespace-nowrap text-ink">{v.ip || '–'}</td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-muted">{v.device} · {v.os}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{num(v.views)}{v.products ? <span className="block text-xs text-muted">{v.products} product{v.products === 1 ? '' : 's'}</span> : null}</td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap tabular-nums">{dur(v.ms)}</td>
                    <td className="max-w-[220px] px-4 py-2.5"><span className="block truncate text-ink" title={v.topPage?.path}>{v.topPage ? cleanTitle(v.topPage.title, v.topPage.path) : '–'}</span>{v.topPage && <span className="text-xs text-muted">{dur(v.topPage.ms)}</span>}</td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-muted">{when(v.lastSeen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {list && list.pages > 1 && (
          <div className="flex items-center justify-between gap-3 border-t p-3 text-sm text-muted">
            <span>Page {list.page} of {list.pages}</span>
            <span className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className={cn(btnGhost, 'min-h-9')}>← Newer</button>
              <button type="button" disabled={page >= list.pages} onClick={() => setPage(page + 1)} className={cn(btnGhost, 'min-h-9')}>Older →</button>
            </span>
          </div>
        )}
      </Panel>

      {open && <VisitorDrawer vid={open} onClose={() => setOpen(null)} onDeleted={() => { setOpen(null); loadList(); api.analytics.summary(days).then(setSum).catch(fail); }} />}
    </>
  );
}
