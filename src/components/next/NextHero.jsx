import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import heroBg from '../../assets/hero-bg.webp';
import heroBgSmall from '../../assets/hero-bg-sm.webp';
import { filmScenes } from '../../data/content.js';
import { introOut, onIntroOut } from '../../lib/intro.js';
import { gsap, useGSAP, MOTION, FINE } from '../../lib/motion.js';
import Button from '../ui/Button.jsx';
import { Wrap } from '../ui/Layout.jsx';
import { INDUSTRY_RANGES } from '../../data/industries.js';

// The film pictures (each downloaded only when its scene comes up), as in the earlier hero
const films = import.meta.glob('../../assets/film/*.webp', { eager: true, query: '?url', import: 'default' });
const film = (name) => films[`../../assets/film/${name}.webp`];
const SCENES = filmScenes.map((s) => ({
  ...s,
  large: s.img ? film(s.img) : heroBg,
  small: s.img ? film(`${s.img}-sm`) : heroBgSmall,
}));
const SCENE_MS = 5200;
const RANGE_MS = 5000; // the C&I / EV strip moves its highlight on every 5 s

/**
 * The C&I / EV strip under the hero buttons (from the Home wireframe): each name opens the Industries page on that
 * range. The highlighted one is white, with a cyan timer line along its top; it moves on every 5 s, and ‹ › step
 * it by hand (which restarts the timer). Reduced motion: no timer, the highlight stays put until stepped.
 */
function RangeStrip({ running }) {
  const [[at, tick], setAt] = useState([0, 0]);
  const n = INDUSTRY_RANGES.length;
  const step = (d) => setAt(([i, t]) => [(i + d + n) % n, t + 1]);
  useEffect(() => {
    if (!running || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => step(1), RANGE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, tick, running]);
  const btn = 'grid size-[42px] flex-none cursor-pointer place-items-center self-center rounded-full border border-white/35 bg-[rgba(3,2,47,.5)] text-xl leading-none text-white transition-colors duration-200 hover:border-brand-cyan hover:bg-brand-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC4F4] max-sm:size-[34px] max-sm:text-[17px]';

  return (
    <nav data-m="rise" aria-label="Industries" className="mt-11 flex max-w-[620px] items-stretch border-t border-white/25 will-change-transform max-sm:mt-8">
      <button type="button" aria-label="Previous range" onClick={() => step(-1)} className={`${btn} mt-2.5 mr-[18px] max-sm:mr-2`}>‹</button>
      <ol className="m-0 flex min-w-0 flex-1 list-none p-0">
        {INDUSTRY_RANGES.map((r, i) => {
          const on = i === at;
          return (
            <li key={r.id} className="min-w-0 flex-1">
              <Link
                to={`/industries?type=${r.id}`}
                aria-current={on ? 'true' : undefined}
                className={`relative -mt-px block pt-[18px] pr-2 pb-1.5 no-underline transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC4F4] ${on ? 'text-white' : 'text-white/45 hover:text-white/85'}`}
              >
                {/* The timer line: restarts with each new highlight (the key), and fills over the 5 s */}
                {on && running && <i key={tick} aria-hidden="true" className="absolute top-0 right-2 left-0 h-[3px] origin-left bg-[#5CC4F4] motion-safe:animate-[hero-tm_5s_linear_forwards] motion-reduce:hidden" />}
                <b className="block font-display text-[clamp(1.2rem,2vw,1.6rem)] leading-tight font-extrabold tracking-[-.01em] whitespace-nowrap uppercase italic">{r.name}</b>
                <span className="mt-1 block font-mono text-[11px] leading-snug tracking-[.12em] uppercase opacity-80 max-sm:text-[9.5px] max-sm:tracking-[.06em]">{r.sub}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <button type="button" aria-label="Next range" onClick={() => step(1)} className={`${btn} mt-2.5 ml-2 max-sm:ml-1.5`}>›</button>
    </nav>
  );
}

// One span per letter, so the headline can be built and pulled apart letter by letter. A `glow` letter carries a
// copy of itself with the red glow drawn once (index.css, .hero-glow; a pseudo-element, so it is not page text); the
// flash only fades that copy in and out. Animating the glow itself redrew a large blur per letter on every frame.
const letters = (text, glow = false) => [...text].map((c, i) => (
  <span key={i} data-m="ch" data-c={glow ? c : undefined} className={`inline-block will-change-transform ${glow ? 'hero-glow' : ''}`}>{c}</span>
));

/**
 * The home hero as a motion piece. Pictures of where FaraDigm works are wiped in one after another along a slanted
 * edge (the logo's lean) behind a red-and-cyan streak, each pushing in slowly. As the opening intro uncovers the page,
 * the headline letters spin up out of a blur one by one (the red D and C flash), then the line and the buttons rise in. With a mouse, the picture
 * and the words drift apart in depth. Scrolling away pulls the headline apart letter by letter and sinks the picture.
 * The text is in the page from the start (search engines, reduced motion); only the motion is added.
 */
export default function NextHero() {
  const root = useRef(null);
  const [[scene, prev], setScenes] = useState([0, -1]);
  const [running, setRunning] = useState(false);

  // The film starts once the intro uncovers the page (lib/intro.js), and moves on every few seconds
  useEffect(() => {
    if (introOut()) setRunning(true);
    else return onIntroOut(() => setRunning(true));
    return undefined;
  }, []);
  useEffect(() => {
    if (!running || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => setScenes(([cur]) => [(cur + 1) % SCENES.length, cur]), SCENE_MS);
    return () => clearTimeout(t);
  }, [scene, running]);
  // Fetch and decode the next picture ahead of its turn, so its wipe never stalls on a decode
  useEffect(() => {
    const img = new Image();
    img.src = SCENES[(scene + 1) % SCENES.length].large;
    img.decode?.().catch(() => {});
  }, [scene]);

  // Each new picture: wiped in along a slanted edge behind a streak, pushing in slowly
  useGSAP(() => {
    if (prev < 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const q = gsap.utils.selector(root);
    {
      const [layer] = q(`[data-scene="${scene}"]`);
      if (!layer) return;
      // The wipe moves layers instead of re-cutting the picture each frame (a clip-path repaints the whole screen
      // every frame): a window slanted at the logo's lean slides in from the right while its contents slide back
      // by the same amount, so the picture stays put and only the slanted edge sweeps across
      const [win, inner] = [layer.firstElementChild, layer.firstElementChild.firstElementChild];
      gsap.timeline()
        .fromTo(win, { xPercent: 100, skewX: -18 }, { xPercent: 0, duration: 1.3, ease: 'expo.inOut', clearProps: 'transform' }, 0)
        .fromTo(inner, { xPercent: -100, skewX: 18 }, { xPercent: 0, duration: 1.3, ease: 'expo.inOut', clearProps: 'transform' }, 0)
        .fromTo(layer.querySelector('img'), { scale: 1.25 }, { scale: 1.08, duration: SCENE_MS / 1000 + 1, ease: 'power1.out' }, 0)
        .fromTo(q('[data-m=streak]'), { xPercent: 260, autoAlpha: 1 }, { xPercent: -260, duration: 1.3, ease: 'expo.inOut' }, 0)
        .set(q('[data-m=streak]'), { autoAlpha: 0 });
    }
  }, { scope: root, dependencies: [scene] });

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
        .fromTo(q('h1 .hero-glow'), { '--glow': 0 }, { '--glow': 1, duration: 0.3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 1.1)
        .from(q('[data-m=rise]'), { y: 46, opacity: 0, stagger: 0.12, duration: 1.1 }, 0.7)
        .from(q('[data-m=rail]'), { scaleX: 0, transformOrigin: '0 50%', duration: 1.4 }, 0.8);
      let off;
      if (introOut()) tl.play();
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
    <section ref={root} id="home" data-theme="dark" aria-label="FaraDigm at work" className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-brand-navy-deep pt-[120px] text-white max-sm:pt-[100px]">
      {/* The pictures: the current one wipes in over the one before (only those two are in the page) */}
      <div aria-hidden="true" data-m="stage" className="absolute inset-x-0 top-[76px] bottom-0 -z-20 overflow-hidden will-change-transform">
        <div data-m="depth" className="absolute -inset-10 will-change-transform">
          {SCENES.map((sc, i) => (i !== scene && i !== prev ? null : (
            <div key={sc.id} data-scene={i} className="absolute inset-0 overflow-hidden" style={{ zIndex: i === scene ? 2 : 1 }}>
              {/* The wipe's window and its contents (180% of the stage wide, the picture box in the middle 100%) */}
              <div className="absolute inset-y-0 -right-[40%] -left-[40%] overflow-hidden will-change-transform">
              <div className="absolute inset-0 will-change-transform">
              <div className="absolute inset-y-0 right-[22.2222%] left-[22.2222%]">
              <img
                src={sc.large}
                srcSet={`${sc.small} 960w, ${sc.large} 1920w`}
                sizes="100vw"
                alt=""
                decoding="async"
                fetchPriority={i === 0 ? 'high' : 'low'}
                className="size-full scale-[1.08] object-cover will-change-transform"
                style={sc.focus ? { objectPosition: sc.focus } : undefined}
              />
              </div>
              </div>
              </div>
            </div>
          )))}
          {/* The streak that rides the wipe's edge */}
          <i data-m="streak" className="invisible absolute inset-y-0 left-1/2 z-[3] w-[18%] -skew-x-[18deg] bg-[linear-gradient(90deg,transparent,rgba(185,6,11,.45)_35%,rgba(92,196,244,.5)_65%,transparent)] opacity-0" />
        </div>
      </div>
      {/* Darkens the pictures on the way in and as the page scrolls away */}
      <div aria-hidden="true" data-m="sink" className="pointer-events-none absolute inset-0 -z-10 bg-[#03022F] opacity-0 will-change-[opacity]" />
      {/* Shade: about half its first depth, so the pictures show through a light haze, deeper behind the words; a fine
          grid over it */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(3,2,47,.5)_0%,rgba(3,2,47,.36)_40%,rgba(3,2,47,.08)_100%),linear-gradient(0deg,rgba(3,2,47,.48),rgba(3,2,47,0)_55%)] max-md:bg-[linear-gradient(90deg,rgba(3,2,47,.47),rgba(3,2,47,.33)),linear-gradient(0deg,rgba(3,2,47,.48),rgba(3,2,47,0)_60%)]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:56px_56px] [mask-image:linear-gradient(90deg,#000,transparent_70%)]" />

      <Wrap className="relative pb-[clamp(72px,9vw,110px)]">
        <div data-m="words" className="max-w-[820px] will-change-transform">
          {/* Shown in capitals; the text itself is sentence case for search engines and screen readers */}
          <h1 aria-label="Direct current specialist." className="mb-7 font-hero text-[clamp(2.8rem,7.2vw,6.6rem)] leading-[.95] tracking-[-.015em] text-white uppercase [perspective:700px] max-xs:text-[2.4rem]">
            <span aria-hidden="true" className="block whitespace-nowrap">
              <span className="text-brand-red">{letters('D', true)}</span>{letters('irect')}{' '}
              <span className="text-brand-red">{letters('C', true)}</span>{letters('urrent')}
            </span>
            <span aria-hidden="true" className="block whitespace-nowrap">
              <span className="text-brand-red">{letters('Specialist', true)}</span><span className="text-brand-cyan">{letters('.')}</span>
            </span>
          </h1>
          {/* The brand rail, as the logo draws it (components/ui/Rail.jsx): line, + node, the logo's open gap with a
              charge crossing it from + to − (index.css, .rail-gap), − node, line */}
          <div data-m="rail" aria-hidden="true" className="mb-7 flex w-[clamp(240px,40vw,540px)] items-center will-change-transform">
            <span className="h-1 flex-1 bg-brand-cyan" />
            <span className="grid size-[18px] flex-none place-items-center rounded-full bg-brand-cyan font-sans text-[13px] leading-none font-semibold text-white">+</span>
            <span className="rail-gap is-live" />
            <span className="grid size-[18px] flex-none place-items-center rounded-full bg-brand-cyan font-sans text-[13px] leading-none font-semibold text-white">−</span>
            <span className="h-1 flex-1 bg-brand-cyan" />
          </div>
          <p data-m="rise" className="mb-9 max-w-[600px] will-change-transform text-[clamp(1.05rem,1.6vw,1.35rem)] leading-[1.55] text-[#E4E1F0]">
            One domain. End-to-end expertise. Limitless possibilities.
          </p>
          <div data-m="rise" className="flex flex-wrap gap-4 will-change-transform">
            <Button to="/products" arrow lean className="max-sm:flex-auto">Explore Offering</Button>
            <Button to="/contact" variant="secondary" lean className="max-sm:flex-auto">Contact Us</Button>
          </div>
          <RangeStrip running={running} />
        </div>

      </Wrap>
      <a href="#trusted" aria-label="Scroll to the next section" className="hero-cue absolute bottom-6 left-1/2 z-10 -translate-x-1/2 max-md:hidden">
        <span className="font-mono text-[10px] tracking-[.24em] text-white/60 uppercase">Scroll</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
