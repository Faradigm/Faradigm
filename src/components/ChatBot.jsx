import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { site } from '../data/content.js';
import { cn } from '../lib/env.js';
import useScrollValue from '../hooks/useScrollValue.js';

// The button stays out of the first screen and appears once the visitor scrolls on to the second
const pastFirstScreen = () => window.scrollY > window.innerHeight * 0.8;
const GREETING = 'Hi, welcome to FaraDigm. What are you powering?';

/**
 * The chat button, fixed bottom right: a plain navy circle that opens a small chat panel above it.
 * The panel's content is a placeholder for now (a greeting and two ways to reach the team).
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

  // The walking CEO (components/Mascot.jsx) opens the chat with a 'faradigm:open-chat' event, and hides while it is open
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('faradigm:open-chat', onOpen);
    return () => window.removeEventListener('faradigm:open-chat', onOpen);
  }, []);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('faradigm:chat-state', { detail: { open } }));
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
          'fixed right-[22px] bottom-[92px] z-50 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-xl border bg-surface-raised shadow-[0_24px_60px_-20px_rgba(3,2,47,.35)] max-sm:right-4 max-sm:bottom-[84px]',
          open ? 'visible' : 'invisible',
        )}
      >
        <div className="flex items-center gap-3 bg-brand-navy px-4 py-3 text-white">
          <div className="min-w-0 flex-1">
            <strong className="block text-[15px] leading-tight font-semibold">FaraDigm</strong>
            <small className="block text-[12.5px] text-white/65">Talk to our team</small>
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
          <p className="m-0 mb-4 inline-block max-w-[88%] rounded-xl rounded-tl-sm bg-surface-alt px-3.5 py-2.5 text-[14.5px] leading-[1.5] text-ink">
            {GREETING}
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

      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Close chat' : 'Chat with FaraDigm'}
        className={cn(
          'fixed right-[22px] bottom-[22px] z-50 grid size-14 cursor-pointer place-items-center rounded-full border-0 bg-brand-navy p-0 text-white shadow-popover transition-colors duration-200 hover:bg-[#1B1880] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-cyan max-sm:right-4 max-sm:bottom-4 max-sm:size-[52px]',
          shown ? 'visible' : 'invisible',
        )}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
          <path d="M21 12a8 8 0 0 1-8 8H4l1.8-3.2A8 8 0 1 1 21 12Z" />
        </svg>
      </button>
    </>
  );
}
