// Website analytics for the admin's Analytics page (server: routes/track.js). Public pages only.
// The browser keeps a random visitor id in local storage (no cookie) and a visit id for the tab session; page views,
// the time each page was actually in view, and a few actions (enquire, shortlist, PDF, video, WhatsApp, call, email)
// go to our own server in small batches. Nothing is sent to any third party. Browsers that ask not to be tracked
// (Global Privacy Control or Do Not Track) send nothing. Described in the Privacy Policy (pages/LegalPages.jsx).

const VID = 'faradigm:vid';
const SID = 'faradigm:sid';
const SESSION_GAP = 30 * 60 * 1000; // a new visit after 30 minutes away

const browser = typeof window !== 'undefined';
const optedOut = () => !browser || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1' || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent);

const newId = () => {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 24);
};
const store = (kind) => {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
};

/** This browser's visitor id (made on first use). Also sent with an enquiry, so the admin can see who sent it. */
export function visitorId() {
  if (optedOut()) return '';
  const s = store('local');
  let id = s?.getItem(VID);
  if (!/^[a-z0-9]{12,40}$/.test(id || '')) {
    id = newId();
    s?.setItem(VID, id);
  }
  return id;
}

function sessionId() {
  const s = store('session');
  let v = null;
  try { v = JSON.parse(s?.getItem(SID)); } catch { /* a fresh one below */ }
  const now = Date.now();
  const fresh = !v?.id || now - v.last > SESSION_GAP;
  const id = fresh ? newId() : v.id;
  s?.setItem(SID, JSON.stringify({ id, last: now }));
  return { id, fresh };
}

let queue = [];
let current = null; // { pid, path, shown: ms in view so far, since: when it last came into view (or 0 while hidden) }
let firstOfSession = null; // referrer + campaign, sent once with the visit's first batch
let timer = 0;

const inView = () => (current ? current.shown + (current.since ? Date.now() - current.since : 0) : 0);
const pushTime = () => {
  if (current && inView() > 500) queue.push({ t: 'time', pid: current.pid, ms: inView(), title: document.title.slice(0, 200) });
};

function flush() {
  clearTimeout(timer);
  if (!queue.length) return;
  const vid = visitorId();
  if (!vid) { queue = []; return; }
  const body = JSON.stringify({ vid, sid: sessionId().id, ...(firstOfSession || {}), events: queue.splice(0, 40) });
  firstOfSession = null;
  const blob = new Blob([body], { type: 'text/plain;charset=UTF-8' }); // a 'simple' type: every browser sends it
  if (!(navigator.sendBeacon && navigator.sendBeacon('/api/track', blob))) {
    fetch('/api/track', { method: 'POST', body, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, keepalive: true }).catch(() => {});
  }
  if (queue.length) flush();
}
const soon = (ms = 2000) => { clearTimeout(timer); timer = setTimeout(flush, ms); };

/** A page was opened (called on every route change). Closes the previous page's time first. */
export function trackPage(path) {
  if (optedOut() || path.startsWith('/admin')) return;
  pushTime();
  const { fresh } = sessionId();
  if (fresh) {
    const q = new URLSearchParams(location.search);
    const ref = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : '';
    const utm = { source: q.get('utm_source') || '', medium: q.get('utm_medium') || '', campaign: q.get('utm_campaign') || '' };
    firstOfSession = { ref, utm };
  }
  current = { pid: newId(), path, shown: 0, since: document.visibilityState === 'visible' ? Date.now() : 0 };
  // The title is set by the page a moment after the route changes, so the view is sent shortly after
  const pid = current.pid;
  setTimeout(() => {
    if (current?.pid === pid) queue.push({ t: 'view', pid, path, title: document.title.slice(0, 200) });
    soon(1500);
  }, 600);
}

/** Something the visitor did: 'enquire', 'shortlist', 'pdf', 'video', 'whatsapp', 'call', 'email', 'enquiry_sent'… */
export function track(name, label = '', product = '') {
  if (optedOut() || !current) return;
  queue.push({ t: 'action', name, label: String(label).slice(0, 200), product, path: current.path });
  soon();
}

// Links and videos anywhere on the public pages, caught in one place
function onClick(e) {
  const a = e.target.closest?.('a[href]');
  if (!a) return;
  const href = a.getAttribute('href') || '';
  const text = (a.textContent || '').trim().slice(0, 80);
  if (/wa\.me|whatsapp\.com/i.test(href)) track('whatsapp', text);
  else if (href.startsWith('tel:')) track('call', href.slice(4));
  else if (href.startsWith('mailto:')) track('email', href.slice(7).split('?')[0]);
  else if (/\.pdf($|\?)|drive\.google\.com|catalog/i.test(href)) track('pdf', text);
  else if (href.startsWith('/contact?product=')) {
    try { track('enquire', new URLSearchParams(href.split('?')[1]).get('product') || ''); } catch { /* ignore */ }
  }
}
function onPlay(e) {
  if (e.target instanceof HTMLVideoElement && e.target.controls) track('video', document.title);
}

let started = false;
/** Called once when the site starts. */
export function startTracking() {
  if (started || optedOut()) return;
  started = true;
  document.addEventListener('click', onClick, true);
  document.addEventListener('play', onPlay, true);
  document.addEventListener('visibilitychange', () => {
    if (!current) return;
    if (document.visibilityState === 'hidden') {
      if (current.since) { current.shown += Date.now() - current.since; current.since = 0; }
      pushTime();
      flush();
    } else {
      current.since = Date.now();
      sessionId(); // keeps the visit alive
    }
  });
  window.addEventListener('pagehide', () => { pushTime(); flush(); });
  // A running total every 30 s, so a crashed or killed tab still leaves most of its time behind
  setInterval(() => {
    if (current?.since && document.visibilityState === 'visible') { pushTime(); flush(); }
  }, 30000);
}
