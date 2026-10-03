import { useCallback, useEffect, useState } from 'react';
import { admin as api } from '../../lib/api.js';
import { optimize } from '../../lib/catalog.js';
import { cn } from '../../lib/env.js';
import { AdminListSkel } from '../../components/ui/Skeleton.jsx';
import { btn, btnDanger, btnGhost, btnPrimary, inputClass, Notice, PageHead, useAdmin } from './AdminShell.jsx';
import { ImageField, Label } from './AdminProducts.jsx';

const BIO_MAX = 600;
const blank = { name: '', role: '', bio: '', image: '' };
const same = (a, b) => ['name', 'role', 'bio', 'image'].every((k) => (a[k] || '') === (b[k] || ''));

/** Add or edit one person. Photos go to the team folder on Cloudinary; the saved URL is what the About page shows. */
function MemberForm({ start, onSaved, onCancel }) {
  const { sessionEnded } = useAdmin();
  const [form, setForm] = useState(start);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const editing = Boolean(start._id);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({});
    const body = { name: form.name, role: form.role, bio: form.bio, image: form.image };
    try {
      const item = editing ? await api.team.update(start._id, body) : await api.team.create(body);
      onSaved(item, editing);
    } catch (err) {
      if (!sessionEnded(err)) setErrors({ ...(err.fields || {}), form: err.message });
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} noValidate className="mb-6 border bg-surface p-6 max-sm:p-4">
      <h2 className="mb-1 text-[1.15rem]">{editing ? `Edit ${start.name}` : 'Add a person'}</h2>
      <p className="mt-0 mb-5 text-sm text-muted">Shown in the leadership row on the About page.</p>
      {errors.form && <p role="alert" className="mt-0 mb-4 text-sm text-brand-red">{errors.form}</p>}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-6 max-md:grid-cols-1">
        <div className="grid gap-4">
          <label className="block"><Label error={errors.name}>Name</Label><input value={form.name} onChange={setField('name')} maxLength={80} className={inputClass} placeholder="e.g. Sanjeev Kumar" /></label>
          <label className="block"><Label hint="shown under the name">Role</Label><input value={form.role} onChange={setField('role')} maxLength={80} className={inputClass} placeholder="e.g. CRO" /></label>
          <label className="block">
            <Label hint={`${form.bio.length}/${BIO_MAX}`}>About</Label>
            <textarea rows={4} value={form.bio} onChange={setField('bio')} maxLength={BIO_MAX} className={inputClass} placeholder="Education, experience, what they lead…" />
          </label>
        </div>
        <ImageField
          label="Photo"
          kind="team"
          hint="Portrait, about 9:16 (e.g. 900 × 1600). JPG, PNG or WebP, up to 5 MB"
          value={form.image}
          onChange={(image) => setForm((f) => ({ ...f, image }))}
          error={errors.image}
          onError={(m) => setErrors((x) => ({ ...x, image: m }))}
        />
      </div>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <button type="submit" disabled={busy} className={btnPrimary}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add to team'}</button>
        <button type="button" onClick={() => onCancel(!same(form, start))} className={btnGhost}>Cancel</button>
      </div>
    </form>
  );
}

export function AdminTeam() {
  const { sessionEnded } = useAdmin();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState({ kind: '', text: '' });
  const [editing, setEditing] = useState(null); // null = closed, {} = new, a member = editing it
  const [confirming, setConfirming] = useState(null);
  const [working, setWorking] = useState(false);
  const clearNote = useCallback(() => setNote({ kind: '', text: '' }), []);

  const load = useCallback(() => api.team.list().then(setItems).catch((e) => !sessionEnded(e) && setError(e.message)), [sessionEnded]);
  useEffect(() => { document.title = 'Team · Admin'; load(); }, [load]);

  const fail = (e) => { if (!sessionEnded(e)) setNote({ kind: 'error', text: e.message }); };
  const open = (m) => { clearNote(); setConfirming(null); setEditing(m ? { ...blank, ...m } : { ...blank }); window.scrollTo({ top: 0 }); };
  const close = (dirty) => { if (!dirty || window.confirm('You have unsaved changes. Discard them?')) setEditing(null); };
  const saved = (item, wasEditing) => {
    setEditing(null);
    setNote({ kind: 'ok', text: wasEditing ? `${item.name} was updated. The About page shows it now.` : `${item.name} was added to the About page.` });
    load();
  };
  const move = async (i, dir) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next); setWorking(true); clearNote();
    try { setItems(await api.team.reorder(next.map((m) => m._id))); } catch (e) { fail(e); load(); } finally { setWorking(false); }
  };
  const remove = async (m) => {
    setWorking(true); clearNote();
    try { await api.team.remove(m._id); setConfirming(null); setNote({ kind: 'ok', text: `${m.name} was removed from the About page.` }); await load(); } catch (e) { fail(e); } finally { setWorking(false); }
  };

  return (
    <>
      <PageHead title="Team" sub={items ? `${items.length} ${items.length === 1 ? 'person' : 'people'} in the leadership row on the About page, in this order.` : ' '}
        onBack={(e) => { if (editing && !window.confirm('You have unsaved changes. Leave without saving?')) e.preventDefault(); }}>
        {!editing && <button type="button" onClick={() => open(null)} className={btnPrimary}>+ Add person</button>}
      </PageHead>
      <Notice note={note.text ? note : error ? { kind: 'error', text: error } : null} onClear={clearNote} />

      {editing && <MemberForm key={editing._id || 'new'} start={editing} onSaved={saved} onCancel={close} />}

      {!items ? <AdminListSkel /> : items.length === 0 ? (
        <div className="border bg-surface px-6 py-12 text-center text-muted">No one yet. The About page shows the built-in team until someone is added here.</div>
      ) : (
        <ol className="m-0 grid list-none gap-3 p-0">
          {items.map((m, i) => (
            <li key={m._id} className={cn('flex items-center gap-4 border bg-surface p-3 pr-4 max-sm:flex-wrap', editing?._id === m._id && 'border-brand-cyan')}>
              <span className="w-6 shrink-0 text-center font-mono text-sm text-muted">{i + 1}</span>
              <img src={optimize(m.image, 120)} alt="" loading="lazy" className="h-20 w-[45px] shrink-0 border bg-surface-alt object-cover object-top" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-heading">{m.name}</span>
                <span className="block font-mono text-[11px] tracking-[.12em] text-muted uppercase">{m.role || '—'}</span>
                {m.bio && <span className="mt-1 line-clamp-2 block text-sm text-muted">{m.bio}</span>}
              </span>
              <div className="flex flex-wrap justify-end gap-2 max-sm:w-full max-sm:justify-start">
                <button type="button" disabled={working || i === 0} onClick={() => move(i, -1)} aria-label={`Move ${m.name} up`} className={cn(btnGhost, 'px-3')}>↑</button>
                <button type="button" disabled={working || i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${m.name} down`} className={cn(btnGhost, 'px-3')}>↓</button>
                <button type="button" onClick={() => open(m)} className={btnGhost}>Edit</button>
                {confirming === m._id ? (
                  <>
                    <button type="button" disabled={working} onClick={() => remove(m)} className={cn(btn, 'border-brand-red bg-brand-red text-white')}>Yes, remove</button>
                    <button type="button" onClick={() => setConfirming(null)} className={btnGhost}>Keep</button>
                  </>
                ) : <button type="button" onClick={() => setConfirming(m._id)} className={btnDanger} aria-label={`Remove ${m.name}`}>Remove</button>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
