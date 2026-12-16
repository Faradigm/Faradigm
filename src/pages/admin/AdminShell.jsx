import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { admin as api, ApiError } from '../../lib/api.js';
import { ADMIN_BASE } from '../../lib/admin.js';
import { cn } from '../../lib/env.js';
import logo from '../../assets/logo-small.webp';
import { AdminFrameSkel, AdminLoginSkel } from '../../components/ui/Skeleton.jsx';

const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);
// True when the previous history entry is an admin page, so "Back" can step back to it
const BackContext = createContext(false);

export const inputClass =
  'w-full rounded-control border border-line-control bg-surface px-3.5 py-2.5 text-[15px] text-ink placeholder:text-muted focus:border-focus focus:outline-2 focus:outline-offset-0 focus:outline-focus';
export const btn = 'inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-control border-2 px-4 font-sans text-sm font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60';
export const btnPrimary = `${btn} border-action bg-action text-surface hover:border-action-hover hover:bg-action-hover`;
export const btnGhost = `${btn} border-line-control bg-transparent text-heading hover:bg-surface-highlight`;
export const btnDanger = `${btn} border-brand-red bg-transparent text-brand-red hover:bg-red-100`;

/** Root of every admin route: keeps search engines out and checks once whether there is a session. */
export function AdminRoot() {
  const [state, setState] = useState({ status: 'checking', admin: null });

  useEffect(() => {
    // One robots tag, switched to noindex (a second tag next to the site's "index, follow" reads as a conflict)
    let meta = document.head.querySelector('meta[name="robots"]');
    const added = !meta;
    if (added) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    const prev = meta.content;
    meta.content = 'noindex, nofollow';
    return () => (added ? meta.remove() : (meta.content = prev));
  }, []);

  useEffect(() => {
    api.me().then((a) => setState({ status: 'in', admin: a })).catch(() => setState({ status: 'out', admin: null }));
  }, []);

  // Any 401 from a call means the session ended: send the user back to the login
  const sessionEnded = useCallback((err) => {
    if (err instanceof ApiError && err.status === 401) { setState({ status: 'out', admin: null }); return true; }
    return false;
  }, []);

  return <AdminContext.Provider value={{ ...state, setState, sessionEnded }}><Outlet /></AdminContext.Provider>;
}

/** Everything except the login page needs a session. */
export function AdminGuard() {
  const { status, admin, setState } = useAdmin();
  const navigate = useNavigate();
  if (status === 'checking') return <AdminFrameSkel />;
  if (status === 'out') return <Navigate to={`${ADMIN_BASE}/login`} replace />;

  const signOut = async () => {
    await api.logout().catch(() => {});
    setState({ status: 'out', admin: null });
    navigate(`${ADMIN_BASE}/login`, { replace: true });
  };
  return <AdminFrame admin={admin} signOut={signOut} />;
}

const NAV = [
  { to: '', label: 'Dashboard', end: true, icon: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z' },
  { to: '/products', label: 'Products', end: true, icon: 'M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10' },
  { to: '/products/new', label: 'Add product', end: true, icon: 'M12 5v14M5 12h14' },
  { to: '/analytics', label: 'Analytics', end: true, icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
  { to: '/team', label: 'Team', end: true, icon: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M16 3.5a4 4 0 010 7M22 21a7 7 0 00-4.5-6.5' },
  { to: '/testimonials', label: 'Testimonials', end: true, icon: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5' },
  // 15 Dec 2026: requests to open the Defence pages (AdminDefence.jsx); the badge counts the ones waiting
  { to: '/defence-access', label: 'Defence access', end: true, icon: 'M12 3l8 3v6c0 5-3.4 8.3-8 9-4.6-.7-8-4-8-9V6zM9 12l2 2 4-4', badge: 'defence' },
  { to: '/account', label: 'Account', end: true, icon: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0' },
];
/**
 * The Faradigm logo on a white plate (its navy lettering would vanish on the dark sidebar), with an
 * "Admin" tag. Same file the public header uses, so it is usually already cached.
 */
function AdminBrand({ compact = false }) {
  return (
    <Link to={ADMIN_BASE} aria-label="Faradigm admin dashboard" className={cn('group flex items-center', compact ? 'gap-2.5' : 'flex-col items-stretch gap-2')}>
      <span className={cn('flex items-center justify-center rounded-control bg-white ring-brand-cyan ring-offset-2 ring-offset-brand-navy-deep transition-shadow group-hover:ring-2 group-focus-visible:ring-2', compact ? 'h-9 px-2' : 'h-[60px] px-3')}>
        <img src={logo} alt="Faradigm®" width="480" height="98" decoding="async" className={cn('w-auto', compact ? 'h-5' : 'h-7')} />
      </span>
      <span className={cn('font-mono text-[10.5px] font-medium tracking-[.2em] text-brand-cyan uppercase', !compact && 'text-center')}>{compact ? 'Admin' : 'Admin panel'}</span>
    </Link>
  );
}

const Icon = ({ d, className }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-[18px] shrink-0 fill-none stroke-current stroke-[1.8]', className)} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

/** Sidebar on desktop; on phones a top bar whose menu button opens the same links. */
function AdminFrame({ admin, signOut }) {
  const [open, setOpen] = useState(false);
  const { pathname, key } = useLocation();
  const navType = useNavigationType();
  // The admin pages visited in this tab, oldest first, kept in step with the browser history
  const trail = useRef([]);
  const seen = useRef(null);
  if (seen.current !== key) {
    seen.current = key;
    const t = trail.current;
    if (navType === 'PUSH') t.push(key);
    else if (navType === 'REPLACE' && t.length) t[t.length - 1] = key;
    else {
      const at = t.lastIndexOf(key);
      trail.current = at >= 0 ? t.slice(0, at + 1) : [key]; // back/forward, or a fresh load
    }
  }
  useEffect(() => setOpen(false), [pathname]); // close the phone menu after navigating
  // Defence access requests waiting for a decision: counted on each admin page and after every decision
  const [waiting, setWaiting] = useState(0);
  useEffect(() => {
    let live = true;
    const count = () => api.defenceAccess.counts().then((c) => live && setWaiting(c.pending || 0)).catch(() => {});
    count();
    window.addEventListener('faradigm:defence-access', count);
    return () => { live = false; window.removeEventListener('faradigm:defence-access', count); };
  }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  // The public site clips sideways overflow on <body>, which turns it into its own scroll box and stops
  // anything position:sticky from sticking. The admin has no such overflow, so switch that off here.
  useEffect(() => {
    document.documentElement.classList.add('admin-page');
    return () => document.documentElement.classList.remove('admin-page');
  }, []);

  const link = ({ isActive }) =>
    cn('flex items-center gap-3 rounded-control px-3 py-2.5 text-[15px] font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white', isActive && 'bg-white/15 text-white');

  const nav = (
    <>
      <nav aria-label="Admin" className="grid gap-1">
        {NAV.map((n) => (
          <NavLink key={n.label} to={`${ADMIN_BASE}${n.to}`} end={n.end} className={link}>
            <Icon d={n.icon} />{n.label}
            {n.badge === 'defence' && waiting > 0 && (
              <span className="ml-auto rounded-full bg-brand-red px-2 py-px font-mono text-xs font-semibold text-white" aria-label={`${waiting} waiting`}>{waiting}</span>
            )}
          </NavLink>
        ))}
        <a href="/" target="_blank" rel="noopener" className={link({ isActive: false })}>
          <Icon d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />View site
        </a>
      </nav>
      <div className="mt-auto border-t border-white/15 pt-4">
        <p className="mb-3 flex items-center gap-2.5 px-1 text-sm text-white/80">
          <span className="grid size-8 place-items-center rounded-full bg-brand-cyan font-semibold text-white uppercase">{admin?.username?.[0] || '?'}</span>
          <span className="min-w-0 truncate">{admin?.username}</span>
        </p>
        <button type="button" onClick={signOut} className="flex w-full cursor-pointer items-center gap-3 rounded-control px-3 py-2.5 text-[15px] font-medium text-white/70 hover:bg-white/10 hover:text-white">
          <Icon d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11" />Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-surface-alt lg:pl-[240px]">
      {/* Fixed to the window, so it never scrolls with the page; scrolls on its own if the window is very short */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] flex-col gap-8 overflow-y-auto overscroll-contain bg-brand-navy-deep px-4 py-6 lg:flex">
        <AdminBrand />
        {nav}
      </aside>
      <header className="sticky top-0 z-30 bg-brand-navy-deep lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <AdminBrand compact />
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="admin-menu" className="grid size-10 cursor-pointer place-items-center rounded-control text-white hover:bg-white/10">
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <Icon d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} className="size-6" />
          </button>
        </div>
        {open && <div id="admin-menu" className="flex max-h-[calc(100dvh-64px)] flex-col gap-4 overflow-y-auto overscroll-contain border-t border-white/15 px-4 pt-3 pb-5">{nav}</div>}
      </header>
      <main className="min-w-0 px-8 py-8 max-lg:px-5 max-sm:px-4 max-sm:py-6">
        <div className="mx-auto max-w-[1180px]"><BackContext.Provider value={trail.current.length > 1}><Outlet /></BackContext.Provider></div>
      </main>
    </div>
  );
}

/** Success / error line used across the admin. Success messages fade out on their own. */
export function Notice({ note, onClear }) {
  useEffect(() => {
    if (note?.kind !== 'ok' || !onClear) return undefined;
    const t = setTimeout(onClear, 6000);
    return () => clearTimeout(t);
  }, [note, onClear]);
  if (!note?.text) return null;
  return (
    <p role={note.kind === 'error' ? 'alert' : 'status'} className={cn('mb-5 flex items-start justify-between gap-3 border-l-4 px-3 py-2.5 text-sm text-ink', note.kind === 'error' ? 'border-brand-red bg-red-100' : 'border-[#1FB978] bg-[#E3F7EE]')}>
      <span>{note.text}</span>
      {onClear && <button type="button" onClick={onClear} aria-label="Dismiss" className="cursor-pointer px-1 text-muted hover:text-ink">✕</button>}
    </p>
  );
}

/** One level up, for when there is no earlier admin page to step back to: product -> Products -> Dashboard. */
const parentOf = (pathname) => {
  const rest = pathname.slice(ADMIN_BASE.length).replace(/\/+$/, '');
  if (!rest) return null;
  return /^\/products\/.+/.test(rest) ? `${ADMIN_BASE}/products` : ADMIN_BASE;
};

/** Goes back to the admin page you came from, else one level up. onBack can cancel it (e.preventDefault()). */
function BackLink({ onBack }) {
  const canStepBack = useContext(BackContext);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const parent = parentOf(pathname);
  if (!canStepBack && !parent) return null;
  const go = (e) => {
    onBack?.(e);
    if (e.defaultPrevented) return;
    if (canStepBack) navigate(-1);
    else navigate(parent, { replace: true }); // replace, so the next Back keeps going up instead of returning here
  };
  return (
    <button type="button" onClick={go} className="mb-2 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-link hover:underline">
      <span aria-hidden="true">←</span> Back
    </button>
  );
}

/** Page title row shared by every admin page. */
export function PageHead({ title, sub, onBack, children }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <BackLink onBack={onBack} />
        <h1 className="text-[clamp(1.5rem,3vw,1.9rem)] leading-tight">{title}</h1>
        {sub && <p className="mt-1 mb-0 text-[15px] text-muted">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  );
}

/** The hidden login: username, email and password. On success it goes to the dashboard. */
export function AdminLogin() {
  const { status, setState } = useAdmin();
  const navigate = useNavigate();
  const [values, setValues] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => { document.title = 'Sign in'; }, []);
  if (status === 'checking') return <AdminLoginSkel />;
  if (status === 'in') return <Navigate to={ADMIN_BASE} replace />;

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const a = await api.login(values);
      setState({ status: 'in', admin: a });
      navigate(ADMIN_BASE, { replace: true });
    } catch (err) {
      setError(err.message);
      setValues((v) => ({ ...v, password: '' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-surface-alt px-4">
      <form onSubmit={onSubmit} className="reg w-full max-w-[420px] border bg-surface p-8">
        <img src={logo} alt="Faradigm®" width="480" height="98" className="mb-6 h-8 w-auto" />
        <h1 className="mb-1 text-[1.6rem]">Admin sign in</h1>
        <p className="mb-6 text-sm text-muted">Enter your username, email and password.</p>
        {['username', 'email'].map((name) => (
          <label key={name} className="mb-4 block text-sm font-semibold text-ink">
            <span className="mb-1.5 block capitalize">{name}</span>
            <input name={name} type={name === 'email' ? 'email' : 'text'} autoComplete={name} required value={values[name]} onChange={onChange} className={inputClass} />
          </label>
        ))}
        <label className="mb-2 block text-sm font-semibold text-ink">
          <span className="mb-1.5 block">Password</span>
          <input name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required value={values.password} onChange={onChange} className={inputClass} />
        </label>
        <label className="mb-5 flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password
        </label>
        {error && <p role="alert" className="mb-4 border-l-4 border-brand-red bg-red-100 px-3 py-2 text-sm text-ink">{error}</p>}
        <button type="submit" disabled={busy} className={cn(btnPrimary, 'w-full')}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <span className="mk tl" aria-hidden="true" /><span className="mk tr" aria-hidden="true" /><span className="mk bl" aria-hidden="true" /><span className="mk br" aria-hidden="true" />
      </form>
    </main>
  );
}

/**
 * The signed-in admin's own account: change the username, email and/or password. The server saves it
 * to the database and signs out every other session; the current password is always required.
 */
export function AdminAccount() {
  const { admin, setState, sessionEnded } = useAdmin();
  const blank = { username: admin?.username || '', email: admin?.email || '', newPassword: '', confirm: '', currentPassword: '' };
  const [values, setValues] = useState(blank);
  const [fields, setFields] = useState({});
  const [message, setMessage] = useState(null); // { ok, text }
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => { document.title = 'Account · Admin'; }, []);

  const onChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setFields((f) => ({ ...f, [e.target.name]: undefined }));
  };
  const unchanged = values.username.trim().toLowerCase() === admin?.username && values.email.trim().toLowerCase() === admin?.email && !values.newPassword;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setMessage(null);
    if (values.newPassword !== values.confirm) {
      setFields({ confirm: 'The two new passwords do not match.' });
      return;
    }
    setBusy(true);
    try {
      const { confirm, ...body } = values; // eslint-disable-line no-unused-vars
      const a = await api.updateAccount(body);
      setState({ status: 'in', admin: a });
      setValues({ ...blank, username: a.username, email: a.email });
      setFields({});
      setMessage({ ok: true, text: `Saved. Other signed-in sessions have been signed out.${body.newPassword ? ' Use your new password next time you sign in.' : ''}` });
    } catch (err) {
      if (sessionEnded(err)) return;
      setFields(err.fields || {});
      setMessage({ ok: false, text: err.message });
      setValues((v) => ({ ...v, currentPassword: '' }));
    } finally {
      setBusy(false);
    }
  };

  const field = (name, label, props = {}, hint) => (
    <label className="mb-5 block text-sm font-semibold text-ink">
      <span className="mb-1.5 block">{label}</span>
      <input name={name} value={values[name]} onChange={onChange} aria-invalid={Boolean(fields[name])} className={cn(inputClass, fields[name] && 'border-brand-red')} {...props} />
      {fields[name] ? <span className="mt-1.5 block text-[13px] font-normal text-brand-red">{fields[name]}</span> : hint && <span className="mt-1.5 block text-[13px] font-normal text-muted">{hint}</span>}
    </label>
  );
  const pw = show ? 'text' : 'password';

  return (
    <div className="max-w-[560px]">
      <PageHead title="Account" sub="Change the details you sign in with. Saving signs out every other session." />
      <form onSubmit={onSubmit} noValidate className="reg border bg-surface p-8 max-sm:p-5">
        <h2 className="mb-5 font-mono text-xs font-medium tracking-[.16em] text-muted uppercase">Sign-in details</h2>
        {field('username', 'Username', { autoComplete: 'username', required: true, maxLength: 60 }, 'Letters, numbers, dot, dash or underscore. 3–60 characters.')}
        {field('email', 'Email', { type: 'email', autoComplete: 'email', required: true, maxLength: 254 })}

        <h2 className="mt-8 mb-5 border-t pt-6 font-mono text-xs font-medium tracking-[.16em] text-muted uppercase">New password <span className="normal-case tracking-normal">(leave blank to keep the current one)</span></h2>
        {field('newPassword', 'New password', { type: pw, autoComplete: 'new-password', maxLength: 128 }, 'At least 10 characters.')}
        {field('confirm', 'Confirm new password', { type: pw, autoComplete: 'new-password', maxLength: 128 })}

        <h2 className="mt-8 mb-5 border-t pt-6 font-mono text-xs font-medium tracking-[.16em] text-muted uppercase">Confirm it's you</h2>
        {field('currentPassword', 'Current password', { type: pw, autoComplete: 'current-password', required: true }, 'Required for any change. 10 wrong attempts lock the account for 30 minutes.')}
        <label className="mb-6 flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show passwords
        </label>

        {message && (
          <p role={message.ok ? 'status' : 'alert'} className={cn('mb-5 border-l-4 px-3 py-2 text-sm text-ink', message.ok ? 'border-[#1FB978] bg-[#E3F7EE]' : 'border-brand-red bg-red-100')}>
            {message.text}
          </p>
        )}
        <button type="submit" disabled={busy || unchanged || !values.currentPassword} className={btnPrimary}>{busy ? 'Saving…' : 'Save changes'}</button>
        <span className="mk tl" aria-hidden="true" /><span className="mk tr" aria-hidden="true" /><span className="mk bl" aria-hidden="true" /><span className="mk br" aria-hidden="true" />
      </form>
    </div>
  );
}
