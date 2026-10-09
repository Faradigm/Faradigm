import { useEffect, useRef, useState } from 'react';
import heroBg from '../assets/hero-bg.webp';
import heroBgSmall from '../assets/hero-bg-sm.webp';
import { filmScenes, heroChecks } from '../data/content.js';
import { cn, hasIntersectionObserver, prefersReducedMotion } from '../lib/env.js';
import Reveal from './ui/Reveal.jsx';
import Rail from './ui/Rail.jsx';
import Button from './ui/Button.jsx';
import { Wrap } from './ui/Layout.jsx';

// Every film picture as a URL (each file is only downloaded once its scene comes up)
const films = import.meta.glob('../assets/film/*.webp', { eager: true, query: '?url', import: 'default' });
const film = (name) => films[`../assets/film/${name}.webp`];
const sources = filmScenes.map((s) =>
  s.img ? { large: film(s.img), small: film(`${s.img}-sm`) } : { large: heroBg, small: heroBgSmall },
);

const pad = (n) => String(n).padStart(2, '0');

/**
 * The home page hero as a short film: full-screen pictures of where FaraDigm storage works cross-fade under
 * a navy shade, each slowly panning, with a progress bar per scene. A scene's bar filling up is what moves
 * the film on, so pausing (the button, or the hero scrolling off screen) freezes the picture and the bar together.
 */
export default function Hero() {
  const heroRef = useRef(null);
  const [visible, setVisible] = useState(true);
  const [playing, setPlaying] = useState(!prefersReducedMotion);
  // The scene showing, and the one before it (still fading out, so it keeps its pan)
  const [[scene, prev], setScenes] = useState([0, -1]);
  // Scenes whose picture may be downloaded: the current one and the next, so each is ready before its turn
  const [loaded, setLoaded] = useState(() => new Set([0, 1]));

  useEffect(() => {
    if (!hasIntersectionObserver) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(heroRef.current);
    return () => io.disconnect();
  }, []);

  const show = (n) => {
    if (n === scene) return;
    setScenes([n, scene]);
    setLoaded((had) => (had.has(n) && had.has((n + 1) % filmScenes.length) ? had : new Set([...had, n, (n + 1) % filmScenes.length])));
  };
  const next = () => show((scene + 1) % filmScenes.length);
  const current = filmScenes[scene];

  return (
    <section
      ref={heroRef}
      id="home"
      data-theme="dark"
      aria-roledescription="carousel"
      aria-label="FaraDigm at work"
      className={cn(
        'relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-brand-navy-deep pt-[120px] max-sm:pt-[100px] short-landscape:min-h-0 short-landscape:pt-[100px]',
        (!visible || !playing) && 'is-paused',
      )}
    >
      {/* The pictures. Only the current one is opaque; the one before it fades out underneath. */}
      <div aria-hidden="true" className="absolute inset-0 -z-20">
        {filmScenes.map((s, i) => (
          <div key={s.id} className={cn('absolute inset-0 opacity-0 transition-opacity duration-[1400ms] ease-out', i === scene && 'opacity-100')}>
            {loaded.has(i) && (
              <img
                src={sources[i].large}
                srcSet={`${sources[i].small} 960w, ${sources[i].large} 1920w`}
                sizes="100vw"
                alt=""
                decoding="async"
                {...(i === 0 ? { fetchPriority: 'high' } : {})}
                // The pan class comes off once a scene has faded out, so it starts afresh when that scene comes round again
                className={cn('size-full scale-[1.03] object-cover', (i === scene || i === prev) && 'animate-film-pan')}
              />
            )}
          </div>
        ))}
      </div>
      {/* Navy shade: darkest behind the words on the left and along the bottom, lighter on the right so the picture shows */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(26,14,74,.92)_0%,rgba(26,14,74,.68)_42%,rgba(26,14,74,.16)_100%),linear-gradient(0deg,rgba(26,14,74,.85),rgba(26,14,74,0)_48%)] max-md:bg-[linear-gradient(90deg,rgba(26,14,74,.88),rgba(26,14,74,.6)),linear-gradient(0deg,rgba(26,14,74,.9),rgba(26,14,74,0)_60%)]"
      />

      <Wrap className="pb-14 max-sm:pb-9">
        <div className="max-w-[660px]">
          {/* One line on every phone: the text shrinks with the screen (down to 9.5px at 320px) instead of wrapping */}
          <Reveal className="mb-6 inline-flex max-w-full items-center gap-2 rounded-pill border border-white/30 py-1.5 pr-3.5 pl-1.5 font-mono text-xs tracking-[.06em] whitespace-nowrap text-muted max-sm:gap-1.5 max-sm:pr-3 max-sm:text-[clamp(9.5px,2.95vw,12px)] max-sm:tracking-normal">
            <b className="shrink-0 rounded-pill bg-action px-2.5 py-1 font-mono text-[11px] font-medium tracking-[.12em] text-brand-navy uppercase max-sm:px-2 max-sm:text-[clamp(9px,2.7vw,11px)] max-sm:tracking-[.08em]">JS55555</b>
            MIL grade qualified ultracapacitors
          </Reveal>
          <Reveal as="h1" delay={1} className="mb-6 text-[clamp(2.5rem,5.2vw,4.4rem)] leading-[1.02] tracking-[-.025em] max-xs:text-[2.3rem]">
            Ushering a{' '}
            {/* The key phrase gets a charging underline once the headline is revealed */}
            <span className="text-accent transition-[background-size] delay-700 duration-[1200ms] ease-[cubic-bezier(.2,.7,.2,1)] [background:linear-gradient(var(--color-brand-cyan),var(--color-brand-cyan))_0_92%/0_4px_no-repeat] group-data-[in]/reveal:[background-size:100%_4px]">
              paradigm change
            </span>{' '}
            in{' '}
            {/* A band of cyan light sweeps across the words every few seconds */}
            <span className="animate-shimmer bg-[linear-gradient(100deg,var(--ink-heading)_40%,var(--color-brand-cyan)_50%,var(--ink-heading)_60%)] bg-[length:200%_100%] bg-clip-text pr-[.08em] text-transparent">
              energy storage.
            </span>
          </Reveal>
          <Rail short />
          <Reveal as="p" delay={2} className="mb-9 max-w-[560px] text-xl leading-[30px] text-[#E4E1F0] max-sm:text-[1.05rem] max-sm:leading-[1.6]">
            Ultracapacitors, power modules and energy storage systems, made in India. Trusted by the Indian Army and DRDO labs for pulse power, engine starting and backup power.
          </Reveal>
          <Reveal delay={3} className="flex flex-wrap gap-4">
            <Button to="/products" arrow lean className="max-sm:flex-auto">Explore products</Button>
            <Button to="/contact" variant="secondary" lean className="max-sm:flex-auto">Contact us</Button>
          </Reveal>
          <Reveal as="ul" delay={3} className="mt-9 flex flex-wrap gap-x-6 gap-y-3 max-sm:mt-7 max-sm:gap-x-[18px] max-sm:gap-y-2.5">
            {heroChecks.map((c) => (
              <li key={c} className="inline-flex items-center gap-2.5 text-sm leading-5 text-[#D7D2EE] max-sm:text-[13.5px]">
                <span className="grid size-5 shrink-0 place-items-center bg-white/10 text-xs font-semibold text-brand-cyan">✓</span>
                {c}
              </li>
            ))}
          </Reveal>
        </div>
      </Wrap>

      {/* The scene bar: what is showing, whose photo it is, a pause button, and one bar per scene to jump to */}
      <Wrap className="pb-7 max-sm:pb-6">
        <div className="mb-2.5 flex items-center gap-x-4 gap-y-1 max-sm:flex-wrap">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause the film' : 'Play the film'}
            className="grid size-9 shrink-0 place-items-center rounded-full border-[1.5px] border-white/60 text-white transition-colors duration-200 hover:border-white hover:bg-white/10"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="size-3.5">
              {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 3l8 5-8 5z" />}
            </svg>
          </button>
          <p aria-live={playing ? 'off' : 'polite'} className="m-0 flex min-w-0 items-baseline gap-3.5 font-mono text-xs leading-tight font-medium tracking-[.14em] text-white uppercase max-sm:text-[11px]">
            <span className="text-[#B9B2DE]">{pad(scene + 1)} / {pad(filmScenes.length)}</span>
            <span className="truncate">{current.label}</span>
          </p>
          {current.credit && (
            <a
              href={current.credit.href}
              target="_blank"
              rel="noopener"
              className="ml-auto font-mono text-[10.5px] tracking-[.04em] text-white/55 transition-colors hover:text-white max-sm:ml-[52px] max-sm:w-full"
            >
              Photo: {current.credit.by} · {current.credit.licence}
            </a>
          )}
        </div>
        <div className="grid gap-2 max-sm:gap-1" style={{ gridTemplateColumns: `repeat(${filmScenes.length}, minmax(0, 1fr))` }}>
          {filmScenes.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => show(i)}
              aria-label={`Scene ${i + 1}: ${s.label}`}
              aria-current={i === scene || undefined}
              className="group/bar py-2"
            >
              <i className="block h-0.5 overflow-hidden bg-white/25 transition-colors group-hover/bar:bg-white/45">
                <span
                  key={i === scene ? `run-${scene}` : 'idle'}
                  onAnimationEnd={i === scene ? next : undefined}
                  className={cn(
                    'block h-full origin-left bg-white',
                    i < scene ? 'scale-x-100' : 'scale-x-0',
                    // With reduced motion the film stays put: the current bar is simply full
                    i === scene && (prefersReducedMotion ? 'scale-x-100' : 'animate-film-bar'),
                  )}
                />
              </i>
            </button>
          ))}
        </div>
      </Wrap>
    </section>
  );
}
