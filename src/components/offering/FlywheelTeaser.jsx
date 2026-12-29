import { useEffect, useRef, useState } from 'react';
import Button from '../ui/Button.jsx';
import Rail from '../ui/Rail.jsx';
import { WideWrap, titleClass } from '../ui/Layout.jsx';
import { ApiError, submitEnquiry } from '../../lib/api.js';
import { track, visitorId } from '../../lib/track.js';
import { cn } from '../../lib/env.js';

// Offerings · Flywheel (19 Nov 2026), the team's teaser copy. There are no Flywheel products yet: the Offerings page
// shows this in place of the product list when the Flywheel tile is picked (/products?type=fw).
// "Get early access" asks for an email and sends it as an enquiry (the same /api/contact the Contact form uses), so the
// sign-ups reach the team's enquiries, named "Flywheel early access".

const LOCKED = [
  { n: '01', title: 'OXTO*** #1', line: 'Built to get things moving.', note: 'Details soon.' },
  { n: '02', title: 'OXTO*** #2', line: 'Built to keep them moving.', note: 'Stay close.' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Lock = ({ className }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="3" y="7" width="10" height="7.5" rx="1.2" />
    <path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2" />
  </svg>
);

/** "Get early access": the button, then (on click) the email field and send. */
function EarlyAccess() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState('');
  const field = useRef(null);

  useEffect(() => { if (open) field.current?.focus(); }, [open]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const value = email.trim();
    if (!EMAIL_RE.test(value) || value.length > 254) {
      setError('Please enter a valid email address.');
      field.current?.focus();
      return;
    }
    setSending(true);
    setError('');
    try {
      await submitEnquiry({
        name: 'Flywheel early access',
        email: value,
        message: 'Early access request for the Flywheel (OXTO) offerings, from the Offerings page.',
        vid: visitorId() || undefined,
      });
      track('flywheel_early_access', 'Flywheel');
      setDone(value);
    } catch (err) {
      setError(err instanceof ApiError && err.fields?.email ? err.fields.email : `${err.message} Please try again.`);
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <p role="status" className="m-0 border-l-4 border-brand-cyan bg-surface-highlight px-5 py-4 text-[15.5px] leading-[1.55] text-heading">
        You’re on the list. We’ll write to <b>{done}</b> as soon as the Flywheel offerings launch.
      </p>
    );
  }
  if (!open) {
    return <Button variant="accent" arrow lean onClick={() => setOpen(true)} aria-expanded="false" aria-controls="fw-early">Get early access</Button>;
  }
  return (
    <form
      id="fw-early"
      onSubmit={onSubmit}
      noValidate
      toolname="flywheel_early_access"
      tooldescription="Ask to be told when Faradigm's Flywheel (OXTO) offerings launch, with the visitor's own email and their go-ahead."
      className="max-w-[520px]"
    >
      <label htmlFor="fw-email" className="mb-2 block font-mono text-[11.5px] tracking-[.14em] text-muted uppercase">Your email</label>
      <div className="flex gap-3 max-sm:flex-col">
        <input
          ref={field}
          id="fw-email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder="name@company.com"
          value={email}
          onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? 'fw-email-error' : undefined}
          className={cn('min-h-12 min-w-0 flex-1 rounded-control border-2 bg-surface-raised px-4 text-[15px] text-ink outline-none focus:border-brand-cyan', error ? 'border-brand-red' : 'border-line-control')}
        />
        <Button type="submit" variant="accent" arrow disabled={sending} className="disabled:cursor-wait disabled:opacity-70">
          {sending ? 'Sending…' : 'Notify me'}
        </Button>
      </div>
      {error && <p id="fw-email-error" role="alert" className="mt-2 mb-0 text-[14px] text-brand-red">{error}</p>}
    </form>
  );
}

export default function FlywheelTeaser() {
  return (
    <section id="offering-list" aria-labelledby="fw-title" className="bg-surface py-[clamp(48px,6vw,88px)]">
      {/* The words, then the photo right beside them (at most 440 px, its own size), lined up with the page's left edge */}
      <WideWrap className="grid grid-cols-[minmax(0,760px)_minmax(0,440px)] items-stretch gap-[clamp(32px,5vw,96px)] max-lg:grid-cols-1">
        <div>
          <span className="font-mono text-[11.5px] tracking-[.16em] text-[#0077B0] uppercase">Flywheel · Coming soon</span>
          <h2 id="fw-title" data-phone-full="0.65" className={cn(titleClass, 'mt-2 text-[clamp(2rem,4vw,3.4rem)] leading-[1.02]')}>Something big is spinning up.</h2>
          <Rail short />
          <p data-phone-full="" className="mt-5 mb-0 max-w-[640px] text-[clamp(1.08rem,1.5vw,1.3rem)] leading-[1.55] font-semibold text-heading">
            We’re building the OXTO offerings behind closed doors. Every great flywheel starts slowly, then it doesn’t stop.
          </p>
          <p className="mt-4 mb-0 max-w-[640px] text-[clamp(1rem,1.2vw,1.08rem)] leading-[1.65] text-ink">
            We’re not ready to show you everything yet, but we promise it will be worth the wait. Built for teams that want to grow faster, our first offerings are taking shape right now.
          </p>

          {/* The two locked teaser tiles */}
          <ul className="m-0 mt-8 grid list-none grid-cols-2 gap-4 p-0 max-sm:grid-cols-1">
            {LOCKED.map((c) => (
              <li key={c.n} className="relative flex flex-col border border-dashed border-line-control bg-surface-raised p-5">
                <span className="flex items-center justify-between font-mono text-[11px] tracking-[.14em] text-muted">
                  {c.n}
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] tracking-[.14em] uppercase"><Lock className="size-3.5" />Locked</span>
                </span>
                <span className="mt-3 flex items-center gap-2 font-display text-[1.45rem] leading-tight font-extrabold text-heading italic">
                  {c.title}
                  <Lock className="size-[18px] text-brand-red" />
                </span>
                <span className="mt-2 text-[15px] leading-[1.5] text-ink">{c.line}</span>
                <span className="mt-auto pt-3 font-mono text-[11.5px] tracking-[.1em] text-muted uppercase">{c.note}</span>
              </li>
            ))}
          </ul>

          <div className="mt-9">
            <EarlyAccess />
            <p className="mt-4 mb-0 text-[14.5px] text-muted">Be the first to know when we launch. No spam, just momentum.</p>
          </div>
        </div>

        {/* The photo is 400 px square, so it is shown at most 440 px wide (any larger and it blurs). 23 Nov 2026: on wide
            screens it runs the text column's full height, so photo and text start and end on the same lines */}
        <figure className="m-0 w-full max-w-[440px] lg:h-full">
          <img
            src="/range/flywheel.webp"
            alt="An OXTO Energy flywheel unit, a large blue drum, on the workshop floor"
            width="400"
            height="400"
            // On wide screens it is in the first screen when the Flywheel tab is picked, so it loads straight away; on
            // phones it sits far down the page, so it waits (25 Nov 2026; was lazy everywhere)
            loading={typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches ? 'eager' : 'lazy'}
            decoding="async"
            className="block aspect-square w-full rounded-md object-cover lg:aspect-auto lg:h-full shadow-[0_18px_36px_-22px_rgba(6,4,72,.45)]"
          />
        </figure>
      </WideWrap>
    </section>
  );
}
