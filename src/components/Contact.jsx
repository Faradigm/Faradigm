import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { site } from '../data/content.js';
import { ApiError, submitEnquiry } from '../lib/api.js';
import { cn } from '../lib/env.js';
import Reveal from './ui/Reveal.jsx';
import { Section, Wrap } from './ui/Layout.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const rules = {
  name: { label: 'Full name', error: 'Please enter your full name.', ok: (v) => v.length > 1 },
  organisation: { label: 'Organisation', error: 'Please enter your unit, lab or company.', ok: (v) => v.length > 1 },
  email: { label: 'Email address', error: 'Please enter a valid email address.', ok: (v) => EMAIL_RE.test(v) },
};
// The requirement box is optional: only the name, organisation and email must be filled in
const empty = { name: '', organisation: '', email: '', message: '' };
// The server accepts 4000 characters; the lines added on submit (organisation, area) need a little of that
const MAX_MESSAGE = 3800;
const AREAS = ['Battery Back-up', 'Defence', 'Industrial', 'Custom'];

/**
 * The organisation and the area of interest (when one is picked) lead the message, so the team sees them at a glance.
 * The organisation line also keeps the message from ever being empty, which the server requires.
 */
const compose = (message, organisation, area) =>
  [`Organisation: ${organisation}`, area && `Area of interest: ${area}`].filter(Boolean).join('\n') + (message ? `\n\n${message}` : '');

const whatsappLink = (v) =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(`New enquiry from Faradigm site\nName: ${v.name}\nEmail: ${v.email}\n${v.message}`)}`;

// Plain bordered fields; focus turns the border cyan with a soft ring
const inputClass =
  'w-full rounded-md border bg-surface-raised px-4 py-3.5 text-base text-ink transition-[border-color,box-shadow] duration-200 placeholder:text-muted/70 focus:border-brand-cyan focus:shadow-[0_0_0_4px_rgba(0,152,222,.12)] focus:outline-none';

function Field({ name, label, type = 'text', placeholder, autoComplete, textarea, optional = false, value, invalid, error, onChange, counter }) {
  const Control = textarea ? 'textarea' : 'input';
  return (
    <div className="mb-5">
      <label htmlFor={name} className="mb-2 flex items-baseline justify-between text-sm font-semibold text-heading">
        {label ?? rules[name].label}
        {counter}
      </label>
      <Control
        id={name}
        name={name}
        type={textarea ? undefined : type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        value={value}
        required={!optional}
        maxLength={textarea ? MAX_MESSAGE : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${name}-err` : undefined}
        onChange={onChange}
        className={cn(inputClass, invalid ? 'border-brand-red' : 'border-line', textarea && 'block min-h-[140px] resize-y')}
      />
      {invalid && <div id={`${name}-err`} className="mt-1.5 text-[13px] text-accent">{error}</div>}
    </div>
  );
}

// Line icons for the direct lines
const icons = {
  address: <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  email: <><rect x="3" y="5" width="18" height="14" rx="1" /><path d="M3 7l9 6 9-6" /></>,
  support: <path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19c0 1.5-2 2-5 2" />,
};

/**
 * The navy side of the card: the heading (on the home page; the contact page has its own hero) and the
 * contact details, each with an icon.
 */
function DirectLines({ headless }) {
  const lines = [
    { key: 'phone', label: 'Phone', text: site.phonePlain, href: site.phoneHref },
    { key: 'email', label: 'Email', text: site.email, href: `mailto:${site.email}` },
    // Technical support opens a WhatsApp chat with the team
    { key: 'support', label: 'Technical support', text: 'Talk to an engineer on WhatsApp', href: `https://wa.me/${site.whatsappNumber}`, external: true },
    { id: 'address', key: 'address', label: 'Office · Mon–Sat', text: site.addressLine, href: site.mapsHref, external: true },
  ];
  return (
    <aside data-theme="dark" className="flex flex-col bg-brand-navy p-[clamp(28px,4vw,48px)] text-white">
      <span className="text-[13px] font-semibold tracking-[.14em] text-[#5CC4F4] uppercase">{headless ? 'Contact details' : 'Contact us'}</span>
      {!headless && (
        <h2 className="mt-3 mb-3.5 font-barlow text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.08] font-bold text-white">Let’s talk about your requirement.</h2>
      )}
      <p className={cn('mb-8 leading-[1.6] text-white/70', headless && 'mt-3')}>Storage devices, applications and power converters, engineered in Narmadapuram.</p>
      <ul className="m-0 list-none p-0">
        {lines.map((l) => (
          <li key={l.key} className="border-t border-white/12">
            <a
              id={l.id}
              href={l.href}
              {...(l.external && { target: '_blank', rel: 'noopener' })}
              className="group flex items-start gap-3.5 py-4 text-white no-underline"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#5CC4F4]">{icons[l.key]}</svg>
              <span className="min-w-0">
                <small className="mb-0.5 block text-[12.5px] text-white/55">{l.label}</small>
                <span className="block leading-[1.5] [overflow-wrap:anywhere] group-hover:underline group-hover:underline-offset-[3px]">{l.text}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default function Contact({ headless = false }) {
  // Product pages link here with ?product=MODEL to start the message
  const product = useSearchParams()[0].get('product');
  const [values, setValues] = useState(() => (product ? { ...empty, message: `I would like a quote for ${product.slice(0, 60)}. ` } : empty));
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState({}); // field name -> message
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null); // { kind: 'ok' | 'error', text, link? }

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => (er[name] ? { ...er, [name]: undefined } : er));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const trimmed = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
    const bad = Object.keys(rules).filter((k) => !rules[k].ok(trimmed[k]));
    if (bad.length) {
      setErrors(Object.fromEntries(bad.map((k) => [k, rules[k].error])));
      document.getElementById(bad[0])?.focus();
      return;
    }

    const { organisation, ...rest } = trimmed;
    const payload = { ...rest, message: compose(trimmed.message, organisation, topic) };
    // Opened before the request: browsers block a new tab once the click has been awaited on
    const chat = window.open(whatsappLink(payload), '_blank');
    if (chat) chat.opener = null;
    setSending(true);
    setStatus(null);
    try {
      await submitEnquiry(payload);
      setStatus(chat
        ? { kind: 'ok', text: `Thanks, ${trimmed.name}! Your enquiry has reached our team. WhatsApp has opened with your message ready, just press send there.` }
        : {
            kind: 'ok',
            text: `Thanks, ${trimmed.name}! Your enquiry has reached our team. Your browser blocked WhatsApp from opening: `,
            link: { href: whatsappLink(payload), label: 'Open WhatsApp' },
          });
      setValues(empty);
      setTopic('');
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields); // the server rejected a field the browser let through
        document.getElementById(Object.keys(err.fields)[0])?.focus();
      } else {
        setStatus({
          kind: 'error',
          text: `${err.message} Your message is still here. `,
          link: { href: whatsappLink(payload), label: `Send it on WhatsApp (${site.phonePlain})` },
        });
      }
    } finally {
      setSending(false);
    }
  };

  const used = values.message.length;

  return (
    <Section id="contact" className="bg-surface-alt font-barlow text-ink">
      <Wrap>
        {/* One card: the navy details panel on the left, the form on the right */}
        <Reveal className="mx-auto grid max-w-[1120px] grid-cols-[.8fr_1.2fr] overflow-hidden rounded-[10px] bg-surface-raised shadow-[0_24px_60px_-30px_rgba(6,4,72,.3)] max-md:grid-cols-1 *:min-w-0">
          <DirectLines headless={headless} />

          <form noValidate onSubmit={onSubmit} className="p-[clamp(28px,4vw,48px)]">
            <h3 className="mt-0 mb-6 font-barlow text-[1.4rem] font-semibold text-heading">Send us your enquiry</h3>

            <div className="grid grid-cols-2 gap-x-4 max-sm:grid-cols-1">
              <Field name="name" placeholder="Your full name" autoComplete="name" value={values.name} invalid={!!errors.name} error={errors.name} onChange={onChange} />
              <Field name="organisation" placeholder="Unit, lab or company" autoComplete="organization" value={values.organisation} invalid={!!errors.organisation} error={errors.organisation} onChange={onChange} />
            </div>
            {/* The email stays so the team can reply */}
            <Field name="email" type="email" placeholder="you@company.com" autoComplete="email" value={values.email} invalid={!!errors.email} error={errors.email} onChange={onChange} />

            {/* Area of interest: picking one is optional, pressing it again clears it */}
            <fieldset className="mb-5 border-0 p-0">
              <legend className="mb-2 flex w-full justify-between p-0 text-sm font-semibold text-heading">
                Area of interest <span className="font-normal text-muted">Optional</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {AREAS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={topic === t}
                    onClick={() => setTopic((cur) => (cur === t ? '' : t))}
                    className={cn(
                      'cursor-pointer rounded-full border px-4 py-2.5 text-sm font-medium transition-colors duration-200',
                      topic === t ? 'border-brand-navy bg-brand-navy text-white' : 'border-line bg-surface-raised text-heading hover:border-brand-navy',
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>

            <Field
              name="message"
              label="Your requirement"
              textarea
              optional
              placeholder="Application, operating conditions, back-up time needed"
              value={values.message}
              invalid={!!errors.message}
              error={errors.message}
              onChange={onChange}
              counter={<span className={cn('font-normal tabular-nums text-muted', used > MAX_MESSAGE * 0.9 && 'text-accent')}>Optional · {used}/{MAX_MESSAGE}</span>}
            />

            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-4">
              <small className="text-[13px] text-muted">Used only to reply to this enquiry. <Link to="/privacy-policy" className="underline underline-offset-[3px] hover:text-ink">Privacy Policy</Link></small>
              <button
                type="submit"
                disabled={sending}
                className="group inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-md bg-brand-red px-7 py-[15px] text-base font-semibold text-white transition-colors duration-200 hover:bg-[#9a0509] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan disabled:cursor-wait disabled:opacity-70 max-sm:w-full"
              >
                {sending ? 'Sending…' : 'Send enquiry'}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-[18px] transition-transform duration-200 group-hover:translate-x-1"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </div>

            <div
              role="status"
              aria-live="polite"
              className={cn(
                'mt-[18px] rounded-md border-l-4 px-4 py-3.5 text-[14.5px]',
                status ? (status.kind === 'ok' ? 'block border-[#1FB978] bg-[#E3F7EE] text-[#14143a]' : 'block border-brand-red bg-red-100 text-[#14143a]') : 'hidden',
              )}
            >
              {status?.kind === 'ok' && <strong className="mb-1 block font-semibold">✓ Enquiry received</strong>}
              {status?.text}
              {status?.link && (
                <a href={status.link.href} target="_blank" rel="noopener" className="font-semibold text-link underline underline-offset-[3px]">{status.link.label}</a>
              )}
            </div>
          </form>
        </Reveal>
      </Wrap>
    </Section>
  );
}
