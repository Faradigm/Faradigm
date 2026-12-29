import { useEffect, useState } from 'react';
import { cn } from '../lib/env.js';

/**
 * Phones only (Home wireframe): a bar fixed to the bottom of the screen once the hero has scrolled away, with one
 * button to the enquiry form. It hides again while the form itself is on screen, so it never covers it, and once the
 * footer comes in (29 Dec 2026: it lay over the footer's last lines, "Privacy Policy" and the © line).
 */
export default function StickyEnquiry() {
  const [pastHero, setPastHero] = useState(false);
  const [formInView, setFormInView] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('home');
    const form = document.getElementById('contact');
    const observers = [];
    if (hero) {
      const o = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0));
      o.observe(hero);
      observers.push(o);
    }
    if (form) {
      const o = new IntersectionObserver(([e]) => setFormInView(e.isIntersecting), { threshold: 0.15 });
      o.observe(form);
      observers.push(o);
    }
    const footer = document.querySelector('footer');
    if (footer) {
      const o = new IntersectionObserver(([e]) => setFooterInView(e.isIntersecting));
      o.observe(footer);
      observers.push(o);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const shown = pastHero && !formInView && !footerInView;
  // The mascot and Back to top stand above the bar while it is up (ceo-chibi.css, html.enquiry-bar; h-16 below = its 64px). A class on <html> instead of a
  // body:has() rule, which restyled the whole page whenever anything was added to it (19 Dec 2026)
  useEffect(() => {
    document.documentElement.classList.toggle('enquiry-bar', shown);
    return () => document.documentElement.classList.remove('enquiry-bar');
  }, [shown]);
  const toForm = (e) => {
    e.preventDefault();
    const form = document.getElementById('contact');
    form?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => document.getElementById('name')?.focus({ preventScroll: true }), 700);
  };

  return (
    <div
      data-sticky-enquiry
      aria-hidden={!shown}
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 hidden h-16 items-center gap-3 border-t bg-surface-raised px-4 shadow-[0_-8px_20px_rgba(6,4,72,.1)] transition-[translate,visibility] duration-300 max-sm:flex',
        shown ? 'visible translate-y-0' : 'invisible translate-y-full',
      )}
    >
      <span className="flex-1 text-[13px] leading-snug text-muted">Tell us your requirement. Reply in one working day.</span>
      <a href="#contact" onClick={toForm} tabIndex={shown ? 0 : -1} className="shrink-0 rounded-control bg-brand-red px-4 py-2.5 text-sm font-semibold text-white no-underline">Enquire →</a>
    </div>
  );
}
