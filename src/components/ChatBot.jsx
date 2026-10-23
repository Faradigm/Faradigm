import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { site } from '../data/content.js';
import { optimize } from '../lib/catalog.js';
import { cn } from '../lib/env.js';
import useScrollValue from '../hooks/useScrollValue.js';

// 128 px covers the 60 px button on 2x screens; the header copy is smaller and reuses the same file
const LOGO = optimize(site.chatbotLogo, 128);
// The button stays out of the first screen and appears once the visitor scrolls on to the second
const pastFirstScreen = () => window.scrollY > window.innerHeight * 0.8;

/**
 * The chat button, fixed bottom right: the DC logo opens a small chat panel above it. The panel's content is a
 * placeholder for now (a greeting and two ways to reach the team); the conversation itself is still to come.
 * Escape or the × closes it, and focus goes back to the button. Hidden on the first screen of every page.
 */
export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const button = useRef(null);
  const shown = useScrollValue(pastFirstScreen) || open; // an open panel keeps its button

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    <>
      <div
        id={panelId}
        role="dialog"
        aria-label="Chat with FaraDigm"
        className={cn(
          'fixed right-[22px] bottom-[96px] z-50 w-[min(360px,calc(100vw-32px))] origin-bottom-right overflow-hidden rounded-xl border bg-surface-raised shadow-[0_24px_60px_-20px_rgba(3,2,47,.35)] transition-[opacity,scale,visibility] duration-200 max-sm:right-4 max-sm:bottom-[88px]',
          open ? 'visible scale-100 opacity-100' : 'invisible scale-95 opacity-0',
        )}
      >
        <div className="flex items-center gap-3 bg-brand-navy px-4 py-3.5 text-white">
          <img src={LOGO} alt="" width="36" height="36" className="size-9 shrink-0 rounded-[24%]" />
          <div className="min-w-0 flex-1">
            <strong className="block text-[15px] leading-tight font-semibold">FaraDigm</strong>
            <small className="block text-[12.5px] text-white/65">Ask us about our products</small>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close chat"
            className="grid size-8 cursor-pointer place-items-center rounded-full text-xl leading-none text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            ×
          </button>
        </div>
        {/* Chat content goes here */}
        <div className="p-4">
          <p className="m-0 mb-4 inline-block max-w-[85%] rounded-xl rounded-tl-sm bg-surface-alt px-3.5 py-2.5 text-[14.5px] leading-[1.5] text-ink">
            Hello. How can we help you today?
          </p>
          <div className="grid gap-2">
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="rounded-lg border px-3.5 py-2.5 text-sm font-semibold text-heading no-underline transition-colors hover:border-brand-cyan"
            >
              Send an enquiry →
            </Link>
            <a
              href={`https://wa.me/${site.whatsappNumber}`}
              target="_blank"
              rel="noopener"
              className="rounded-lg border px-3.5 py-2.5 text-sm font-semibold text-heading no-underline transition-colors hover:border-brand-cyan"
            >
              Talk to an engineer on WhatsApp →
            </a>
          </div>
        </div>
      </div>

      {/* The logo is a square JPG with white corners; the rounded clip hides them */}
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Close chat' : 'Chat with FaraDigm'}
        className={cn(
          'fixed right-[22px] bottom-[22px] z-50 size-[60px] cursor-pointer overflow-hidden rounded-[24%] border-0 bg-brand-navy p-0 shadow-[0_10px_28px_-6px_rgba(3,2,47,.45)] transition-[opacity,translate,scale,visibility] duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-cyan active:scale-95 max-sm:right-4 max-sm:bottom-4 max-sm:size-14',
          shown ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-3 opacity-0',
        )}
      >
        <img src={LOGO} alt="" width="60" height="60" className="block size-full" />
      </button>
    </>
  );
}
