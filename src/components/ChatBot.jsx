import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { site } from '../data/content.js';
import { cn } from '../lib/env.js';
import { ChatChibi } from './CeoChibi.jsx';

const GREETING = 'Hi, welcome to FaraDigm. What are you powering?';

/**
 * The chat panel, fixed bottom right. It has no button of its own (the round navy chat button was removed on
 * 3 Dec 2026, at the user's request): the CEO mini character (components/CeoChibi.jsx) opens it with a
 * 'faradigm:open-chat' event, and hides while it is open ('faradigm:chat-state').
 * The panel's content is a placeholder for now (a greeting and two ways to reach the team).
 * Escape or the × closes it, and focus goes back to whatever opened it (the CEO).
 */
export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const opener = useRef(null); // the element that had focus when the chat opened
  const closeBtn = useRef(null);

  const close = () => {
    setOpen(false);
    opener.current?.focus?.();
  };

  useEffect(() => {
    if (!open) return undefined;
    // Into the panel, for keyboard and screen-reader users. A moment later: until its fade-in starts the panel is
    // still visibility: hidden, and focus() on a hidden element does nothing
    const later = setTimeout(() => closeBtn.current?.focus(), 60);
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(later);
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const onOpen = () => {
      opener.current = document.activeElement;
      setOpen(true);
    };
    window.addEventListener('faradigm:open-chat', onOpen);
    return () => window.removeEventListener('faradigm:open-chat', onOpen);
  }, []);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('faradigm:chat-state', { detail: { open } }));
  }, [open]);

  return (
    // The corner the panel sits in. It holds the panel and, against the panel's left side, the CEO mini character
    // (4 Dec 2026, on request: he stands beside the open chat, 24 px clear of it; on phones, where the panel fills the width, he stands
    // on its top edge at the left, scaled down as everywhere on phones). Clicks pass through the corner itself.
    <div className="pointer-events-none fixed right-[22px] bottom-[22px] z-50 w-[min(360px,calc(100vw-32px))] max-sm:right-4 max-sm:bottom-4">
      <div className="absolute right-full bottom-0 mr-6 max-sm:right-auto max-sm:bottom-full max-sm:left-2 max-sm:mr-0 max-sm:-mb-1 max-sm:origin-bottom-left max-sm:scale-[.68]">
        <ChatChibi open={open} />
      </div>
      <div
        role="dialog"
        aria-label="Chat with FaraDigm"
        aria-hidden={!open}
        className={cn(
          'relative z-10 overflow-hidden rounded-2xl border border-border bg-surface-raised transition-[opacity,transform,visibility] duration-200',
          open ? 'pointer-events-auto visible translate-y-0 opacity-100' : 'invisible translate-y-2 opacity-0',
        )}
      >
        <div className="flex items-center gap-3 bg-brand-navy px-4 py-3.5 text-white">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/12 text-brand-cyan">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
              <path d="M21 12a8 8 0 0 1-8 8H4l1.8-3.2A8 8 0 1 1 21 12Z" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block text-[15px] leading-tight font-semibold">FaraDigm</strong>
            <small className="block text-[12px] text-white/70">Talk to our team</small>
          </div>
          <button
            ref={closeBtn}
            type="button"
            onClick={close}
            aria-label="Close chat"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round]">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="p-4">
          <p className="m-0 mb-4 max-w-[88%] rounded-2xl rounded-tl-sm bg-surface-alt px-3.5 py-2.5 text-[14px] leading-[1.55] text-ink">
            {GREETING}
          </p>
          <div className="grid gap-2">
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5 text-sm font-semibold text-heading no-underline transition-colors hover:border-brand-cyan hover:bg-surface-alt"
            >
              <span>Send an enquiry</span>
              <span aria-hidden="true" className="text-brand-cyan">→</span>
            </Link>
            <a
              href={`https://wa.me/${site.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5 text-sm font-semibold text-heading no-underline transition-colors hover:border-brand-cyan hover:bg-surface-alt"
            >
              <span>Talk to an engineer on WhatsApp</span>
              <span aria-hidden="true" className="text-brand-cyan">→</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
