import { useCallback, useEffect, useState } from 'react';
import { admin as api } from '../../lib/api.js';
import { optimize } from '../../lib/catalog.js';
import { cn } from '../../lib/env.js';
import { AdminListSkel } from '../../components/ui/Skeleton.jsx';
import { btn, btnDanger, btnGhost, btnPrimary, inputClass, Notice, PageHead, useAdmin } from './AdminShell.jsx';
import { ImageField, Label } from './AdminProducts.jsx';

const QUOTE_MAX = 400;
const blank = { quote: '', name: '', role: '', org: '', image: '' };
const FIELDS = ['quote', 'name', 'role', 'org', 'image'];
const same = (a, b) => FIELDS.every((k) => (a[k] || '') === (b[k] || ''));

/** Add or edit one testimonial. Images go to the testimonials folder on Cloudinary; the saved URL is what the site shows. */
function TestimonialForm({ start, onSaved, onCancel }) {
  const { sessionEnded } = useAdmin();
  const [form, setForm] = useState(start);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const editing = Boolean(start._id);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({});
    const body = Object.fromEntries(FIELDS.map((k) => [k, form[k]]));
    try {
      const item = editing ? await api.testimonials.update(start._id, body) : await api.testimonials.create(body);
      onSaved(item, editing);
    } catch (err) {
      if (!sessionEnded(err)) setErrors({ ...(err.fields || {}), form: err.message });
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} noValidate className="mb-6 border bg-surface p-6 max-sm:p-4">
      <h2 className="mb-1 text-[1.15rem]">{editing ? `Edit the quote from ${start.name}` : 'Add a testimonial'}</h2>
      <p className="mt-0 mb-5 text-sm text-muted">Shown in the Testimonials slider on the home and About pages.</p>
      {errors.form && <p role="alert" className="mt-0 mb-4 text-sm text-brand-red">{errors.form}</p>}
      {/* The image column is capped so its hint wraps instead of squeezing the text fields */}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,340px)] gap-6 max-lg:grid-cols-1">
        <div className="grid gap-4">
          <label className="block">
            <Label error={errors.quote} hint={`${form.quote.length}/${QUOTE_MAX}`}>Quote</Label>
            <textarea rows={4} value={form.quote} onChange={setField('quote')} maxLength={QUOTE_MAX} className={inputClass} placeholder="The customer's words, exactly as they approved them" />
          </label>
          <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
            <label className="block"><Label error={errors.name} hint="their name or title">Who said it</Label><input value={form.name} onChange={setField('name')} maxLength={80} className={inputClass} placeholder="e.g. A Commanding Officer" /></label>
            <label className="block"><Label hint="shown under the name">Where they are</Label><input value={form.role} onChange={setField('role')} maxLength={120} className={inputClass} placeholder="e.g. Southern Command, Indian Army" /></label>
          </div>
          <label className="block"><Label hint="read out for the image">Organisation</Label><input value={form.org} onChange={setField('org')} maxLength={80} className={inputClass} placeholder="e.g. Indian Army" /></label>
        </div>
        <ImageField
          label="Logo or photo (optional)"
          kind="testimonials"
          hint="Square works best (e.g. 400 × 400). Without one, the initials are shown. JPG, PNG or WebP, up to 5 MB"
          value={form.image}
          onChange={(image) => setForm((f) => ({ ...f, image }))}
          error={errors.image}
          onError={(m) => setErrors((x) => ({ ...x, image: m }))}
        />
      </div>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <button type="submit" disabled={busy} className={btnPrimary}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add testimonial'}</button>
        <button type="button" onClick={() => onCancel(!same(form, start))} className={btnGhost}>Cancel</button>
      </div>
    </form>
  );
}

/** The initials of a name, for a testimonial without an image. */
const initials = (name = '') => name.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

export function AdminTestimonials() {
  const { sessionEnded } = useAdmin();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState({ kind: '', text: '' });
  const [editing, setEditing] = useState(null); // null = closed, {} = new, a testimonial = editing it
  const [confirming, setConfirming] = useState(null);
  const [working, setWorking] = useState(false);
  const clearNote = useCallback(() => setNote({ kind: '', text: '' }), []);

  const load = useCallback(() => api.testimonials.list().then(setItems).catch((e) => !sessionEnded(e) && setError(e.message)), [sessionEnded]);
  useEffect(() => { document.title = 'Testimonials · Admin'; load(); }, [load]);

  const fail = (e) => { if (!sessionEnded(e)) setNote({ kind: 'error', text: e.message }); };
  const open = (t) => { clearNote(); setConfirming(null); setEditing(t ? { ...blank, ...t } : { ...blank }); window.scrollTo({ top: 0 }); };
  const close = (dirty) => { if (!dirty || window.confirm('You have unsaved changes. Discard them?')) setEditing(null); };
  const saved = (item, wasEditing) => {
    setEditing(null);
    setNote({ kind: 'ok', text: wasEditing ? `The quote from ${item.name} was updated. The site shows it now.` : `The quote from ${item.name} was added to the site.` });
    load();
  };
  const move = async (i, dir) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next); setWorking(true); clearNote();
    try { setItems(await api.testimonials.reorder(next.map((t) => t._id))); } catch (e) { fail(e); load(); } finally { setWorking(false); }
  };
  const remove = async (t) => {
    setWorking(true); clearNote();
    try { await api.testimonials.remove(t._id); setConfirming(null); setNote({ kind: 'ok', text: `The quote from ${t.name} was removed from the site.` }); await load(); } catch (e) { fail(e); } finally { setWorking(false); }
  };

  return (
    <>
      <PageHead title="Testimonials" sub={items ? `${items.length} ${items.length === 1 ? 'quote' : 'quotes'} in the slider on the home and About pages, in this order.` : ' '}
        onBack={(e) => { if (editing && !window.confirm('You have unsaved changes. Leave without saving?')) e.preventDefault(); }}>
        {!editing && <button type="button" onClick={() => open(null)} className={btnPrimary}>+ Add testimonial</button>}
      </PageHead>
      <Notice note={note.text ? note : error ? { kind: 'error', text: error } : null} onClear={clearNote} />

      {editing && <TestimonialForm key={editing._id || 'new'} start={editing} onSaved={saved} onCancel={close} />}

      {!items ? <AdminListSkel /> : items.length === 0 ? (
        <div className="border bg-surface px-6 py-12 text-center text-muted">No testimonials yet. The site shows the built-in quotes until one is added here.</div>
      ) : (
        <ol className="m-0 grid list-none gap-3 p-0">
          {items.map((t, i) => (
            <li key={t._id} className={cn('flex items-center gap-4 border bg-surface p-3 pr-4 max-sm:flex-wrap', editing?._id === t._id && 'border-brand-cyan')}>
              <span className="w-6 shrink-0 text-center font-mono text-sm text-muted">{i + 1}</span>
              {t.image
                ? <img src={optimize(t.image, 120)} alt="" loading="lazy" className="size-14 shrink-0 rounded-full border bg-white object-contain p-1" />
                : <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full border bg-surface-alt font-mono text-sm text-muted">{initials(t.name)}</span>}
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 block text-sm text-heading">“{t.quote}”</span>
                <span className="mt-1 block font-semibold text-heading">{t.name}</span>
                {t.role && <span className="block font-mono text-[11px] tracking-[.12em] text-muted uppercase">{t.role}</span>}
              </span>
              <div className="flex flex-wrap justify-end gap-2 max-sm:w-full max-sm:justify-start">
                <button type="button" disabled={working || i === 0} onClick={() => move(i, -1)} aria-label={`Move the quote from ${t.name} up`} className={cn(btnGhost, 'px-3')}>↑</button>
                <button type="button" disabled={working || i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move the quote from ${t.name} down`} className={cn(btnGhost, 'px-3')}>↓</button>
                <button type="button" onClick={() => open(t)} className={btnGhost}>Edit</button>
                {confirming === t._id ? (
                  <>
                    <button type="button" disabled={working} onClick={() => remove(t)} className={cn(btn, 'border-brand-red bg-brand-red text-white')}>Yes, remove</button>
                    <button type="button" onClick={() => setConfirming(null)} className={btnGhost}>Keep</button>
                  </>
                ) : <button type="button" onClick={() => setConfirming(t._id)} className={btnDanger} aria-label={`Remove the quote from ${t.name}`}>Remove</button>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
