import { lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/ui/Logo.jsx';
import { WideWrap } from '../components/ui/Layout.jsx';
import { ApiError, defenceAccessStatus, defencePlace, requestDefenceAccess } from '../lib/api.js';
import { visitorId } from '../lib/track.js';
import useSeo from '../lib/seo.js';
import { cn } from '../lib/env.js';

// The request form in front of the Defence pages (15 Dec 2026, on request). Every Defence address
// (/industries/defence/*) shows this first: the visitor gives their name, location, email, mobile number and why they
// want access (all required). The request goes to the admin (Admin → Defence access), who approves or rejects it.
// Only once it is approved does this browser download and show the Defence pages (DefencePage.jsx), so their words
// are not in the pre-rendered HTML or the main bundle. The browser keeps a random token that names its request
// (localStorage); the page asks the server about it on every visit, and every 20 s while it waits, so an approval opens
// the pages without a reload and a rejection (or a deleted request) closes them again.
const DefencePage = lazy(() => import('./DefencePage.jsx'));

const OLIVE = '#556B2F';
const INK = '#2B3310';
const BAND = '#F3F6E6';

const KEY = 'faradigm-defence-access';
const readSaved = () => {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    return v && typeof v.token === 'string' && ['pending', 'approved', 'rejected'].includes(v.status) ? v : null;
  } catch {
    return null;
  }
};
const save = (v) => {
  try {
    if (v) window.localStorage.setItem(KEY, JSON.stringify(v));
    else window.localStorage.removeItem(KEY);
  } catch { /* storage blocked: the request lasts for this visit only */ }
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?\d{7,15}$/;
const PURPOSE_MAX = 1000;
// The same rules as the server (server/src/routes/defenceAccess.js); every field is required
const FIELDS = {
  name: { label: 'Full name', check: (v) => v.length >= 2 || 'Please enter your full name.' },
  // 15 Dec 2026, on request: the location can't be typed; it comes only from the visitor's device (allowed in the browser)
  location: { label: 'Location', check: () => true },
  email: { label: 'Email address', check: (v) => EMAIL_RE.test(v) || 'Please enter a valid email address.' },
  phone: { label: 'Mobile number', check: (v) => PHONE_RE.test(v.replace(/[\s().-]/g, '')) || 'Please enter a valid mobile number.' },
  purpose: { label: 'Purpose of access', check: (v) => v.length >= 10 || 'Please tell us why you would like access (at least 10 characters).' },
};
const empty = { name: '', location: '', email: '', phone: '', purpose: '' };
const problemWith = (name, value) => {
  const v = value.trim();
  if (!v) return 'This field is required.';
  const ok = FIELDS[name].check(v);
  return ok === true ? '' : ok;
};

const input =
  'block w-full border bg-white px-3.5 py-3 text-base text-ink placeholder:text-muted/70 focus:border-[#556B2F] focus:outline-2 focus:outline-offset-0 focus:outline-[#556B2F]';
const button = 'inline-flex min-h-12 cursor-pointer items-center justify-center px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#3F5022] disabled:cursor-wait disabled:opacity-70 max-sm:w-full';
const eyebrow = 'm-0 font-mono text-[11.5px] font-medium tracking-[.14em] uppercase';
const heading = 'mt-2 mb-3 font-display text-[clamp(1.6rem,2.6vw,2.1rem)] leading-[1.15] font-extrabold italic';

function Field({ name, value, error, onChange, textarea = false, aside, note, className, ...props }) {
  const Control = textarea ? 'textarea' : 'input';
  const id = `da-${name}`;
  return (
    <div className="mb-4 min-w-0">
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm font-semibold" style={{ color: INK }}>
        <label htmlFor={id}>{FIELDS[name].label} <span aria-hidden="true" className="text-brand-red">*</span></label>
        {textarea && <span className="font-normal text-muted">{value.length}/{PURPOSE_MAX}</span>}
        {aside}
      </div>
      <Control
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        required
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        className={cn(input, error ? 'border-brand-red' : 'border-[#CDD3B4]', textarea && 'min-h-[130px] resize-y', className)}
        {...props}
      />
      {error && <p id={`${id}-err`} className="mt-1.5 mb-0 text-[13px] text-brand-red">{error}</p>}
      {note}
    </div>
  );
}

// Phones answer from GPS. Laptops and desktops have none: they answer from nearby Wi-Fi networks (Windows / Mac
// Location services), where asking for high accuracy can time out. So a failed precise attempt (anything but
// "blocked") tries once more without it, allowing a reading up to 10 minutes old.
function locateTwice(onOk, onFail, opts) {
  navigator.geolocation.getCurrentPosition(onOk, (err) => {
    if (err.code === 1) { onFail(err); return; }
    navigator.geolocation.getCurrentPosition(onOk, onFail, { enableHighAccuracy: false, timeout: 20000, maximumAge: 600000 });
  }, opts);
}

const distance = (m) => (m < 1000 ? `${Math.max(1, Math.round(m))} m` : `${(m / 1000).toFixed(1)} km`);
const clockZone = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; }
};

/** The form: all five fields required, checked here and again on the server. */
function RequestForm({ onSent }) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState('');
  // The device's location (15 Dec 2026): shared only if the visitor presses "Use my location" and allows it. It fills
  // the Location field, which they can still edit, or they type their location instead. The server compares it with
  // their connection's location for the admin (a likely VPN is flagged there, not here).
  const [gps, setGps] = useState(null);
  const [loc, setLoc] = useState({ kind: '', text: '' }); // busy | ok | error
  const form = useRef(null);
  const asked = useRef(false);

  const useMyLocation = () => {
    if (!('geolocation' in navigator)) { setLoc({ kind: 'error', text: 'This browser can’t share its location. Please type your location.' }); return; }
    setLoc({ kind: 'busy', text: 'Finding your location…' });
    locateTwice(
      async (pos) => {
        const g = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy || 0) };
        setGps(g);
        try {
          const { place } = await defencePlace(g.lat, g.lng);
          setValues((v) => ({ ...v, location: place.slice(0, 120) }));
          setErrors((er) => ({ ...er, location: '' }));
          setLoc({ kind: 'ok', text: `Filled in from your device (accurate to about ${distance(g.accuracy)}). You can edit it.` });
        } catch {
          // The place name service is down: the coordinates still count (the server looks the place up again)
          setValues((v) => ({ ...v, location: `${g.lat.toFixed(4)}, ${g.lng.toFixed(4)}` }));
          setErrors((er) => ({ ...er, location: '' }));
          setLoc({ kind: 'ok', text: `Your device location was found (accurate to about ${distance(g.accuracy)}).` });
        }
      },
      (err) => {
        setGps(null);
        setValues((v) => ({ ...v, location: '' }));
        setLoc({
          kind: 'error',
          text: err.code === 1
            ? 'Location is blocked. It is required. In your browser, click the lock icon next to the web address and set Location to Allow. On a laptop, also turn on Location in Windows (Settings → Privacy & security → Location → Location services) or on a Mac (System Settings → Privacy & Security → Location Services). On a phone, turn on Location. Then press “Allow location” again.'
            : 'Your device couldn’t find its location. On a laptop: turn on Location (Windows: Settings → Privacy & security → Location, with “Let desktop apps access your location” on; Mac: System Settings → Privacy & Security → Location Services, on for your browser) and connect to Wi-Fi. On a phone: turn on Location. Then press “Allow location” again.',
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  // The browser asks "Allow this site to know your location?" as soon as the form opens
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    useMyLocation();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onChange = (e) => {
    const { name, value } = e.target;
    if (name === 'location') return; // filled from the device only
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => (er[name] ? { ...er, [name]: '' } : er));
  };
  const onBlur = (e) => {
    const { name, value } = e.target;
    if (value.trim()) setErrors((er) => ({ ...er, [name]: problemWith(name, value) }));
  };
  const focusFirst = (found) => {
    const first = Object.keys(FIELDS).find((k) => found[k]);
    if (first) form.current?.querySelector(`[name="${first}"]`)?.focus();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setFailure('');
    const found = Object.fromEntries(Object.keys(FIELDS).map((k) => [k, k === 'location' ? (gps ? '' : 'Please allow your location. It is required.') : problemWith(k, values[k])]));
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      focusFirst(found);
      return;
    }
    setSending(true);
    try {
      const { token, status } = await requestDefenceAccess({ ...values, ...(gps ? { gps } : {}), tz: clockZone(), vid: visitorId() });
      onSent({ token, status, name: values.name.trim() });
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields);
        focusFirst(err.fields);
      }
      setFailure(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const field = (name, props) => <Field name={name} value={values[name]} error={errors[name]} onChange={onChange} onBlur={onBlur} {...props} />;
  return (
    <form ref={form} onSubmit={onSubmit} noValidate aria-describedby="da-note">
      <div className="grid grid-cols-2 gap-x-4 max-sm:grid-cols-1">
        {field('name', { autoComplete: 'name', maxLength: 120 })}
        {field('location', {
          readOnly: true,
          tabIndex: -1,
          placeholder: 'Allow your location to fill this in',
          className: 'cursor-not-allowed bg-[#F3F6E6]',
          aside: (
            <button type="button" onClick={useMyLocation} disabled={loc.kind === 'busy'} className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-semibold underline-offset-2 hover:underline disabled:cursor-wait disabled:opacity-60" style={{ color: OLIVE }}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-none stroke-current stroke-2"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
              {loc.kind === 'busy' ? 'Finding…' : gps ? 'Update location' : 'Allow location'}
            </button>
          ),
          note: loc.text ? <p role="status" className={cn('mt-1.5 mb-0 text-[13px]', loc.kind === 'error' ? 'text-brand-red' : 'text-muted')}>{loc.text}</p> : null,
        })}
        {field('email', { type: 'email', autoComplete: 'email', inputMode: 'email', maxLength: 254 })}
        {field('phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', maxLength: 30, placeholder: '+91 98765 43210' })}
      </div>
      {field('purpose', { textarea: true, maxLength: PURPOSE_MAX, rows: 5 })}
      {failure && <p role="alert" className="mt-0 mb-4 border-l-4 border-brand-red bg-red-100 px-3 py-2 text-sm text-ink">{failure}</p>}
      <button type="submit" disabled={sending} className={button} style={{ background: OLIVE }}>{sending ? 'Sending…' : 'Submit request'}</button>
    </form>
  );
}

/** Everything a visitor sees until their request is approved: the form, then "waiting" or "not approved". */
function GateScreen({ access, onSent, onCheck, checking, checked }) {
  // The Defence pages' own title and description (DefencePage.jsx SEO.home), so search results read as before. Every
  // Defence address shows this same form until approval, so all of them name /industries/defence as the one page to
  // index (19 Dec 2026; their views are left out of the sitemap too, server/src/routes/sitemap.js)
  useSeo({
    title: 'Defence: Power for Defence Applications',
    description: 'Keeping those who defend the nation, always one step ahead of ready. Rugged FaraDigm power equipment that starts in freezing cold and never loses supply.',
    crumb: 'Defence',
    image: '/og/defence.jpg',
    canonical: '/industries/defence',
  });
  const status = access?.status;
  return (
    <div className="flex min-h-screen flex-col" style={{ background: BAND }}>
      <header className="border-b-2 bg-white" style={{ borderColor: OLIVE }}>
        <WideWrap className="flex h-[72px] items-center justify-between gap-4">
          <Logo priority />
          <span className={eyebrow} style={{ color: OLIVE }}>Defence</span>
        </WideWrap>
      </header>
      <div className="flex flex-1 items-start justify-center px-[clamp(18px,3.5vw,64px)] py-[clamp(32px,6vw,80px)]">
        <section aria-labelledby="da-title" className="w-full max-w-[640px] border-t-[3px] bg-white p-[clamp(22px,3vw,40px)]" style={{ borderColor: OLIVE }}>
          <p className={eyebrow} style={{ color: OLIVE }}>Defence · Access</p>
          {!status && (
            <>
              <h1 id="da-title" className={heading} style={{ color: INK }}>Request access</h1>
              <p id="da-note" className="mt-0 mb-6 text-[15px] leading-[1.6] text-muted">
                The Defence pages open once our team approves your request. All fields are required. Your location is taken from your device: please allow it when your browser asks.
              </p>
              <RequestForm onSent={onSent} />
            </>
          )}
          {status === 'pending' && (
            <>
              <h1 id="da-title" className={heading} style={{ color: INK }}>Request sent</h1>
              <p className="mt-0 mb-6 text-[15px] leading-[1.6] text-muted">
                {access.name ? `Thank you, ${access.name}. ` : 'Thank you. '}
                Our team will review your request. Once it is approved, the Defence pages open here on their own; you can also come back to this page later in this browser.
              </p>
              <button type="button" onClick={onCheck} disabled={checking} className={button} style={{ background: OLIVE }}>{checking ? 'Checking…' : 'Check again'}</button>
              <p role="status" className="mt-3 mb-0 min-h-[1.4em] text-sm text-muted">{checked && !checking ? 'Still waiting for approval.' : ''}</p>
            </>
          )}
          {status === 'rejected' && (
            <>
              <h1 id="da-title" className={heading} style={{ color: INK }}>Request not approved</h1>
              <p className="mt-0 mb-6 text-[15px] leading-[1.6] text-muted">
                Your request to view the Defence pages was not approved. If you think this is a mistake, please contact us.
              </p>
              <Link to="/contact" className={button} style={{ background: OLIVE }}>Contact us</Link>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function DefenceGate() {
  // No window while the build pre-renders the page: it gets the form, never the Defence pages
  const [access, setAccess] = useState(() => (typeof window === 'undefined' ? null : readSaved()));
  const [checking, setChecking] = useState(false);
  const [checked, setChecked] = useState(false);
  const token = access?.token;

  const remember = useCallback((next) => { save(next); setAccess(next); }, []);

  const check = useCallback(async (manual = false) => {
    if (!token) return;
    if (manual) { setChecking(true); setChecked(false); }
    try {
      const status = await defenceAccessStatus(token);
      setAccess((a) => {
        if (!a || a.token !== token || a.status === status) return a;
        const next = { ...a, status };
        save(next);
        return next;
      });
    } catch (err) {
      // The request was deleted in the admin: back to the form. Offline or a server hiccup: keep what we had
      if (err instanceof ApiError && err.status === 404) remember(null);
    } finally {
      if (manual) { setChecking(false); setChecked(true); }
    }
  }, [token, remember]);

  // Ask on every visit; while the request waits, again every 20 s and whenever the visitor comes back to the tab
  const waiting = access?.status === 'pending';
  useEffect(() => {
    if (!token) return undefined;
    check();
    if (!waiting) return undefined;
    const t = setInterval(() => document.visibilityState === 'visible' && check(), 20000);
    const onShow = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onShow);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onShow); };
  }, [token, waiting, check]);

  if (access?.status === 'approved') return <DefencePage />;
  return <GateScreen access={access} onSent={remember} onCheck={() => check(true)} checking={checking} checked={checked} />;
}
