import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { site } from '../data/content.js';
import { cn } from '../lib/env.js';
import { gsap, MOTION } from '../lib/motion.js';
import useScrollValue from '../hooks/useScrollValue.js';
import PlasmaSprite, { PlasmaFace } from './PlasmaSprite.jsx';

// The button stays out of the first screen and appears once the visitor scrolls on to the second
const pastFirstScreen = () => window.scrollY > window.innerHeight * 0.8;
const GREETING = 'Hi, I’m Volt, a little ball of FaraDigm plasma. Fully charged and ready to help. What are you powering?';
const TEASER = 'Come closer. I’m fully charged.';
const TEASED = 'faradigm:chat-teased'; // the teaser shows once per visit

/**
 * The chat button, fixed bottom right: Volt, a living ball of plasma (PlasmaSprite), opens a small chat panel
 * above it. Lightning reaches out to the pointer as it comes near, hovering makes Volt surge, and a click fires a
 * bolt up to the panel as it opens; the first time Volt appears in a visit it says hello in a small bubble. In the
 * panel Volt greets the visitor, the words scrambling in like a charging display.
 * The panel's content is a placeholder for now (a greeting and two ways to reach the team).
 * Escape or the × closes it, and focus goes back to the button. Hidden on the first screen of every page.
 */
export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [zaps, setZaps] = useState(0);
  const [zapping, setZapping] = useState(false); // the > < face, just after a click
  const [talking, setTalking] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const panelId = useId();
  const button = useRef(null);
  const greeting = useRef(null);
  const face = useRef(null);
  const panel = useRef(null);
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

  // The teaser: once per visit, a moment after Farad first appears, for a few seconds
  useEffect(() => {
    if (!shown || open) return undefined;
    let seen = true;
    try { seen = sessionStorage.getItem(TEASED) === '1'; } catch { /* storage blocked: skip the teaser */ }
    if (seen) return undefined;
    const t1 = setTimeout(() => {
      setTeaser(true);
      try { sessionStorage.setItem(TEASED, '1'); } catch { /* as above */ }
    }, 1200);
    const t2 = setTimeout(() => setTeaser(false), 7200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [shown, open]);

  // Opening: the greeting scrambles into place while Farad talks
  useEffect(() => {
    if (!open || !greeting.current) return undefined;
    setTeaser(false);
    if (!window.matchMedia(MOTION).matches) return undefined;
    setTalking(true);
    greeting.current.textContent = '';
    const tween = gsap.to(greeting.current, {
      scrambleText: { text: GREETING, chars: '01+−', speed: 0.6, revealDelay: 0.1 },
      duration: 1.6,
      delay: 0.15,
      ease: 'none',
      onComplete: () => setTalking(false),
    });
    return () => { tween.kill(); setTalking(false); if (greeting.current) greeting.current.textContent = GREETING; };
  }, [open]);

  // A click: the strike, and the squeezed face for a moment
  const zap = () => {
    setZaps((z) => z + 1);
    setZapping(true);
    setTimeout(() => setZapping(false), 650);
  };
  const mood = zapping ? 'zap' : hover || open ? 'excited' : 'idle';

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    <>
      <div
        ref={panel}
        id={panelId}
        role="dialog"
        aria-label="Chat with FaraDigm"
        className={cn(
          'fixed right-[22px] bottom-[112px] z-50 w-[min(360px,calc(100vw-32px))] origin-bottom-right overflow-hidden rounded-xl border bg-surface-raised shadow-[0_24px_60px_-20px_rgba(3,2,47,.35)] transition-[opacity,scale,visibility] duration-200 max-sm:right-4 max-sm:bottom-[100px]',
          open ? 'visible scale-100 opacity-100' : 'invisible scale-95 opacity-0',
        )}
      >
        <div className="flex items-center gap-3 bg-brand-navy px-4 py-3 text-white">
          {/* Volt in miniature: a plasma ball in CSS, with the same face */}
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-[#5CC4F4]/70 bg-[radial-gradient(circle_at_50%_50%,#fff_0,#5CC4F4_18%,#2A27A0_45%,#03022F_100%)] shadow-[0_0_14px_rgba(0,152,222,.65)]">
            <PlasmaFace mood={talking ? 'excited' : 'idle'} talking={talking} className="size-7" />
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block text-[15px] leading-tight font-semibold">Volt · FaraDigm</strong>
            <small className="flex items-center gap-1.5 text-[12.5px] text-white/65">
              <i aria-hidden="true" className={cn('size-2 rounded-full bg-[#5CC4F4]', open && 'motion-safe:animate-pulse')} />
              Charged and online
            </small>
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
          <p ref={greeting} className="m-0 mb-4 inline-block max-w-[88%] rounded-xl rounded-tl-sm bg-surface-alt px-3.5 py-2.5 text-[14.5px] leading-[1.5] text-ink">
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

      {/* The plasma orb and its lightning, drawn behind the button */}
      <PlasmaSprite buttonRef={button} faceRef={face} panelRef={panel} active={shown} hover={hover || open} strike={zaps} />

      {/* Volt says hello: once per visit, beside the button */}
      <p
        aria-hidden="true"
        className={cn(
          'pointer-events-none fixed right-[98px] bottom-[40px] z-50 m-0 origin-bottom-right rounded-xl rounded-br-sm bg-brand-navy px-3.5 py-2 text-[13.5px] font-semibold whitespace-nowrap text-white shadow-[0_14px_30px_-12px_rgba(3,2,47,.5)] transition-[opacity,scale,translate] duration-300 max-sm:right-[84px] max-sm:bottom-[36px]',
          teaser && shown && !open ? 'translate-x-0 scale-100 opacity-100' : 'translate-x-2 scale-90 opacity-0',
        )}
      >
        {TEASER}
      </p>

      <button
        ref={button}
        type="button"
        onClick={() => { setOpen((o) => !o); zap(); }}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Close chat' : 'Chat with FaraDigm'}
        className={cn(
          'fixed right-[22px] bottom-[22px] z-50 grid size-16 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 transition-[opacity,visibility] duration-300 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-cyan max-sm:right-4 max-sm:bottom-4 max-sm:size-14',
          shown ? 'visible opacity-100' : 'invisible opacity-0',
        )}
      >
        {/* The face: PlasmaSprite moves this wrapper so the face floats with the orb and leans to the pointer */}
        <span ref={face} className="block size-[40px] will-change-transform max-sm:size-[36px]">
          <PlasmaFace mood={mood} className="block size-full" />
        </span>
      </button>
    </>
  );
}
