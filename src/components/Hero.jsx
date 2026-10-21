import { useEffect, useRef, useState } from 'react';
import heroBg from '../assets/hero-bg.webp';
import heroBgSmall from '../assets/hero-bg-sm.webp';
import { areaNames, filmScenes } from '../data/content.js';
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

// How long each scene shows before the next fades in
const SCENE_MS = 6000;

/**
 * The home page hero as a short film: full-screen pictures of where FaraDigm storage works cross-fade under
 * a navy shade, each slowly panning. The film moves on by itself and stops while the hero is off screen;
 * with reduced motion it stays on the first picture.
 */
export default function Hero() {
  const heroRef = useRef(null);
  const [visible, setVisible] = useState(true);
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

  // Next scene after SCENE_MS; the timer restarts from scratch whenever the hero comes back on screen
  useEffect(() => {
    if (prefersReducedMotion || !visible) return undefined;
    const t = setTimeout(() => {
      const n = (scene + 1) % filmScenes.length;
      setScenes([n, scene]);
      setLoaded((had) => (had.has(n) && had.has((n + 1) % filmScenes.length) ? had : new Set([...had, n, (n + 1) % filmScenes.length])));
    }, SCENE_MS);
    return () => clearTimeout(t);
  }, [scene, visible]);

  const current = filmScenes[scene];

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
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(3,2,47,.92)_0%,rgba(3,2,47,.68)_42%,rgba(3,2,47,.16)_100%),linear-gradient(0deg,rgba(3,2,47,.85),rgba(3,2,47,0)_48%)] max-md:bg-[linear-gradient(90deg,rgba(3,2,47,.88),rgba(3,2,47,.6)),linear-gradient(0deg,rgba(3,2,47,.9),rgba(3,2,47,0)_60%)]"
      />

      <Wrap className="pb-14 max-sm:pb-9">
        <div className="max-w-[660px]">
          {/* The three areas: one line on wide screens, stacked one per line on phones (where the dots are dropped) */}
          <Reveal as="p" className="mt-0 mb-6 inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 rounded-pill border border-white/30 px-4 py-1.5 font-mono text-xs leading-5 tracking-[.12em] text-white uppercase max-sm:flex-col max-sm:items-start max-sm:gap-y-0.5 max-sm:rounded-[14px] max-sm:px-3.5 max-sm:py-2 max-sm:text-[10.5px] max-sm:tracking-[.08em]">
            {areaNames.map((name, i) => (
              <span key={name} className="inline-flex items-center gap-x-2.5">
                {i > 0 && <i aria-hidden="true" className="text-[#5CC4F4] not-italic max-sm:hidden">·</i>}
                {name}
              </span>
            ))}
          </Reveal>
          {/* Shown in capitals by CSS; the text itself stays in sentence case, which is what search engines and screen readers get */}
          <Reveal as="h1" delay={1} className="mb-6 text-[clamp(2.5rem,5.2vw,4.4rem)] leading-[1.02] tracking-[-.025em] uppercase max-xs:text-[2.3rem]">
            <span className="block">Direct current</span>{' '}
            <span className="text-accent">specialist</span>
            <span className="text-brand-cyan">.</span>
          </Reveal>
          {/* One rail under the headline, drawn like the logo's: + in the middle, then − */}
          <Rail short className="mb-6" />
          <Reveal as="p" delay={2} className="mb-9 max-w-[600px] text-xl leading-[30px] text-[#E4E1F0] max-sm:text-[1.05rem] max-sm:leading-[1.6] [&_b]:font-semibold [&_b]:text-white">
            One specialist for the whole DC chain: the <b>storage device</b> that holds the energy, the <b>system</b> that puts it to work and the <b>converter</b> that delivers it. Made in India.
          </Reveal>
          <Reveal delay={3} className="flex flex-wrap gap-4">
            <Button to="/products" arrow lean className="max-sm:flex-auto">Explore products</Button>
            <Button to="/contact" variant="secondary" lean className="max-sm:flex-auto">Contact us</Button>
          </Reveal>
        </div>
      </Wrap>

      {/* Credit for the photo showing, as its licence asks. The row keeps its height when a scene has no credit,
          so the words above don't move as the film plays. */}
      <Wrap className="flex h-10 items-start justify-end">
        {current.credit && (
          <a href={current.credit.href} target="_blank" rel="noopener" className="font-mono text-[10.5px] tracking-[.04em] text-white/55 transition-colors hover:text-white">
            Photo: {current.credit.by} · {current.credit.licence}
          </a>
        )}
      </Wrap>
    </section>
  );
}
