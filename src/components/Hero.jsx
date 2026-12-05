import { useEffect, useRef, useState } from 'react';
import heroBg from '../assets/hero-bg.webp';
import heroBgSmall from '../assets/hero-bg-sm.webp';
import { areaNames, filmScenes } from '../data/content.js';
import { cn, hasIntersectionObserver, prefersReducedMotion } from '../lib/env.js';
import { introOut, onIntroOut } from '../lib/intro.js';
import Reveal from './ui/Reveal.jsx';
import Rail from './ui/Rail.jsx';
import Button from './ui/Button.jsx';
import { Wrap } from './ui/Layout.jsx';

// Every film picture as a URL (each file is only downloaded once its scene comes up)
const films = import.meta.glob('../assets/film/*.webp', { eager: true, query: '?url', import: 'default' });
const film = (name) => films[`../assets/film/${name}.webp`];
// Real pixel widths, so the browser picks the right file for the screen. Most large pictures are 1920 wide
// and most small ones 960; these are the exceptions (never upscaled past their originals).
const LARGE_W = { showcase: 1536, 'fuel-cell': 1600 };
const sources = filmScenes.map((s) =>
  s.img
    ? { large: film(s.img), small: film(`${s.img}-sm`), largeW: LARGE_W[s.img] || 1920, smallW: 960 }
    : { large: heroBg, small: heroBgSmall, largeW: 1672, smallW: 900 },
);

// How long each scene shows before the next fades in
const SCENE_MS = 6000;

/** One headline word rising out of its own mask; `i` staggers the words (index.css, .hero-word). */
function Word({ i, children }) {
  return <span className="hero-word"><span style={{ animationDelay: `${0.15 + i * 0.16}s` }}>{children}</span></span>;
}

/**
 * The home page hero as a short film: full-screen pictures of where FaraDigm storage works cross-fade under
 * a navy shade, each slowly panning. The film moves on by itself, pauses while the hero is off screen, and
 * after playing every scene once it returns to the first picture and stays there. With reduced motion it
 * stays on the first picture.
 */
export default function Hero() {
  const heroRef = useRef(null);
  const [visible, setVisible] = useState(true);
  // The scene showing, and the one before it (still fading out, so it keeps its pan)
  const [[scene, prev], setScenes] = useState([0, -1]);
  // Scenes whose picture may be downloaded: the current one and the next, so each is ready before its turn
  const [loaded, setLoaded] = useState(() => new Set([0, 1]));
  // The film holds its first scene while the opening intro covers the page, so that scene gets its full time
  const [uncovered, setUncovered] = useState(introOut);
  useEffect(() => (uncovered ? undefined : onIntroOut(() => setUncovered(true))), [uncovered]);

  useEffect(() => {
    if (!hasIntersectionObserver) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(heroRef.current);
    return () => io.disconnect();
  }, []);

  // The film plays every scene once, then comes back to the first picture and rests there
  const [finished, setFinished] = useState(false);

  // Next scene after SCENE_MS; the timer restarts from scratch whenever the hero comes back on screen
  useEffect(() => {
    if (prefersReducedMotion || finished || !visible || !uncovered) return undefined;
    const t = setTimeout(() => {
      const n = (scene + 1) % filmScenes.length;
      setScenes([n, scene]);
      if (n === 0) {
        setFinished(true); // back on the opening picture (already downloaded): stop here
        return;
      }
      setLoaded((had) => (had.has(n) && had.has((n + 1) % filmScenes.length) ? had : new Set([...had, n, (n + 1) % filmScenes.length])));
    }, SCENE_MS);
    return () => clearTimeout(t);
  }, [scene, visible, uncovered, finished]);

  return (
    <section
      ref={heroRef}
      id="home"
      data-theme="dark"
      aria-label="FaraDigm at work"
      className={cn(
        'relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-brand-navy-deep pt-[120px] max-sm:pt-[100px] short-landscape:min-h-0 short-landscape:pt-[100px]',
        !visible && 'is-paused',
      )}
    >
      {/* The pictures. Only the current one is opaque; the one before it fades out underneath. They start below
          the fixed header bar (76px), so no picture loses its top edge behind it. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 bottom-0 -z-20">{/* from the very top, under the fixed header (5 Dec 2026; top-[76px], the header's old height, left a navy strip) */}
        {filmScenes.map((s, i) => (
          <div key={s.id} className={cn('absolute inset-0 opacity-0 transition-opacity duration-[1400ms] ease-out', i === scene && 'opacity-100')}>
            {loaded.has(i) && (
              <img
                src={sources[i].large}
                srcSet={`${sources[i].small} ${sources[i].smallW}w, ${sources[i].large} ${sources[i].largeW}w`}
                sizes="100vw"
                alt=""
                decoding="async"
                // A scene's `focus` is only for screens narrower than desktop, where the picture is cropped most
                style={s.focus ? { '--focus': s.focus } : undefined}
                // The opening picture first; the next one (fetched early so it is ready in time) never competes with it
                fetchPriority={i === 0 ? 'high' : 'low'}
                // The pan class comes off once a scene has faded out, so it starts afresh when that scene comes round again
                className={cn(
                  'size-full object-cover',
                  s.focus && 'max-lg:object-[var(--focus)]',
                  s.zoom === 'gentle' ? 'scale-100' : 'scale-[1.03]',
                  (i === scene || i === prev) && (s.zoom === 'gentle' ? 'animate-film-zoom' : 'animate-film-pan'),
                )}
              />
            )}
          </div>
        ))}
      </div>
      {/* Navy shade: darkest behind the words on the left and along the bottom, lighter on the right so the picture shows */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(3,2,47,.92)_0%,rgba(3,2,47,.68)_42%,rgba(3,2,47,.16)_100%),linear-gradient(0deg,rgba(3,2,47,.85),rgba(3,2,47,0)_48%)] max-md:bg-[linear-gradient(90deg,rgba(3,2,47,.88),rgba(3,2,47,.6)),linear-gradient(0deg,rgba(3,2,47,.9),rgba(3,2,47,0)_60%)]"
      />

      <Wrap className="pb-24 max-sm:pb-[76px]">
        <div className="max-w-[700px]">
          {/* The three areas: one line on wide screens, stacked one per line on phones (where the dots are dropped) */}
          <Reveal as="p" className="mt-0 mb-6 inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 rounded-pill border border-white/30 px-4 py-1.5 font-mono text-xs leading-5 tracking-[.12em] text-white uppercase max-sm:flex-col max-sm:items-start max-sm:gap-y-0.5 max-sm:rounded-[14px] max-sm:px-3.5 max-sm:py-2 max-sm:text-[10.5px] max-sm:tracking-[.08em]">
            {/* A small power-on light, pulsing gently */}
            <i aria-hidden="true" className="hero-live max-sm:hidden" />
            {areaNames.map((name, i) => (
              <span key={name} className="inline-flex items-center gap-x-2.5">
                {i > 0 && <i aria-hidden="true" className="text-[#5CC4F4] not-italic max-sm:hidden">·</i>}
                {name}
              </span>
            ))}
          </Reveal>
          {/* Shown in capitals by CSS; the text itself stays in sentence case, which is what search engines and screen readers get */}
          {/* Each word rises out of its own mask, one after another (they wait while the opening intro plays) */}
          <h1 className="mb-6 font-hero text-[clamp(2.5rem,5.2vw,4.4rem)] leading-[1.02] tracking-[-.01em] uppercase max-xs:text-[2.3rem]">
            {/* In the logo's red: the D and C of Direct Current (DC), as the logo picks out its F and D, and
                "specialist"; the full stop in the logo's cyan */}
            <span className="block"><Word i={0}><span className="text-brand-red">D</span>irect</Word> <Word i={1}><span className="text-brand-red">c</span>urrent</Word></span>{' '}
            <Word i={2}><span className="text-brand-red">specialist</span><span className="text-brand-cyan">.</span></Word>
          </h1>
          {/* One rail under the headline, drawn like the logo's: + in the middle, then − */}
          <Rail short className="mb-6" />
          <Reveal as="p" delay={2} className="mb-9 max-w-[600px] text-xl leading-[30px] text-[#E4E1F0] max-sm:text-[1.05rem] max-sm:leading-[1.6]">
            One domain. End-to-End expertise. Limitless possibilities.
          </Reveal>
          <Reveal delay={3} className="flex flex-wrap gap-4">
            <Button to="/products" arrow lean className="max-sm:flex-auto">Explore Products</Button>
            <Button to="/contact" variant="secondary" lean className="max-sm:flex-auto">Contact Us</Button>
          </Reveal>
        </div>
      </Wrap>
      {/* Scroll cue: a thin line with a dot of current dropping down it; goes to the next section */}
      <a href="#trusted" aria-label="Scroll to the next section" className="hero-cue absolute bottom-6 left-1/2 z-10 -translate-x-1/2 max-md:hidden short-landscape:hidden">
        <span className="font-mono text-[10px] tracking-[.24em] text-white/60 uppercase">Scroll</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
