import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { admin as api } from '../../lib/api.js';
import { cn } from '../../lib/env.js';
import { AdminListSkel } from '../../components/ui/Skeleton.jsx';
import { btn, btnDanger, btnGhost, btnPrimary, Notice, PageHead, useAdmin } from './AdminShell.jsx';

// Defence access (15 Dec 2026): the requests sent from the form in front of the Defence pages (pages/DefenceGate.jsx).
// A visitor sees the Defence pages only after their request is approved here. Rejecting an approved request, or
// deleting it, closes the pages to that visitor again on their next visit.

/** Tells the sidebar to recount the requests waiting (its badge). */
export const accessChanged = () => window.dispatchEvent(new Event('faradigm:defence-access'));

const TABS = [
  ['pending', 'Waiting'],
  ['approved', 'Approved'],
  ['rejected', 'Rejected'],
  ['all', 'All'],
];
const CHIP = {
  pending: ['Waiting', 'bg-[#FFF4D6] text-[#7A5200]'],
  approved: ['Approved', 'bg-[#E3F7EE] text-[#0E6B45]'],
  rejected: ['Rejected', 'bg-red-100 text-brand-red'],
};

// The location check made when the request came in (server/src/lib/geocode.js)
const CHECK = {
  match: ['Location matches', 'bg-[#E3F7EE] text-[#0E6B45]'],
  mismatch: ['Possible VPN', 'bg-red-100 text-brand-red'],
  manual: ['Typed by hand', 'bg-surface-alt text-muted'],
  unchecked: ['Not checked', 'bg-surface-alt text-muted'],
};
const metres = (m) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`);
const mapLink = ({ lat, lng }) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`;

const when = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
let regionNames;
const country = (code) => {
  if (!code) return '';
  try {
    regionNames ??= new Intl.DisplayNames(['en'], { type: 'region' });
    return regionNames.of(code) || code;
  } catch {
    return code;
  }
};
const seenFrom = (r) => {
  const place = [r.seenFrom?.city, r.seenFrom?.region, country(r.seenFrom?.country)].filter(Boolean).join(', ');
  return [place, r.ip].filter(Boolean).join(' · ') || '—';
};

function Row({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[11px] tracking-[.12em] text-muted uppercase">{label}</dt>
      <dd className="m-0 mt-0.5 text-[15px] [overflow-wrap:anywhere] text-ink">{children}</dd>
    </div>
  );
}

export function AdminDefence() {
  const { sessionEnded } = useAdmin();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([k]) => k === params.get('status')) ? params.get('status') : 'pending';
  const [items, setItems] = useState(null);
  const [counts, setCounts] = useState(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState({ kind: '', text: '' });
  const [working, setWorking] = useState(null); // the id being changed
  const [confirming, setConfirming] = useState(null);
  const clearNote = useCallback(() => setNote({ kind: '', text: '' }), []);

  const load = useCallback(() => {
    setError('');
    return api.defenceAccess
      .list(tab === 'all' ? '' : tab)
      .then((d) => { setItems(d.items); setCounts(d.counts); })
      .catch((e) => !sessionEnded(e) && setError(e.message));
  }, [tab, sessionEnded]);
  useEffect(() => { document.title = 'Defence access · Admin'; }, []);
  useEffect(() => { setItems(null); setConfirming(null); load(); }, [load]);

  const fail = (e) => { if (!sessionEnded(e)) setNote({ kind: 'error', text: e.message }); };

  const decide = async (r, status) => {
    setWorking(r._id); clearNote(); setConfirming(null);
    try {
      const { item, counts: c } = await api.defenceAccess.decide(r._id, status);
      setCounts(c);
      // In a one-status list the request moves to its new list
      setItems((list) => (tab === 'all' ? list.map((x) => (x._id === item._id ? item : x)) : list.filter((x) => x._id !== item._id)));
      setNote({
        kind: 'ok',
        text: status === 'approved'
          ? `${item.name} can now open the Defence pages.`
          : r.status === 'approved' ? `${item.name}'s access was taken back.` : `${item.name}'s request was rejected.`,
      });
      accessChanged();
    } catch (e) { fail(e); } finally { setWorking(null); }
  };

  const remove = async (r) => {
    setWorking(r._id); clearNote();
    try {
      const { counts: c } = await api.defenceAccess.remove(r._id);
      setCounts(c);
      setItems((list) => list.filter((x) => x._id !== r._id));
      setConfirming(null);
      setNote({ kind: 'ok', text: `${r.name}'s request was deleted.` });
      accessChanged();
    } catch (e) { fail(e); } finally { setWorking(null); }
  };

  const total = counts ? counts.pending + counts.approved + counts.rejected : null;
  const countOf = (k) => (counts ? (k === 'all' ? total : counts[k]) : null);

  return (
    <>
      <PageHead title="Defence access" sub="Visitors fill in this form before they can open the Defence pages. They see the pages only after you approve their request.">
        <button type="button" onClick={() => { clearNote(); setItems(null); load(); }} className={btnGhost}>Refresh</button>
      </PageHead>
      <Notice note={note.text ? note : error ? { kind: 'error', text: error } : null} onClear={clearNote} />

      <div role="tablist" aria-label="Requests by status" className="mb-5 flex flex-wrap gap-2">
        {TABS.map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => { clearNote(); setParams(k === 'pending' ? {} : { status: k }, { replace: true }); }}
            className={cn(btn, tab === k ? 'border-action bg-action text-surface' : 'border-line-control bg-surface text-heading hover:bg-surface-highlight')}
          >
            {label}
            {countOf(k) !== null && <span className={cn('rounded-full px-2 py-px font-mono text-xs', tab === k ? 'bg-white/20' : 'bg-surface-alt')}>{countOf(k)}</span>}
          </button>
        ))}
      </div>

      {!items ? <AdminListSkel /> : items.length === 0 ? (
        <div className="border bg-surface px-6 py-12 text-center text-muted">
          {tab === 'pending' ? 'No requests are waiting.' : tab === 'all' ? 'No one has asked for access yet.' : `No ${TABS.find(([k]) => k === tab)[1].toLowerCase()} requests.`}
        </div>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0">
          {items.map((r) => {
            const [chip, chipClass] = CHIP[r.status] || CHIP.pending;
            const busy = working === r._id;
            return (
              <li key={r._id} className="border bg-surface p-5 max-sm:p-4">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="mr-2.5 align-middle text-[17px] font-semibold text-heading">{r.name || '—'}</span>
                    <span className={cn('inline-block px-2 py-0.5 align-middle font-mono text-[11px] font-medium tracking-[.1em] uppercase', chipClass)}>{chip}</span>
                  </div>
                  <span className="text-sm text-muted">Sent {when(r.createdAt)}</span>
                </div>
                <dl className="m-0 grid grid-cols-3 gap-x-6 gap-y-3 max-md:grid-cols-2 max-sm:grid-cols-1">
                  <Row label="Location">{r.location || '—'}</Row>
                  <Row label="Email">{r.email ? <a href={`mailto:${r.email}`} className="text-link hover:underline">{r.email}</a> : '—'}</Row>
                  <Row label="Mobile">{r.phone ? <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`} className="text-link hover:underline">{r.phone}</a> : '—'}</Row>
                  <Row label="Sent from (connection)">{seenFrom(r)}</Row>
                  <Row label="Device location">
                    {r.gps ? (
                      <>
                        {r.gpsPlace || `${r.gps.lat}, ${r.gps.lng}`} <span className="text-muted">· ±{metres(r.gps.accuracy)}</span>{' '}
                        <a href={mapLink(r.gps)} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">Map ↗</a>
                      </>
                    ) : 'Not shared'}
                  </Row>
                  <Row label="Device clock">{r.timezone || '—'}</Row>
                </dl>
                {CHECK[r.check?.verdict] && (
                  <div className="mt-4 flex flex-wrap items-start gap-x-3 gap-y-1.5">
                    <span className={cn('inline-block shrink-0 px-2 py-0.5 font-mono text-[11px] font-medium tracking-[.1em] uppercase', CHECK[r.check.verdict][1])}>{CHECK[r.check.verdict][0]}</span>
                    <span className="min-w-0 flex-1 text-sm text-ink">{r.check.reasons.join(' ')}</span>
                  </div>
                )}
                <div className="mt-4 border-l-4 border-line-control bg-surface-alt px-4 py-3">
                  <span className="font-mono text-[11px] tracking-[.12em] text-muted uppercase">Purpose of access</span>
                  <p className="m-0 mt-1 text-[15px] leading-[1.6] whitespace-pre-line [overflow-wrap:anywhere] text-ink">{r.purpose || '—'}</p>
                </div>
                {r.decidedAt && (
                  <p className="mt-3 mb-0 text-[13px] text-muted">
                    {r.status === 'approved' ? 'Approved' : 'Rejected'}{r.decidedBy ? ` by ${r.decidedBy}` : ''} on {when(r.decidedAt)}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {r.status !== 'approved' && (
                    <button type="button" disabled={busy} onClick={() => decide(r, 'approved')} className={cn(btnPrimary, 'border-[#0E6B45] bg-[#0E6B45] hover:border-[#0A5236] hover:bg-[#0A5236]')}>Approve</button>
                  )}
                  {r.status === 'pending' && <button type="button" disabled={busy} onClick={() => decide(r, 'rejected')} className={btnDanger}>Reject</button>}
                  {r.status === 'approved' && <button type="button" disabled={busy} onClick={() => decide(r, 'rejected')} className={btnDanger}>Take back access</button>}
                  {confirming === r._id ? (
                    <>
                      <button type="button" disabled={busy} onClick={() => remove(r)} className={cn(btn, 'border-brand-red bg-brand-red text-white')}>Yes, delete</button>
                      <button type="button" onClick={() => setConfirming(null)} className={btnGhost}>Keep</button>
                    </>
                  ) : (
                    <button type="button" disabled={busy} onClick={() => setConfirming(r._id)} className={btnGhost}>Delete</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
