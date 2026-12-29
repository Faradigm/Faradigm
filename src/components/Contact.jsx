// import { useEffect, useRef, useState } from 'react';
// import { useSearchParams } from 'react-router-dom'; // Link: add back with the Privacy Policy link
// import { aartech, site } from '../data/content.js';
// import { ApiError, submitEnquiry } from '../lib/api.js';
// import { track, visitorId } from '../lib/track.js';
// import { cn } from '../lib/env.js';
// import { gsap, useGSAP, ScrollTrigger, MOTION, FINE, strokes } from '../lib/motion.js';
// import { introOut, onIntroOut } from '../lib/intro.js';
// import Reveal from './ui/Reveal.jsx';
// // OfficeMap (./Footer.jsx): import it again with the map below
// import { Section, Wrap } from './ui/Layout.jsx';

// const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// const rules = {
//   name: { label: 'Full name', error: 'Please enter your full name.', ok: (v) => v.length > 1 },
//   organisation: { label: 'Organisation', error: 'Please enter your unit, lab or company.', ok: (v) => v.length > 1 },
//   email: { label: 'Email address', error: 'Please enter a valid email address.', ok: (v) => EMAIL_RE.test(v) },
// };
// // The requirement box is optional: only the name, organisation and email must be filled in
// const empty = { name: '', organisation: '', email: '', message: '' };
// // The server accepts 4000 characters; the organisation line added on submit needs a little of that
// const MAX_MESSAGE = 3800;

// /**
//  * The organisation leads the message, so the team sees it at a glance. It also keeps the message from ever being
//  * empty, which the server requires.
//  */
// const compose = (message, organisation) => `Organisation: ${organisation}` + (message ? `\n\n${message}` : '');

// const whatsappLink = (v) =>
//   `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(`New enquiry from Faradigm site\nName: ${v.name}\nEmail: ${v.email}\n${v.message}`)}`;

// // Plain bordered fields; focus turns the border cyan with a soft ring
// const inputClass =
//   'w-full rounded-md border bg-surface-raised px-4 py-3 text-base text-ink transition-[border-color,box-shadow] duration-200 placeholder:text-muted/70 focus:border-brand-cyan focus:shadow-[0_0_0_4px_rgba(0,152,222,.12)] focus:outline-none';

// function Field({ name, label, type = 'text', placeholder, autoComplete, textarea, optional = false, value, invalid, error, onChange, counter, animated, grow = false }) {
//   const Control = textarea ? 'textarea' : 'input';
//   return (
//     <div data-m="field" className={cn('mb-4', grow && 'flex flex-1 flex-col')}>
//       <label htmlFor={name} className="mb-1.5 flex items-baseline justify-between text-sm font-semibold text-heading">
//         {label ?? rules[name].label}
//         {counter}
//       </label>
//       <div className={cn('relative', grow && 'flex-1')}>
//       <Control
//         id={name}
//         name={name}
//         type={textarea ? undefined : type}
//         placeholder={placeholder}
//         autoComplete={autoComplete}
//         value={value}
//         required={!optional}
//         maxLength={textarea ? MAX_MESSAGE : undefined}
//         aria-invalid={invalid || undefined}
//         aria-describedby={invalid ? `${name}-err` : undefined}
//         onChange={onChange}
//         className={cn('peer', inputClass, invalid ? 'border-brand-red' : 'border-line', textarea && 'block min-h-[120px] resize-y', grow && 'h-full')}
//       />
//       {/* Contact page: a line of current runs along the bottom of the field while it has focus */}
//       {animated && <span aria-hidden="true" className="pointer-events-none absolute inset-x-1 bottom-0 h-0.5 origin-left scale-x-0 rounded-full bg-[linear-gradient(90deg,var(--color-brand-cyan),#5CC4F4)] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] peer-focus:scale-x-100" />}
//       </div>
//       {invalid && <div id={`${name}-err`} className="mt-1.5 text-[13px] text-accent">{error}</div>}
//     </div>
//   );
// }

// // Line icons for the direct lines
// const icons = {
//   address: <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
//   phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
//   email: <><rect x="3" y="5" width="18" height="14" rx="1" /><path d="M3 7l9 6 9-6" /></>,
//   support: <path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19c0 1.5-2 2-5 2" />,
// };

// /**
//  * The navy side of the card: the heading (on the home page; the contact page has its own hero) and the
//  * contact details, each with an icon.
//  */
// function DirectLines({ headless, animated }) {
//   const lines = [
//     { key: 'phone', label: 'Phone', text: site.phonePlain, href: site.phoneHref },
//     { key: 'email', label: 'Email', text: site.email, href: `mailto:${site.email}` },
//     // Technical support opens a WhatsApp chat with the team
//     { key: 'support', label: 'Technical support', text: 'Talk to an engineer on WhatsApp', href: `https://wa.me/${site.whatsappNumber}`, external: true },
//     // 5 Nov 2026: only the Registered Address (Arera Colony, Bhopal) is listed, on the home page and the Contact page.
//     // The Manufacturing Address row was taken off; to bring it back:
//     // { key: 'works', icon: 'address', label: 'Manufacturing Address · Mon–Sat', text: site.addressLine, href: site.mapsHref, external: true },
//     // The Registered Address row carries the #address anchor the menu's "Visit Us" links to
//     { id: 'address', key: 'registered', icon: 'address', label: 'Registered Address', text: aartech.office, href: site.registeredMapsHref, external: true },
//   ];
//   return (
//     <aside data-theme="dark" className="flex flex-col bg-brand-navy p-[clamp(22px,2.6vw,32px)] text-white">
//       <span data-m="scr" className="text-[13px] font-semibold tracking-[.14em] text-[#5CC4F4] uppercase">{headless ? 'Contact details' : 'Contact us'}</span>
//       {!headless && (
//         <h2 className="mt-2 mb-2.5 font-barlow text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.08] font-bold text-white">Let’s talk about your requirement.</h2>
//       )}
//       <p data-m="lede" className={cn('mb-5 leading-[1.6] text-white/70', headless && 'mt-3')}>Storage devices, applications and power converters, engineered in Narmadapuram.</p>
//       <ul className="m-0 list-none p-0">
//         {lines.map((l) => (
//           <li key={l.key} data-m="line" className="border-t border-white/12">
//             <a
//               id={l.id}
//               href={l.href}
//               {...(l.external && { target: '_blank', rel: 'noopener' })}
//               className="group relative flex items-start gap-3.5 py-3 text-white no-underline"
//             >
//               {/* Contact page: a cyan line sweeps along the top of the row on hover */}
//               {animated && <i aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-[#5CC4F4] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100" />}
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#5CC4F4] transition-transform duration-300 group-hover:scale-110">{icons[l.icon || l.key]}</svg>
//               <span className="min-w-0">
//                 <small className="mb-0.5 block text-[12.5px] text-white/55">{l.label}</small>
//                 <span className="block leading-[1.5] [overflow-wrap:anywhere] group-hover:underline group-hover:underline-offset-[3px]">{l.text}</span>
//               </span>
//             </a>
//           </li>
//         ))}
//       </ul>
//       {/* The Contact page's map of the works and its "Get directions" link were taken off (5 Nov 2026). To bring back:
//           <div className="mt-6"><OfficeMap /><a href={site.mapsHref} target="_blank" rel="noopener" className="mt-3 inline-block font-mono text-xs tracking-[.1em] text-white/80 uppercase no-underline hover:text-white hover:underline">Get directions ↗</a></div> */}
//     </aside>
//   );
// }

// /**
//  * The enquiry card. `animated` (the Contact page) adds motion in the About page's style: the card opens from the
//  * top as it comes into view, the label decodes, the contact rows slide in as their icons draw on, the fields
//  * rise in turn; a line of current runs under the focused field and along a hovered contact row,
//  * the send button leans towards the pointer and fills with charge on hover, and the reply slides in.
//  * Without `animated` (the home page) the card is as before.
//  */
// export default function Contact({ headless = false, animated = false }) {
//   // Product pages link here with ?product=MODEL to start the message
//   const product = useSearchParams()[0].get('product');
//   const [values, setValues] = useState(() => (product ? { ...empty, message: `I would like a quote for ${product.slice(0, 60)}. ` } : empty));
//   const [errors, setErrors] = useState({}); // field name -> message
//   const [sending, setSending] = useState(false);
//   const [status, setStatus] = useState(null); // { kind: 'ok' | 'error', text, link? }
//   const root = useRef(null);
//   const statusBox = useRef(null);

//   useGSAP(() => {
//     if (!animated) return;
//     const q = gsap.utils.selector(root);
//     const mm = gsap.matchMedia();
//     mm.add(MOTION, () => {
//       const label = q('[data-m=scr]')[0];
//       const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
//       tl
//         .from(q('[data-m=card]'), { clipPath: 'inset(0 0 100% 0)', y: 40, duration: 1.2, ease: 'power4.inOut' })
//         .to(label, { scrambleText: { text: label.textContent, chars: '01+−DCAV', speed: 0.5, revealDelay: 0.2 }, duration: 1 }, 0.5)
//         .from(q('[data-m=lede]'), { y: 20, opacity: 0, filter: 'blur(8px)', duration: 0.9, clearProps: 'filter' }, 0.6)
//         .from(q('[data-m=line]'), { x: -30, opacity: 0, stagger: 0.1, duration: 0.9 }, 0.7)
//         .fromTo(strokes(q('aside')[0]), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.08, duration: 1.2, ease: 'power2.inOut' }, 0.8)
//         .from(q('form h2'), { y: 24, opacity: 0, duration: 0.8 }, 0.6)
//         .from(q('[data-m=field]'), { y: 30, opacity: 0, stagger: 0.08, duration: 0.9 }, 0.7)
//         .from(q('[data-m=send]'), { y: 20, opacity: 0, duration: 0.8 }, 1.2);
//       // Plays once the card is in view and the opening intro has uncovered the page (on a laptop screen the card is
//       // already in view on arrival, behind the intro)
//       let off;
//       const st = ScrollTrigger.create({
//         trigger: q('[data-m=card]')[0],
//         start: 'top 82%',
//         once: true,
//         onEnter: () => { if (introOut()) tl.play(); else off = onIntroOut(() => tl.play()); },
//       });
//       return () => { st.kill(); off?.(); };
//     });
//     // The send button leans towards the pointer and springs back
//     mm.add(`${MOTION} and ${FINE}`, () => {
//       const btn = q('[data-m=send] button')[0];
//       const mx = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' });
//       const my = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });
//       const move = (e) => {
//         const r = btn.getBoundingClientRect();
//         mx((e.clientX - (r.left + r.width / 2)) * 0.25);
//         my((e.clientY - (r.top + r.height / 2)) * 0.35);
//       };
//       const leave = () => gsap.to(btn, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, .4)' });
//       btn.addEventListener('pointermove', move);
//       btn.addEventListener('pointerleave', leave);
//       return () => {
//         btn.removeEventListener('pointermove', move);
//         btn.removeEventListener('pointerleave', leave);
//       };
//     });
//   }, { scope: root, dependencies: [animated] });

//   // The reply slides in when it appears
//   useEffect(() => {
//     if (!animated || !status || !statusBox.current || !window.matchMedia(MOTION).matches) return undefined;
//     const tw = gsap.from(statusBox.current, { y: 16, opacity: 0, duration: 0.6, ease: 'expo.out' });
//     return () => tw.kill();
//   }, [animated, status]);

//   const onChange = (e) => {
//     const { name, value } = e.target;
//     setValues((v) => ({ ...v, [name]: value }));
//     setErrors((er) => (er[name] ? { ...er, [name]: undefined } : er));
//   };

//   const onSubmit = async (e) => {
//     e.preventDefault();
//     if (sending) return;
//     const trimmed = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
//     const bad = Object.keys(rules).filter((k) => !rules[k].ok(trimmed[k]));
//     if (bad.length) {
//       setErrors(Object.fromEntries(bad.map((k) => [k, rules[k].error])));
//       document.getElementById(bad[0])?.focus();
//       return;
//     }

//     const { organisation, ...rest } = trimmed;
//     const payload = { ...rest, message: compose(trimmed.message, organisation) };
//     // Opened before the request: browsers block a new tab once the click has been awaited on
//     const chat = window.open(whatsappLink(payload), '_blank');
//     if (chat) chat.opener = null;
//     setSending(true);
//     setStatus(null);
//     try {
//       await submitEnquiry({ ...payload, vid: visitorId() || undefined });
//       track('enquiry_sent', trimmed.organisation || trimmed.name);
//       setStatus(chat
//         ? { kind: 'ok', text: `Thanks, ${trimmed.name}! Your enquiry has reached our team. WhatsApp has opened with your message ready, just press send there.` }
//         : {
//             kind: 'ok',
//             text: `Thanks, ${trimmed.name}! Your enquiry has reached our team. Your browser blocked WhatsApp from opening: `,
//             link: { href: whatsappLink(payload), label: 'Open WhatsApp' },
//           });
//       setValues(empty);
//     } catch (err) {
//       if (err instanceof ApiError && err.fields) {
//         setErrors(err.fields); // the server rejected a field the browser let through
//         document.getElementById(Object.keys(err.fields)[0])?.focus();
//       } else {
//         setStatus({
//           kind: 'error',
//           text: `${err.message} Your message is still here. `,
//           link: { href: whatsappLink(payload), label: `Send it on WhatsApp (${site.phonePlain})` },
//         });
//       }
//     } finally {
//       setSending(false);
//     }
//   };

//   const used = values.message.length;
//   const Card = animated ? 'div' : Reveal;
//   // On a full-screen page the card grows with the column, still short enough to read across
//   const wide = useWide();

//   return (
//     <Section id="contact" className={cn('bg-surface-alt font-barlow text-ink', headless && 'pt-[clamp(24px,3vw,40px)]!')}>
//       <Wrap>
//         {/* One card: the navy details panel on the left, the form on the right (the Contact page animates it itself) */}
//         <div ref={root} className="contents">
//         <Card data-m="card" className={cn('mx-auto grid grid-cols-[.8fr_1.2fr]', 'max-w-[1040px]', 'overflow-hidden rounded-[10px] bg-surface-raised shadow-[0_24px_60px_-30px_rgba(6,4,72,.3)] max-md:grid-cols-1 *:min-w-0')}>
//           <DirectLines headless={headless} animated={animated} />

//           {/* toolname/tooldescription: declarative WebMCP, so a browser AI agent can fill this in for the visitor (who sends it) */}
//           <form
//             noValidate
//             onSubmit={onSubmit}
//             toolname="send_enquiry"
//             tooldescription="Send an enquiry to the Faradigm team: full name, organisation, email (for the reply) and the requirement. Only with the visitor's own details and their go-ahead."
//             className="p-[clamp(28px,4vw,48px)]"
//           >
//             <h2 className="mt-0 mb-4 font-barlow text-[1.4rem] font-semibold text-heading not-italic">Send us your enquiry</h2>

//             <div className="grid grid-cols-2 gap-x-4 max-sm:grid-cols-1">
//               <Field animated={animated} name="name" placeholder="Your full name" autoComplete="name" value={values.name} invalid={!!errors.name} error={errors.name} onChange={onChange} />
//               <Field animated={animated} name="organisation" placeholder="Unit, lab or company" autoComplete="organization" value={values.organisation} invalid={!!errors.organisation} error={errors.organisation} onChange={onChange} />
//             </div>
//             {/* The email stays so the team can reply */}
//             <Field animated={animated} name="email" type="email" placeholder="you@company.com" autoComplete="email" value={values.email} invalid={!!errors.email} error={errors.email} onChange={onChange} />

//             <Field
//               animated={animated}
//               grow
//               name="message"
//               label="Your requirement"
//               textarea
//               optional
//               placeholder="Application, operating conditions, back-up time needed"
//               value={values.message}
//               invalid={!!errors.message}
//               error={errors.message}
//               onChange={onChange}
//               counter={<span className={cn('font-normal tabular-nums text-muted', used > MAX_MESSAGE * 0.9 && 'text-accent')}>Optional · {used}/{MAX_MESSAGE}</span>}
//             />

//             <div data-m="send" className="mt-1.5 flex flex-wrap items-center justify-between gap-4">
//               {/* "Privacy Policy" is off the box for now (5 Nov 2026); to bring it back, add after the sentence:
//                   <Link to="/privacy-policy" className="underline underline-offset-[3px] hover:text-ink">Privacy Policy</Link> */}
//               <small className="text-[13px] text-muted">Used only to reply to this enquiry.</small>
//               <button
//                 type="submit"
//                 disabled={sending}
//                 className="group relative inline-flex cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-md bg-brand-red px-7 py-[15px] text-base font-semibold text-white transition-colors duration-200 hover:bg-[#9a0509] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan disabled:cursor-wait disabled:opacity-70 max-sm:w-full"
//               >
//                 {/* Contact page: charge fills the button from the left on hover */}
//                 {animated && <span aria-hidden="true" className="absolute inset-0 -translate-x-full bg-[linear-gradient(90deg,#8E0408,#D0151B)] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0" />}
//                 <span className="relative">{sending ? 'Sending…' : 'Send enquiry'}</span>
//                 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="relative size-[18px] transition-transform duration-200 group-hover:translate-x-1"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
//               </button>
//             </div>

//             <div
//               ref={statusBox}
//               role="status"
//               aria-live="polite"
//               className={cn(
//                 'mt-3 rounded-md border-l-4 px-4 py-3.5 text-[14.5px]',
//                 status ? (status.kind === 'ok' ? 'block border-[#1FB978] bg-[#E3F7EE] text-[#14143a]' : 'block border-brand-red bg-red-100 text-[#14143a]') : 'hidden',
//               )}
//             >
//               {status?.kind === 'ok' && <strong className="mb-1 block font-semibold">✓ Enquiry received</strong>}
//               {status?.text}
//               {status?.link && (
//                 <a href={status.link.href} target="_blank" rel="noopener" className="font-semibold text-link underline underline-offset-[3px]">{status.link.label}</a>
//               )}
//             </div>
//           </form>
//         </Card>
//         </div>
//       </Wrap>
//     </Section>
//   );
// }






import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom'; // Link: add back with the Privacy Policy link
import { aartech, site } from '../data/content.js';
import { ApiError, submitEnquiry } from '../lib/api.js';
import { track, visitorId } from '../lib/track.js';
import { cn } from '../lib/env.js';
import { fillAll } from '../lib/evenLines.js';
import { gsap, useGSAP, ScrollTrigger, MOTION, FINE, strokes, blurIn } from '../lib/motion.js';
import { introOut, onIntroOut } from '../lib/intro.js';
import { useFillEffect, usePhone } from '../hooks/useEvenWords.jsx';
import Reveal from './ui/Reveal.jsx';
// OfficeMap (./Footer.jsx): import it again with the map below
import { Section, Wrap } from './ui/Layout.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const rules = {
  name: { label: 'Full name', error: 'Please enter your full name.', ok: (v) => v.length > 1 },
  organisation: { label: 'Organisation', error: 'Please enter your organization.', ok: (v) => v.length > 1 },
  email: { label: 'Email address', error: 'Please enter a valid email address.', ok: (v) => EMAIL_RE.test(v) },
};
// The requirement box is optional: only the name, organisation and email must be filled in
const empty = { name: '', organisation: '', email: '', message: '' };
// The server accepts 4000 characters; the organisation line added on submit needs a little of that
const MAX_MESSAGE = 3800;

/**
 * The organisation leads the message, so the team sees it at a glance. It also keeps the message from ever being
 * empty, which the server requires.
 */
const compose = (message, organisation) => `Organisation: ${organisation}` + (message ? `\n\n${message}` : '');

const whatsappLink = (v) =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(`New enquiry from Faradigm site\nName: ${v.name}\nEmail: ${v.email}\n${v.message}`)}`;

// Plain bordered fields; focus turns the border cyan with a soft ring
const inputClass =
  'w-full rounded-md border bg-surface-raised px-4 py-3 text-base text-ink transition-[border-color,box-shadow] duration-200 placeholder:text-muted/70 focus:border-brand-cyan focus:shadow-[0_0_0_4px_rgba(0,152,222,.12)] focus:outline-none';

function Field({ name, label, type = 'text', placeholder, autoComplete, textarea, optional = false, value, invalid, error, onChange, counter, animated, grow = false }) {
  const Control = textarea ? 'textarea' : 'input';
  return (
    <div data-m="field" className={cn('mb-4', grow && 'flex flex-1 flex-col')}>
      <label htmlFor={name} className="mb-1.5 flex items-baseline justify-between text-sm font-semibold text-heading">
        {label ?? rules[name].label}
        {counter}
      </label>
      <div className={cn('relative', grow && 'flex-1')}>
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
        className={cn('peer', inputClass, invalid ? 'border-brand-red' : 'border-line', textarea && 'block min-h-[120px] resize-y', grow && 'h-full')}
      />
      {/* Contact page: a line of current runs along the bottom of the field while it has focus */}
      {animated && <span aria-hidden="true" className="pointer-events-none absolute inset-x-1 bottom-0 h-0.5 origin-left scale-x-0 rounded-full bg-[linear-gradient(90deg,var(--color-brand-cyan),#5CC4F4)] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] peer-focus:scale-x-100" />}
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

/**
 * The navy side of the card: the heading (on the home page; the contact page has its own hero) and the
 * contact details, each with an icon.
 */
function DirectLines({ headless, animated }) {
  // 11 Dec 2026, on request: the Registered Address runs edge to edge, its last line too, as the footer's addresses
  // (lib/evenLines.js; same 86 % fill, spare room spread between the letters). Phones keep it left-aligned.
  const address = useRef(null);
  useFillEffect(() => (address.current ? fillAll(address.current, { min: 0.86 }) : undefined), []);
  const lines = [
    { key: 'phone', label: 'Phone', text: site.phonePlain, href: site.phoneHref },
    { key: 'email', label: 'Email', text: site.email, href: `mailto:${site.email}` },
    // Technical support opens a WhatsApp chat with the team
    { key: 'support', label: 'Technical support', text: 'Talk to an engineer on WhatsApp', href: `https://wa.me/${site.whatsappNumber}`, external: true },
    // 5 Nov 2026: only the Registered Address (Arera Colony, Bhopal) is listed, on the home page and the Contact page.
    // The Manufacturing Address row was taken off; to bring it back:
    // { key: 'works', icon: 'address', label: 'Manufacturing Address · Mon–Sat', text: site.addressLine, href: site.mapsHref, external: true },
    // The address row carries the #address anchor the menu's "Visit Us" link goes to
    { id: 'address', key: 'registered', icon: 'address', label: 'Registered Address', text: aartech.office, href: site.registeredMapsHref, external: true },
    // 2 Dec 2026: the Mandideep address (added 27 Nov) was taken off; the Arera Colony office is the one address listed
  ];
  return (
    <aside data-theme="dark" className="flex flex-col bg-brand-navy p-[clamp(22px,2.6vw,32px)] text-white">
      <span data-m="scr" className="text-[13px] font-semibold tracking-[.14em] text-[#5CC4F4] uppercase">{headless ? 'Contact details' : 'Contact us'}</span>
      {!headless && (
        <h2 className="mt-2 mb-2.5 font-barlow text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.08] font-bold text-white">Let’s talk about your requirement.</h2>
      )}
      {/* Phones (21 Dec 2026, the user's 320 px screenshot ended on a lone "Narmadapuram."): two lines edge to edge across
          the card, by type size (PhoneEven, data-phone-size); the heading above keeps its own lines (justified, "Let’s
          talk about" opened gaps three spaces wide) */}
      <p data-m="lede" data-phone-even="contact-lede" data-phone-size="0.85,1.35" className={cn('mb-5 leading-[1.6] text-white/70', headless && 'mt-3')}>Storage devices, applications and power converters, engineered in Narmadapuram.</p>
      <ul className="m-0 list-none p-0">
        {lines.map((l) => (
          <li key={l.key} data-m="line" className="border-t border-white/12">
            <a
              id={l.id}
              href={l.href}
              {...(l.external && { target: '_blank', rel: 'noopener' })}
              className="group relative flex items-start gap-3.5 py-3 text-white no-underline"
            >
              {/* Contact page: a cyan line sweeps along the top of the row on hover */}
              {animated && <i aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-[#5CC4F4] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100" />}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#5CC4F4] transition-transform duration-300 group-hover:scale-110">{icons[l.icon || l.key]}</svg>
              <div className="min-w-0 flex-1">
                <small className="mb-0.5 block text-[12.5px] text-white/55">{l.label}</small>
                {l.key === 'registered' ? (
                  <div ref={address} className="even-lines">
                    <p data-fill="tracking" data-phone-even={l.key === 'registered' ? 'contact-address' : undefined} className="m-0 leading-[1.5] hyphens-none [text-justify:inter-character] group-hover:underline group-hover:underline-offset-[3px]">{l.text}</p>
                  </div>
                ) : (
                  <span className="block leading-[1.5] [overflow-wrap:anywhere] group-hover:underline group-hover:underline-offset-[3px]">{l.text}</span>
                )}
              </div>
            </a>
          </li>
        ))}
      </ul>
      {/* The Contact page's map of the works and its "Get directions" link were taken off (5 Nov 2026). To bring back:
          <div className="mt-6"><OfficeMap /><a href={site.mapsHref} target="_blank" rel="noopener" className="mt-3 inline-block font-mono text-xs tracking-[.1em] text-white/80 uppercase no-underline hover:text-white hover:underline">Get directions ↗</a></div> */}
    </aside>
  );
}

/**
 * The enquiry card. `animated` (the Contact page) adds motion in the About page's style: the card opens from the
 * top as it comes into view, the label decodes, the contact rows slide in as their icons draw on, the fields
 * rise in turn; a line of current runs under the focused field and along a hovered contact row,
 * the send button leans towards the pointer and fills with charge on hover, and the reply slides in.
 * Without `animated` (the home page) the card is as before.
 */
export default function Contact({ headless = false, animated = false }) {
  // Product pages link here with ?product=MODEL to start the message
  const product = useSearchParams()[0].get('product');
  const [values, setValues] = useState(() => (product ? { ...empty, message: `I would like a quote for ${product.slice(0, 60)}. ` } : empty));
  const phone = usePhone();
  const [errors, setErrors] = useState({}); // field name -> message
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null); // { kind: 'ok' | 'error', text, link? }
  const root = useRef(null);
  const statusBox = useRef(null);

  useGSAP(() => {
    if (!animated) return;
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const label = q('[data-m=scr]')[0];
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      tl
        .from(q('[data-m=card]'), { clipPath: 'inset(0 0 100% 0)', y: 40, duration: 1.2, ease: 'power4.inOut' })
        .to(label, { scrambleText: { text: label.textContent, chars: '01+−DCAV', speed: 0.5, revealDelay: 0.2 }, duration: 1 }, 0.5)
        .from(q('[data-m=lede]'), { y: 20, opacity: 0, ...blurIn(8), duration: 0.9 }, 0.6)
        .from(q('[data-m=line]'), { x: -30, opacity: 0, stagger: 0.1, duration: 0.9 }, 0.7)
        .fromTo(strokes(q('aside')[0]), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.08, duration: 1.2, ease: 'power2.inOut' }, 0.8)
        .from(q('form h2'), { y: 24, opacity: 0, duration: 0.8 }, 0.6)
        .from(q('[data-m=field]'), { y: 30, opacity: 0, stagger: 0.08, duration: 0.9 }, 0.7)
        .from(q('[data-m=send]'), { y: 20, opacity: 0, duration: 0.8 }, 1.2);
      // Plays once the card is in view and the opening intro has uncovered the page (on a laptop screen the card is
      // already in view on arrival, behind the intro)
      let off;
      const st = ScrollTrigger.create({
        trigger: q('[data-m=card]')[0],
        start: 'top 82%',
        once: true,
        onEnter: () => { if (introOut()) tl.play(); else off = onIntroOut(() => tl.play()); },
      });
      return () => { st.kill(); off?.(); };
    });
    // The send button leans towards the pointer and springs back
    mm.add(`${MOTION} and ${FINE}`, () => {
      const btn = q('[data-m=send] button')[0];
      const mx = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' });
      const my = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });
      const move = (e) => {
        const r = btn.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.25);
        my((e.clientY - (r.top + r.height / 2)) * 0.35);
      };
      const leave = () => gsap.to(btn, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, .4)' });
      btn.addEventListener('pointermove', move);
      btn.addEventListener('pointerleave', leave);
      return () => {
        btn.removeEventListener('pointermove', move);
        btn.removeEventListener('pointerleave', leave);
      };
    });
  }, { scope: root, dependencies: [animated] });

  // The reply slides in when it appears
  useEffect(() => {
    if (!animated || !status || !statusBox.current || !window.matchMedia(MOTION).matches) return undefined;
    const tw = gsap.from(statusBox.current, { y: 16, opacity: 0, duration: 0.6, ease: 'expo.out' });
    return () => tw.kill();
  }, [animated, status]);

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
    const payload = { ...rest, message: compose(trimmed.message, organisation) };
    // Opened before the request: browsers block a new tab once the click has been awaited on
    const chat = window.open(whatsappLink(payload), '_blank');
    if (chat) chat.opener = null;
    setSending(true);
    setStatus(null);
    try {
      await submitEnquiry({ ...payload, vid: visitorId() || undefined });
      track('enquiry_sent', trimmed.organisation || trimmed.name);
      setStatus(chat
        ? { kind: 'ok', text: `Thanks, ${trimmed.name}! Your enquiry has reached our team. WhatsApp has opened with your message ready, just press send there.` }
        : {
            kind: 'ok',
            text: `Thanks, ${trimmed.name}! Your enquiry has reached our team. Your browser blocked WhatsApp from opening: `,
            link: { href: whatsappLink(payload), label: 'Open WhatsApp' },
          });
      setValues(empty);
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
  const Card = animated ? 'div' : Reveal;

  return (
    <Section id="contact" className={cn('bg-surface-alt font-barlow text-ink', headless && 'pt-[clamp(24px,3vw,40px)]!')}>
      <Wrap>
        {/* One card: the navy details panel on the left, the form on the right (the Contact page animates it itself) */}
        <div ref={root} className="contents">
        {/* The two halves are equal (27 Nov 2026; was .8fr/1.2fr, the form much wider than the navy side) */}
        <Card data-m="card" className={cn('mx-auto grid grid-cols-2', 'max-w-[1040px]', 'overflow-hidden rounded-[10px] bg-surface-raised shadow-[0_24px_60px_-30px_rgba(6,4,72,.3)] max-md:grid-cols-1 *:min-w-0')}>
          <DirectLines headless={headless} animated={animated} />

          {/* toolname/tooldescription: declarative WebMCP, so a browser AI agent can fill this in for the visitor (who sends it) */}
          <form
            noValidate
            onSubmit={onSubmit}
            toolname="send_enquiry"
            tooldescription="Send an enquiry to the Faradigm team: full name, organisation, email (for the reply) and the requirement. Only with the visitor's own details and their go-ahead."
            className="flex flex-col p-[clamp(22px,2.6vw,32px)]"
          >
            <h2 className="mt-0 mb-4 font-barlow text-[1.4rem] font-semibold text-heading not-italic">Send us your enquiry</h2>

            <div className="grid grid-cols-2 gap-x-4 max-sm:grid-cols-1">
              <Field animated={animated} name="name"  autoComplete="name" value={values.name} invalid={!!errors.name} error={errors.name} onChange={onChange} />
              <Field animated={animated} name="organisation"  autoComplete="organization" value={values.organisation} invalid={!!errors.organisation} error={errors.organisation} onChange={onChange} />
            </div>
            {/* The email stays so the team can reply */}
            <Field animated={animated} name="email" type="email"  autoComplete="email" value={values.email} invalid={!!errors.email} error={errors.email} onChange={onChange} />

            <Field
              animated={animated}
              grow
              name="message"
              label="Your requirement"
              textarea
              optional
              // Phones (29 Dec 2026): one point a line; it wrapped to a lone "needed"
              placeholder={phone ? 'Application,\noperating conditions,\nback-up time needed' : 'Application, operating conditions, back-up time needed'}
              value={values.message}
              invalid={!!errors.message}
              error={errors.message}
              onChange={onChange}
              counter={<span className={cn('font-normal tabular-nums text-muted', used > MAX_MESSAGE * 0.9 && 'text-accent')}>Optional · {used}/{MAX_MESSAGE}</span>}
            />

            <div data-m="send" className="mt-1.5 flex flex-wrap items-center justify-between gap-4">
              {/* "Privacy Policy" is off the box for now (5 Nov 2026); to bring it back, add after the sentence:
                  <Link to="/privacy-policy" className="underline underline-offset-[3px] hover:text-ink">Privacy Policy</Link> */}
              <small className="text-[13px] text-muted"></small>
              <button
                type="submit"
                disabled={sending}
                className="group relative inline-flex cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-md bg-brand-red px-7 py-[15px] text-base font-semibold text-white transition-colors duration-200 hover:bg-[#9a0509] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan disabled:cursor-wait disabled:opacity-70 max-sm:w-full"
              >
                {/* Contact page: charge fills the button from the left on hover */}
                {animated && <span aria-hidden="true" className="absolute inset-0 -translate-x-full bg-[linear-gradient(90deg,#8E0408,#D0151B)] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0" />}
                <span className="relative">{sending ? 'Sending…' : 'Send enquiry'}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="relative size-[18px] transition-transform duration-200 group-hover:translate-x-1"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </div>

            <div
              ref={statusBox}
              role="status"
              aria-live="polite"
              className={cn(
                'mt-3 rounded-md border-l-4 px-4 py-3.5 text-[14.5px]',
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
        </Card>
        </div>
      </Wrap>
    </Section>
  );
}