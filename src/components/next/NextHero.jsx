import { useEffect, useRef, useState } from 'react';
import heroBg from '../../assets/hero-bg.webp';
import heroBgSmall from '../../assets/hero-bg-sm.webp';
import { areaNames, filmScenes } from '../../data/content.js';
import { heroRevealed, onHeroRevealed } from '../../lib/intro.js';
import { gsap, useGSAP, MOTION, FINE } from '../../lib/motion.js';
import Button from '../ui/Button.jsx';
import { Wrap } from '../ui/Layout.jsx';

// The film pictures (each downloaded only when its scene comes up), as in the earlier hero
const films = import.meta.glob('../../assets/film/*.webp', { eager: true, query: '?url', import: 'default' });
const film = (name) => films[`../../assets/film/${name}.webp`];
const SCENES = filmScenes.map((s) => ({
  ...s,
  large: s.img ? film(s.img) : heroBg,
  small: s.img ? film(`${s.img}-sm`) : heroBgSmall,
}));
const SCENE_MS = 5200;

// One span per letter, so the headline can be built and pulled apart letter by letter. A `glow` letter carries a
// copy of itself with the red glow drawn once (index.css, .hero-glow; a pseudo-element, so it is not page text); the
// flash only fades that copy in and out. Animating the glow itself redrew a large blur per letter on every frame.
const letters = (text, glow = false) => [...text].map((c, i) => (
  <span key={i} data-m="ch" data-c={glow ? c : undefined} className={`inline-block will-change-transform ${glow ? 'hero-glow' : ''}`}>{c}</span>
));

/**
 * The home hero as a motion piece. Pictures of where FaraDigm works are wiped in one after another along a slanted
 * edge (the logo's lean) behind a red-and-cyan streak, each pushing in slowly. Once the particle showcase hands over to the
 * page, the headline letters spin up out of a
 * blur one by one (the red D and C flash), then the line, the areas and the buttons rise in. With a mouse, the picture
 * and the words drift apart in depth. Scrolling away pulls the headline apart letter by letter and sinks the picture.
 * The text is in the page from the start (search engines, reduced motion); only the motion is added.
 */
export default function NextHero() {
  const root = useRef(null);
  const [[scene, prev], setScenes] = useState([0, -1]);
  const [running, setRunning] = useState(false);

  // The film starts once the particle showcase hands over to the hero (lib/intro.js), and moves on every few seconds
  useEffect(() => {
    if (heroRevealed()) setRunning(true);
    else return onHeroRevealed(() => setRunning(true));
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
      if (heroRevealed()) tl.play();
      else off = onHeroRevealed(() => tl.play());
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
          {/* The three areas, on a solid navy tag with a cyan edge so they stand out from the pictures */}
          <p data-m="rise" className="mt-0 mb-7 inline-flex max-w-full flex-wrap items-center gap-x-5 gap-y-1.5 border border-l-[3px] border-[#5CC4F4]/40 border-l-brand-cyan bg-[rgba(3,2,47,.85)] py-2.5 pr-5 pl-4 font-mono text-[13.5px] leading-5 font-medium tracking-[.12em] text-white uppercase shadow-[0_10px_30px_rgba(3,2,47,.4)] will-change-transform max-sm:flex-col max-sm:items-start max-sm:gap-y-1 max-sm:text-[11.5px]">
            {areaNames.map((name, i) => (
              <span key={name} className="inline-flex items-center gap-x-3 max-sm:gap-x-2.5">
                {/* A small power-on light before each area, pulsing gently one after another */}
                <i aria-hidden="true" className="hero-live" style={{ '--d': `${i * 0.4}s` }} />
                {name}
              </span>
            ))}
          </p>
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
            <Button to="/products" arrow lean className="max-sm:flex-auto">Explore Products</Button>
            <Button to="/contact" variant="secondary" lean className="max-sm:flex-auto">Contact Us</Button>
          </div>
        </div>

      </Wrap>
      <a href="#trusted" aria-label="Scroll to the next section" className="hero-cue absolute bottom-6 left-1/2 z-10 -translate-x-1/2 max-md:hidden">
        <span className="font-mono text-[10px] tracking-[.24em] text-white/60 uppercase">Scroll</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
