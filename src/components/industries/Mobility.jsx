import { useRef, useState } from 'react';
import { ApiError, submitEnquiry } from '../../lib/api.js';
import { track, visitorId } from '../../lib/track.js';
import { cn } from '../../lib/env.js';

// Industries · Mobility (20 Nov 2026), the team's OXTO Flywheel content, in the order of the wireframe
// docs/page-wireframes/industries-mobility.html (data/industries.js → mob). Headings: h2 per part, h3 per item (the
// range's name above is the page's h1).
//   01 opening: headline and line with the outdoor photo beside them, then the stat strip
//   02 value points: the team photo, then "Built for what the grid needs most", four points with a line on the left
//   03 closing: "Why OXTO Flywheel", three short points, the workshop photo on the right
//   06 close: a navy band, its question and the red email box (sent as an enquiry, as the Offerings Flywheel teaser)
// Sections 04 (savings band) and 05 (product stage) have no content yet, so they are left out.
// The two photos are 400 px square, so they are shown at most 400 px wide (any larger and they blur).

const h2 = 'mt-2.5 mb-0 font-display text-[clamp(1.5rem,2.6vw,2.1rem)] leading-tight font-extrabold text-heading italic';
const lead = 'even-lines mt-4 mb-0 max-w-[760px] text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] text-muted';
const h3item = 'm-0 font-display text-[clamp(1.1rem,1.6vw,1.3rem)] leading-snug font-extrabold text-heading';
const small = 'even-lines mt-1.5 mb-0 text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] text-muted';
const part = 'mt-[clamp(48px,6vw,72px)]';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Photo({ p, className }) {
  return (
    <figure className={cn('m-0 w-full max-w-[400px]', className)}>
      <img src={p.src} alt={p.alt} width="400" height="400" loading="lazy" decoding="async" className="block aspect-square w-full rounded-md object-cover shadow-[0_18px_36px_-22px_rgba(6,4,72,.45)]" />
    </figure>
  );
}

/** "Drop your email to know more": the red box with the email field; sent as an enquiry so it reaches the team. */
function EmailBox({ label }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState('');
  const field = useRef(null);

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
        name: 'Mobility · Flywheel enquiry',
        email: value,
        message: 'Wants to know more about OXTO Flywheels for their grid, from the Industries · Mobility page.',
        vid: visitorId() || undefined,
      });
      track('mobility_email', 'Mobility');
      setDone(value);
    } catch (err) {
      setError(err instanceof ApiError && err.fields?.email ? err.fields.email : `${err.message} Please try again.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-6 max-w-[640px] bg-brand-red px-[clamp(18px,2.4vw,26px)] py-5 text-white">
      {done ? (
        <p role="status" className="m-0 text-[15.5px] leading-[1.55]">Thank you. We’ll write to <b>{done}</b> with more about OXTO Flywheels.</p>
      ) : (
        <form
          onSubmit={onSubmit}
          noValidate
          toolname="mobility_flywheel_email"
          tooldescription="Ask Faradigm to send more about OXTO Flywheels for the grid, with the visitor's own email and their go-ahead."
        >
          <label htmlFor="mob-email" className="mb-3 block font-display text-[clamp(1.1rem,1.7vw,1.35rem)] leading-snug font-extrabold italic">{label}</label>
          <div className="flex gap-3 max-sm:flex-col">
            <input
              ref={field}
              id="mob-email"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? 'mob-email-error' : undefined}
              className={cn('min-h-12 min-w-0 flex-1 rounded-control border-2 bg-white px-4 text-[15px] text-[#1a1a2e] outline-none focus:border-brand-navy', error ? 'border-white' : 'border-transparent')}
            />
            <button type="submit" disabled={sending} className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-control border-2 border-brand-navy bg-brand-navy px-6 text-[15px] font-semibold text-white transition-colors duration-200 hover:border-white disabled:cursor-wait disabled:opacity-70">
              {sending ? 'Sending…' : <>Send <span aria-hidden="true">→</span></>}
            </button>
          </div>
          {error && <p id="mob-email-error" role="alert" className="mt-2 mb-0 text-[14px] font-semibold text-white">{error}</p>}
        </form>
      )}
    </div>
  );
}

export default function Mobility({ mob }) {
  const { stats, needs, why, cta, photos } = mob;
  return (
    <div>
      {/* 01 · Opening (20 Nov 2026: tightened): the headline, its line and the key figures as a table in one column,
          the outdoor photo beside them, both starting at the top, so no empty band sits above or below the words */}
      <div className="mt-7 grid grid-cols-[minmax(0,1fr)_minmax(0,400px)] items-start gap-[clamp(24px,3vw,40px)] max-xl:grid-cols-1">
        <div>
          <h2 className="m-0 font-display text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.05] font-extrabold text-heading italic">{mob.headline}</h2>
          <p className={lead}>{mob.lead}</p>
          <table className="mt-6 w-full max-w-[760px] border-collapse border border-l-[3px] border-l-brand-cyan bg-surface-raised text-left">
            <caption className="sr-only">OXTO Flywheel key figures</caption>
            <thead>
              <tr className="bg-brand-navy text-white">
                <th scope="col" className="px-[clamp(14px,1.8vw,20px)] py-2.5 font-mono text-[11px] font-medium tracking-[.14em] uppercase">Specification</th>
                <th scope="col" className="px-[clamp(14px,1.8vw,20px)] py-2.5 text-right font-mono text-[11px] font-medium tracking-[.14em] uppercase">Value</th>
              </tr>
            </thead>
            <tbody>
              {stats.map(([b, s], i) => (
                <tr key={s} className={cn('border-t', i % 2 && 'bg-surface-alt')}>
                  <th scope="row" className="px-[clamp(14px,1.8vw,20px)] py-2.5 text-[15px] font-normal text-muted">{s}</th>
                  <td className="px-[clamp(14px,1.8vw,20px)] py-2.5 text-right font-display text-[clamp(1.05rem,1.4vw,1.2rem)] font-extrabold whitespace-nowrap text-heading italic max-sm:whitespace-normal">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Photo p={photos[0]} className="max-xl:max-w-[360px]" />
      </div>

      {/* 02 · Value points: the team photo on the left, the four points beside it, each with a line on the left */}
      <section aria-labelledby="mob-needs" className={cn(part, 'grid grid-cols-[minmax(0,360px)_minmax(0,1fr)] items-center gap-[clamp(24px,3vw,48px)] max-lg:grid-cols-1')}>
        <Photo p={photos[2]} className="max-lg:order-last max-lg:max-w-[360px]" />
        <div>
          <h2 id="mob-needs" className={cn(h2, 'mt-0')}>{needs.title}</h2>
          <ul className="mt-6 mb-0 grid list-none gap-5 p-0">
            {needs.points.map((pt) => (
              <li key={pt.title} className="border-l-[3px] border-brand-cyan pl-[clamp(16px,2vw,22px)]">
                <h3 className={h3item}>{pt.title}</h3>
                <p className={small}>{pt.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 03 · Why OXTO Flywheel: its three points, the workshop photo on the right (the photos alternate sides) */}
      <section aria-labelledby="mob-why" className={cn(part, 'grid grid-cols-[minmax(0,1fr)_minmax(0,360px)] items-center gap-[clamp(24px,3vw,48px)] max-lg:grid-cols-1')}>
        <Photo p={photos[1]} className="order-last max-lg:max-w-[360px]" />
        <div>
          <h2 id="mob-why" className={cn(h2, 'mt-0')}>{why.title}</h2>
          <ul className="mt-5 mb-0 grid list-none gap-0 p-0">
            {why.points.map((pt) => (
              <li key={pt.title} className="border-t-2 border-cyan-100 py-4">
                <h3 className={h3item}>{pt.title}</h3>
                <p className={small}>{pt.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 06 · Close: a navy band with the question and the red email box */}
      <section aria-labelledby="mob-cta" data-theme="dark" className={cn(part, 'mb-[clamp(48px,6vw,80px)] bg-brand-navy-deep px-[clamp(20px,3.5vw,40px)] py-[clamp(26px,3.5vw,38px)] text-white')}>
        <h2 id="mob-cta" className="m-0 max-w-[760px] font-display text-[clamp(1.6rem,3vw,2.3rem)] leading-tight font-extrabold italic">{cta.title}</h2>
        <EmailBox label={cta.label} />
      </section>
    </div>
  );
}
