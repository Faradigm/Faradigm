import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { introOut, onIntroOut, shownEarly } from '../../lib/intro.js';
import { gsap, useGSAP, MOTION, FINE } from '../../lib/motion.js';
import Button from '../ui/Button.jsx';
import { Wrap } from '../ui/Layout.jsx';
import { HERO_ITEMS as INDUSTRY_RANGES, rangePath } from '../../data/industries.js'; // C&I, EV, Data Centers, Mobility, R&D

const RANGE_MS = 3000; // the highlighted range (and its photo) moves on every 3 s (was 5 s; quickened 4 Nov 2026)

/**
 * The strip under the hero buttons (Home wireframe): C&I, EV, Data Centers, Mobility and R&D (20 Nov 2026); each name
 * opens its Industries page (R&D: About, Our DC Specialists). Each name takes its own width; when they do not all fit
 * (phones) the row scrolls sideways and keeps the highlighted one in view.
 * The highlighted one is white, with a cyan timer line along its top; ‹ › step it by hand. Just the names (the
 * "BESS offerings" / "Power Converter offerings" lines under them were taken off, 4 Nov 2026). `at` and `tick` live in
 * the hero, because the highlighted range also sets the photo behind it.
 */
function RangeStrip({ at, tick, running, onStep }) {
  const list = useRef(null);
  // Keep the highlighted name in view inside the row (the row only, never the page)
  useEffect(() => {
    const ol = list.current;
    const li = ol?.children[at];
    if (!ol || !li || ol.scrollWidth <= ol.clientWidth) return;
    ol.scrollTo({ left: li.offsetLeft - ol.offsetLeft - 8, behavior: 'smooth' });
  }, [at]);
  const btn = 'grid size-[42px] flex-none cursor-pointer place-items-center self-center rounded-full border border-white/35 bg-[rgba(3,2,47,.5)] text-xl leading-none text-white transition-colors duration-200 hover:border-brand-cyan hover:bg-brand-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC4F4] max-sm:size-[34px] max-sm:text-[17px]';
  return (
    <nav data-m="rise" aria-label="Industries" className="mt-9 flex max-w-[700px] items-stretch border-t border-white/25 will-change-transform max-sm:mt-8">
      <button type="button" aria-label="Previous range" onClick={() => onStep(-1)} className={`${btn} mt-2.5 mr-[18px] max-sm:mr-2`}>‹</button>
      <ol ref={list} className="m-0 flex min-w-0 flex-1 list-none gap-x-[clamp(14px,2.2vw,30px)] overflow-x-auto p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {INDUSTRY_RANGES.map((r, i) => {
          const on = i === at;
          return (
            <li key={r.id} className="flex-none">
              <Link
                to={r.to || rangePath(r)}
                aria-current={on ? 'true' : undefined}
                className="group/range relative -mt-px block pt-[18px] pr-2 pb-1.5 text-white no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC4F4]"
              >
                {/* The timer line: restarts with each new highlight (the key), and fills over the 3 s */}
                {on && running && <i key={tick} aria-hidden="true" className="absolute top-0 right-2 left-0 h-[3px] origin-left bg-[#5CC4F4] motion-safe:animate-[hero-tm_3s_linear_forwards] motion-reduce:hidden" />}
                {/* 19 Dec 2026 (lag on phones): the name dims by its opacity (45 %, 85 % on hover), not by a fading text
                    colour (was text-white/45, transition-colors), which the browser repainted frame by frame at every
                    change; an opacity fade runs off the main thread and looks the same on the navy */}
                <b className={`block font-display text-[clamp(1.05rem,1.6vw,1.32rem)] leading-tight font-extrabold tracking-[-.01em] whitespace-nowrap uppercase italic transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-45 group-hover/range:opacity-85'}`}>{r.name}</b>
              </Link>
            </li>
          );
        })}
      </ol>
      <button type="button" aria-label="Next range" onClick={() => onStep(1)} className={`${btn} mt-2.5 ml-2 max-sm:ml-1.5`}>›</button>
    </nav>
  );
}

// One span per letter, so the headline can be built and pulled apart letter by letter. (The red letters' glow flash
// as the intro lifted was removed on 20 Nov 2026, at the user's request: the letters stay plain.)
const letters = (text) => [...text].map((c, i) => (
  <span key={i} data-m="ch" className="inline-block will-change-transform">{c}</span>
));

/**
 * The home hero (Home wireframe): "Direct Current Specialists.", the line, Offering + Contact, and the C&I / EV strip.
 * The highlighted range's photo fills the hero behind the navy shade and fades across when the range changes (every
 * 3 s, or ‹ ›). As the opening intro uncovers the page the headline letters spin up one by one (no glow), then the
 * rest rises in; with a mouse the photo and the words drift apart in depth; scrolling away pulls the
 * headline apart and sinks the photo. The text is in the page from the start (search engines, reduced motion).
 */
export default function NextHero() {
  const root = useRef(null);
  // Only on the page load itself (react-router's first location has the key "default"), not when coming back to Home
  const { key } = useLocation();
  const [early] = useState(() => shownEarly && key === 'default');
  const [[at, tick, round], setAt] = useState([0, 0, 0]);
  const [running, setRunning] = useState(false);
  const n = INDUSTRY_RANGES.length;
  // `round` counts the passes through the ranges, so a range with several photos shows the next one each time
  const step = (d) => setAt(([i, t, r]) => [(i + d + n) % n, t + 1, r + (i + d >= n || i + d < 0 ? 1 : 0)]);

  // Which photos are in the page: the first one from the start, then (once the ranges turn) the one on screen and the
  // next in line, so each loads a few seconds before its turn. Mounting all of them at once made a phone fetch every
  // hero photo before the page had settled.
  const photoKey = (i, r) => `${i}-${r % [].concat(INDUSTRY_RANGES[i].hero).length}`;
  const [mounted, setMounted] = useState(() => new Set([photoKey(0, 0)]));
  useEffect(() => {
    if (!running) return;
    const keys = [photoKey(at, round), photoKey((at + 1) % n, round + (at + 1 >= n ? 1 : 0))];
    setMounted((m) => (keys.every((k) => m.has(k)) ? m : new Set([...m, ...keys])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, round, running]);

  // The ranges start turning once the intro uncovers the page (lib/intro.js)
  useEffect(() => {
    if (introOut()) setRunning(true);
    else return onIntroOut(() => setRunning(true));
    return undefined;
  }, []);
  // Only while the hero is on screen (17 Dec 2026): it kept changing, loading and scaling full-screen photos every 3 s
  // behind a visitor who was reading further down
  const [inSight, setInSight] = useState(true);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setInSight(e.isIntersecting));
    io.observe(root.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!running || !inSight || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => step(1), RANGE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, tick, running, inSight]);

  // Entrance, depth on the mouse, and the scroll-away
  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const chars = q('h1 [data-m=ch]');
      let scatter;
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'expo.out' },
        // The scroll-away is built only once the letters are in place, so it starts from their resting state
        onComplete: () => {
          scatter = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 } })
            .to(chars, { y: () => gsap.utils.random(-260, -60), x: () => gsap.utils.random(-140, 140), rotate: () => gsap.utils.random(-50, 50), opacity: 0, stagger: { each: 0.02, from: 'random' }, ease: 'power1.in' }, 0)
            .to(q('[data-m=rise]'), { y: -80, opacity: 0, stagger: 0.05, ease: 'power1.in' }, 0)
            .to(q('[data-m=stage]'), { scale: 1.12, yPercent: 12, ease: 'none' }, 0)
            .to(q('[data-m=sink]'), { opacity: 0.6, ease: 'none' }, 0);
        },
      });
      tl.from(q('[data-m=stage]'), { scale: 1.3, duration: 2.2, ease: 'power3.out' }, 0)
        .fromTo(q('[data-m=sink]'), { opacity: 0.85 }, { opacity: 0, duration: 2.2, ease: 'power3.out' }, 0)
        .from(chars, {
          yPercent: 130, rotateX: -100, rotateZ: () => gsap.utils.random(-30, 30), opacity: 0,
          transformOrigin: '50% 100%', transformPerspective: 600, stagger: 0.04, duration: 1.3,
        }, 0.1)
        .from(q('[data-m=rise]'), { y: 46, opacity: 0, stagger: 0.12, duration: 1.1 }, 0.7)
        .from(q('[data-m=rail]'), { scaleX: 0, transformOrigin: '0 50%', duration: 1.4 }, 0.8);
      let off;
      // Already on screen before the app started (phones, lib/intro.js): jump to the end instead of hiding the words
      // and bringing them back in. The scroll-away is still built (onComplete).
      if (early) tl.progress(1);
      else if (introOut()) tl.play();
      else off = onIntroOut(() => tl.play());
      return () => { off?.(); scatter?.scrollTrigger?.kill(); scatter?.kill(); };
    });
    mm.add(`${MOTION} and ${FINE}`, () => {
      const el = root.current;
      const sx = gsap.quickTo(q('[data-m=depth]'), 'x', { duration: 1, ease: 'power3' });
      const sy = gsap.quickTo(q('[data-m=depth]'), 'y', { duration: 1, ease: 'power3' });
      const tx = gsap.quickTo(q('[data-m=words]'), 'x', { duration: 1, ease: 'power3' });
      const ty = gsap.quickTo(q('[data-m=words]'), 'y', { duration: 1, ease: 'power3' });
      const move = (e) => {
        const nx = e.clientX / innerWidth - 0.5;
        const ny = e.clientY / innerHeight - 0.5;
        sx(nx * -36); sy(ny * -24); tx(nx * 14); ty(ny * 10);
      };
      el.addEventListener('pointermove', move);
      return () => el.removeEventListener('pointermove', move);
    });
  }, { scope: root });

  return (
    <section ref={root} id="home" data-theme="dark" aria-label="FaraDigm: C&I, EV, Data Centers, Mobility and R&D" className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-brand-navy-deep pt-[120px] text-white max-sm:pt-[100px]">
      {/* One photo per range, stacked; the highlighted range's photo shows and the other fades out */}
      {/* From the very top, under the fixed header (5 Dec 2026): it began at 76px, the header's old height, and once
          the header was made shorter (27 Nov) a navy strip showed between the header and the photo */}
      <div aria-hidden="true" data-m="stage" className="absolute inset-x-0 top-0 bottom-0 -z-20 overflow-hidden will-change-transform">
        {/* -inset-5: 20 px spare round the photo, just past the 18 px the mouse depth moves it, so it is cropped no more than needed */}
        <div data-m="depth" className="absolute -inset-5 will-change-transform">
          {/* A range may have several photos (EV): each time it comes round, the next one shows (`round`) */}
          {INDUSTRY_RANGES.flatMap((r, i) => {
            const photos = [].concat(r.hero);
            const pick = round % photos.length;
            return photos.map((h, j) => {
              if (!mounted.has(`${i}-${j}`)) return null;
              const on = i === at && j === pick;
              return (
                <img
                  key={`${r.id}-${j}`}
                  src={h.src}
                  srcSet={h.srcSet}
                  sizes="100vw"
                  alt={h.alt}
                  width={h.w}
                  height={h.h}
                  decoding="async"
                  // The very first photo is the page's main image; the others load quietly ahead of their turn
                  fetchPriority={i === 0 && j === 0 ? 'high' : 'low'}
                  // `framed` (20 Nov 2026, Mobility's 400 px photo): shown whole as a square on the right at about its own
                  // size, so it is neither cropped nor blown up across the screen; phones show it above the words
                  className={`absolute object-cover transition-[opacity,scale] duration-[800ms,4000ms] ease-[cubic-bezier(.2,.7,.2,1),linear] motion-reduce:transition-none ${h.fit === 'framed' ? 'top-[calc(50%-24px)] right-[clamp(44px,8vw,140px)] aspect-square h-auto w-[min(34vw,460px)] -translate-y-1/2 rounded-md shadow-[0_30px_60px_-28px_rgba(0,0,0,.8)] ring-1 ring-white/15 max-lg:top-[96px] max-lg:right-1/2 max-lg:w-[min(64vw,300px)] max-lg:translate-x-1/2 max-lg:translate-y-0' : 'inset-0 size-full'} ${on ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`}
                  style={h.focus ? { objectPosition: h.focus } : undefined}
                />
              );
            });
          })}
        </div>
      </div>
      {/* Darkens the photos on the way in and as the page scrolls away */}
      <div aria-hidden="true" data-m="sink" className="pointer-events-none absolute inset-0 -z-10 bg-[#03022F] opacity-0 will-change-[opacity]" />
      {/* The navy shade: deep behind the words on the left and along the bottom, thinner on the right */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(3,2,47,.84),rgba(3,2,47,.5)_45%,rgba(3,2,47,.12)),linear-gradient(0deg,rgba(3,2,47,.8),rgba(3,2,47,0)_55%)] max-md:bg-[linear-gradient(90deg,rgba(3,2,47,.75),rgba(3,2,47,.5)),linear-gradient(0deg,rgba(3,2,47,.8),rgba(3,2,47,0)_60%)]" />

      <Wrap className="relative pb-[clamp(56px,7vw,96px)]">
        <div data-m="words" className="max-w-[700px] will-change-transform md:ml-[clamp(24px,5vw,88px)]">
          {/* Shown in capitals; the text itself is sentence case for search engines and screen readers */}
          <h1 aria-label="Direct current specialists" className="mb-6 font-hero text-[clamp(2.3rem,5.6vw,5.1rem)] leading-[.95] tracking-[-.015em] text-white uppercase [perspective:700px] max-xs:text-[2.05rem]">
            <span aria-hidden="true" className="block whitespace-nowrap">
              <span className="text-brand-red">{letters('D')}</span>{letters('irect')}{' '}
              <span className="text-brand-red">{letters('C')}</span>{letters('urrent')}
            </span>{' '}
            <span aria-hidden="true" className="block whitespace-nowrap">
              {/* No full stop after Specialists (team review, 4 Nov 2026) */}
              <span className="text-brand-red">{letters('Specialists')}</span>
            </span>
          </h1>
          {/* The brand rail, as the logo draws it (components/ui/Rail.jsx): line, + node, the logo's open gap with a
              charge crossing it from + to − (index.css, .rail-gap), − node, line */}
          <div data-m="rail" aria-hidden="true" className="mb-6 flex w-[clamp(220px,32vw,440px)] items-center will-change-transform">
            <span className="h-1 flex-1 bg-brand-cyan" />
            <span className="grid size-[18px] flex-none place-items-center rounded-full bg-brand-cyan font-sans text-[13px] leading-none font-semibold text-white">+</span>
            <span className="rail-gap is-live" />
            <span className="grid size-[18px] flex-none place-items-center rounded-full bg-brand-cyan font-sans text-[13px] leading-none font-semibold text-white">−</span>
            <span className="h-1 flex-1 bg-brand-cyan" />
          </div>
          <p data-m="rise" className="mb-8 max-w-[560px] will-change-transform text-[clamp(1rem,1.3vw,1.18rem)] leading-[1.55] text-[#E4E1F0]">
            One domain. End-to-End expertise. Limitless possibilities.
          </p>
          <div data-m="rise" className="flex flex-wrap gap-4 will-change-transform">
            <Button to="/products" arrow lean className="max-sm:flex-auto">Offerings</Button>
            <Button to="/contact" variant="secondary" arrow lean className="max-sm:flex-auto">Contact Us</Button>
          </div>
          <RangeStrip at={at} tick={tick} running={running && inSight} onStep={step} />
        </div>
      </Wrap>
    </section>
  );
}
