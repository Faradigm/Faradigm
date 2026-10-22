import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { site } from '../data/content.js';
import { ApiError, submitEnquiry } from '../lib/api.js';
import { cn } from '../lib/env.js';
import Reveal from './ui/Reveal.jsx';
import Button from './ui/Button.jsx';
import SectionHead from './ui/SectionHead.jsx';
import { Section, Wrap } from './ui/Layout.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const rules = {
  name: { n: '01', label: 'Full name', error: 'Please enter your full name.', ok: (v) => v.length > 1 },
  organisation: { n: '02', label: 'Organisation', error: 'Please enter your unit, lab or company.', ok: (v) => v.length > 1 },
  email: { n: '03', label: 'Email address', error: 'Please enter a valid email address.', ok: (v) => EMAIL_RE.test(v) },
  message: { n: '05', label: 'Your requirement', error: 'Please describe your requirement.', ok: (v) => v.length > 1 },
};
const empty = { name: '', organisation: '', email: '', message: '' };
// The server accepts 4000 characters; the lines added on submit (organisation, area) need a little of that
const MAX_MESSAGE = 3800;
const AREAS = ['Battery Back-up', 'Defence', 'Industrial', 'Custom'];

/** The organisation and the area of interest (when one is picked) lead the message, so the team sees them at a glance. */
const compose = (message, organisation, area) =>
  [`Organisation: ${organisation}`, area && `Area of interest: ${area}`].filter(Boolean).join('\n') + `\n\n${message}`;

const whatsappLink = (v) =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(`New enquiry from Faradigm site\nName: ${v.name}\nEmail: ${v.email}\n${v.message}`)}`;

// Fields sit on a quiet surface; focus draws a cyan line along the bottom
const inputClass =
  'peer w-full rounded-none border-0 border-b-2 bg-surface-alt px-4 py-3.5 text-base text-ink transition-[border-color,background-color] duration-300 placeholder:text-muted/70 focus:bg-surface focus:outline-none';

function Field({ name, type = 'text', placeholder, autoComplete, textarea, value, invalid, error, onChange, counter }) {
  const Control = textarea ? 'textarea' : 'input';
  return (
    <div className="relative mb-5">
      <label htmlFor={name} className="mb-2 flex items-baseline justify-between font-mono text-[11px] font-medium tracking-[.16em] text-muted uppercase">
        <span><span className="text-brand-cyan">{rules[name].n}</span> / {rules[name].label}</span>
        {counter}
      </label>
      <div className="relative">
        <Control
          id={name}
          name={name}
          type={textarea ? undefined : type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          required
          maxLength={textarea ? MAX_MESSAGE : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${name}-err` : undefined}
          onChange={onChange}
          className={cn(inputClass, invalid ? 'border-brand-red' : 'border-line', textarea && 'block min-h-[160px] resize-y')}
        />
        {/* The focus line grows from the left */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-brand-cyan transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] peer-focus:scale-x-100" />
      </div>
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

/** Dark panel of contact details: each row lights up and its arrow slides in on hover. */
function DirectLines() {
  const lines = [
    { id: 'address', key: 'address', label: 'Office address', text: site.addressLine, href: site.mapsHref, external: true },
    { key: 'phone', label: 'Phone', text: site.phonePlain, href: site.phoneHref },
    { key: 'email', label: 'Email', text: site.email, href: `mailto:${site.email}` },
    // Technical support opens a WhatsApp chat with the team
    { key: 'support', label: 'Technical support', text: 'Talk to an engineer', href: `https://wa.me/${site.whatsappNumber}`, external: true },
  ];
  return (
    <Reveal delay={1} data-theme="dark" className="relative isolate h-full overflow-hidden bg-brand-navy-deep text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_40%_at_100%_0%,rgba(0,152,222,.3),transparent_70%),linear-gradient(rgba(92,196,244,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.06)_1px,transparent_1px)] bg-[length:auto,24px_24px,24px_24px]" />
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-3.5 font-mono text-[10px] font-medium tracking-[.2em] text-white/60">
        <span>CONTACT DETAILS</span>
        <span>MON–SAT</span>
      </div>
      <ul className="m-0 list-none p-0">
        {lines.map((l) => (
          <li key={l.key} className="border-b border-white/10 last:border-b-0">
            <a
              id={l.id}
              href={l.href}
              {...(l.external && { target: '_blank', rel: 'noopener' })}
              className="group relative flex items-start gap-4 px-6 py-5 transition-colors duration-300 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:scale-y-0 before:bg-brand-cyan before:transition-transform before:duration-300 hover:bg-white/[.05] hover:before:scale-y-100"
            >
              <span className="grid size-10 shrink-0 place-items-center border border-white/15 text-brand-cyan transition-colors duration-300 group-hover:border-brand-cyan group-hover:bg-brand-cyan group-hover:text-white">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5">{icons[l.key]}</svg>
              </span>
              <span className="min-w-0 flex-1">
                <small className="block font-mono text-[10px] font-medium tracking-[.18em] text-white/55 uppercase">{l.label}</small>
                <span className="mt-1 block text-[15px] leading-[1.55] text-white [overflow-wrap:anywhere]">{l.text}</span>
              </span>
              <span aria-hidden="true" className="mt-2.5 -translate-x-2 text-brand-cyan opacity-0 transition-[opacity,translate] duration-300 group-hover:translate-x-0 group-hover:opacity-100">→</span>
            </a>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

export default function Contact({ headless = false, index }) {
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
    <Section id="contact" className="isolate overflow-hidden bg-surface text-ink">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(6,4,72,.045)_1px,transparent_1px),linear-gradient(90deg,rgba(6,4,72,.045)_1px,transparent_1px)] bg-[length:32px_32px] [mask-image:radial-gradient(ellipse_80%_70%_at_40%_60%,#000_25%,transparent_85%)]" />
      <Wrap>
        {!headless && <SectionHead index={index} eyebrow="Contact Us" title="Let’s talk about" bold="your requirement.">
          Tell us how we can help you.
        </SectionHead>}

        <div className="relative grid grid-cols-[1.25fr_.75fr] gap-7 max-md:grid-cols-1 *:min-w-0">
          <Reveal as="form" noValidate onSubmit={onSubmit} className="relative border bg-surface-raised">
            {/* Console header */}
            <div className="flex items-center justify-between border-b px-[clamp(20px,3.2vw,36px)] py-3.5 font-mono text-[10px] font-medium tracking-[.2em] text-muted">
              <span className="flex items-center gap-2.5"><i className="size-2 bg-brand-cyan" />ENQUIRY FORM</span>
              <span className="max-sm:hidden">FARADIGM ENGINEERING TEAM</span>
            </div>

            <div className="p-[clamp(20px,3.2vw,36px)]">
              <div className="grid grid-cols-2 gap-x-5 max-sm:grid-cols-1 max-sm:gap-x-0">
                <Field name="name" placeholder="Enter your full name" autoComplete="name" value={values.name} invalid={!!errors.name} error={errors.name} onChange={onChange} />
                <Field name="organisation" placeholder="Unit, lab or company name" autoComplete="organization" value={values.organisation} invalid={!!errors.organisation} error={errors.organisation} onChange={onChange} />
              </div>
              {/* The email stays so the team can reply */}
              <Field name="email" type="email" placeholder="you@company.com" autoComplete="email" value={values.email} invalid={!!errors.email} error={errors.email} onChange={onChange} />

              {/* 04: area of interest (picking one is optional) */}
              <fieldset className="mb-5 border-0 p-0">
                <legend className="mb-2 font-mono text-[11px] font-medium tracking-[.16em] text-muted uppercase">
                  <span className="text-brand-cyan">04</span> / Area of interest
                </legend>
                <div className="flex flex-wrap gap-2">
                  {AREAS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={topic === t}
                      onClick={() => setTopic((cur) => (cur === t ? '' : t))}
                      className={cn(
                        'border px-3.5 py-2 font-mono text-xs tracking-[.04em] transition-colors duration-200',
                        topic === t ? 'border-brand-navy bg-brand-navy text-white' : 'border-line bg-surface text-heading hover:border-brand-cyan hover:text-link',
                      )}
                    >
                      {topic === t && <span aria-hidden="true" className="mr-1.5 text-brand-cyan">✓</span>}
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>

              <Field
                name="message"
                textarea
                placeholder="Describe your application, operating conditions and the backup time you need, etc."
                value={values.message}
                invalid={!!errors.message}
                error={errors.message}
                onChange={onChange}
                counter={<span className={cn('tracking-normal tabular-nums', used > MAX_MESSAGE * 0.9 && 'text-accent')}>{used}/{MAX_MESSAGE}</span>}
              />

              <div className="mt-2 flex flex-wrap items-center justify-between gap-[18px] border-t pt-5">
                <small className="max-w-[340px] text-[13px] text-muted">Your details are used only to respond to this enquiry. See our <Link to="/privacy-policy" className="underline underline-offset-[3px] hover:text-ink">Privacy Policy</Link>.</small>
                <Button type="submit" variant="accent" arrow lean disabled={sending} className="max-sm:w-full disabled:cursor-wait disabled:opacity-70">
                  {sending ? 'Sending…' : 'Send Enquiry'}
                </Button>
              </div>

              <div
                role="status"
                aria-live="polite"
                className={cn(
                  'mt-[18px] border-l-4 px-4 py-3.5 text-[14.5px]',
                  status ? (status.kind === 'ok' ? 'block border-[#1FB978] bg-[#E3F7EE]' : 'block border-brand-red bg-red-100') : 'hidden',
                )}
              >
                {status?.kind === 'ok' && <strong className="mb-1 block font-mono text-xs tracking-[.14em] text-heading uppercase">✓ Enquiry received</strong>}
                {status?.text}
                {status?.link && (
                  <a href={status.link.href} target="_blank" rel="noopener" className="font-semibold text-link underline underline-offset-[3px]">{status.link.label}</a>
                )}
              </div>
            </div>
          </Reveal>

          <DirectLines />
        </div>
      </Wrap>
    </Section>
  );
}
