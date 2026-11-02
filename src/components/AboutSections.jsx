import { useRef } from 'react';
import { site, partners } from '../data/content.js';
import useSeo from '../lib/seo.js';
import { introOut, onIntroOut } from '../lib/intro.js';
import { SplitText } from 'gsap/SplitText';
import { gsap, ScrollTrigger, useGSAP, MOTION, FINE, marquee } from '../lib/motion.js';
import Rail from './ui/Rail.jsx';
import SectionHead from './ui/SectionHead.jsx';
import BackLink from './ui/BackLink.jsx';
import { Section, Wrap } from './ui/Layout.jsx';

// SplitText is only used here, so it loads with the About page rather than on every page
if (typeof window !== 'undefined') gsap.registerPlugin(SplitText);

// The About page's own sections (pages/CompanyPages.jsx, AboutPage). Every line restates a fact published
// elsewhere on the site or in the FaraDigm product booklet: no new figures or dates.
// Motion is GSAP (lib/motion.js): the markup is complete and visible without it, and every tween is added under
// the reduced-motion media query, so the pre-rendered page and reduced-motion visitors see the finished layout.
// No icons or SVG on this page (as asked, 24 Oct 2026): numbers, type and light do the work.

// Splits a word into one span per letter, for the title's letter-by-letter entrance
const letters = (text) => [...text].map((c, i) => <span key={i} data-m="ch" className="inline-block will-change-transform">{c}</span>);

// Splits a line into one span per word, for statements that light up word by word
const words = (text) =>
  text.split(' ').map((w, i, all) => (
    <span key={i}>
      <span data-m="w" className="inline-block">{w}</span>
      {i < all.length - 1 && ' '}
    </span>
  ));

// Our values, as supplied by Aartech (23 Oct 2026; to be revised to FUPL's and the CMD's requirements). Wording kept as sent.
const values = [
  { title: 'DC to the core', text: 'We bring deep specialist knowledge of direct current to everything we build.' },
  { title: 'Precision', text: 'We measure the requirement first, then build.' },
  { title: 'Reliability', text: 'Our products perform in the harshest conditions, and we publish the numbers.' },
  { title: 'Ownership', text: 'One team answers for the whole chain, with no hand-offs.' },
  { title: 'Craftsmanship', text: 'Every solution is made to the requirement, tested and built to perform.' },
  { title: 'Long-term partnership', text: 'Our relationship with a customer starts at delivery.' },
  { title: 'Self-reliance', text: "We build in India for India's critical systems, and say plainly what is made in-house." },
];

// Vision and mission, under the team photo (wording as supplied, 23 Oct 2026)
const statements = [
  { label: 'Vision', text: 'Wherever India cannot afford a power failure, Faradigm is inside.' },
  { label: 'Mission', text: 'We measure the need, engineer the DC power System, and stand behind it for life.' },
];

// The hero's current lines: thin rails across the band (positions in %), each with a pulse of current running along it
const rails = [
  { dir: 'x', at: 19 },
  { dir: 'x', at: 71 },
  { dir: 'x', at: 93 },
  { dir: 'y', at: 52 },
  { dir: 'y', at: 88 },
];

// The photo is rebuilt from a grid of tiles that flip in, then handed back to the real image
const COLS = 8;
const ROWS = 5;
const PHOTO = '/about/fupl-team.webp';

// Mono labels "decode" like an instrument readout
const scramble = (el, delay = 0) => gsap.to(el, { scrambleText: { text: el.textContent, chars: '01+−DCAV', speed: 0.5, revealDelay: 0.25 }, duration: 1.1, delay });

/**
 * Dark title band: who FaraDigm is on the left, the team photo with the vision and mission on the right.
 * Motion: thin current lines draw across the background and pulses of current keep running along them. Once the
 * opening intro uncovers the page, the title's letters spin up out of a blur (the red F and D flash), the copy
 * sharpens in, the photo is rebuilt from 40 flipping tiles behind a scan line, the labels decode and the vision
 * and mission light up word by word. With a mouse, a light follows the pointer and the photo card tilts towards it.
 */
export function AboutHero() {
  useSeo({
    title: 'About Us: The DC Specialist Since 2017',
    schema: { pageType: 'AboutPage' },
    description: 'Since 2017, FaraDigm® has grown into an integrated DC player: energy storage, power converters and defence equipment. A 100% subsidiary of Aartech Solonics Ltd.',
  });
  const root = useRef(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();

    mm.add(MOTION, () => {
      // The current lines draw across, then a pulse keeps running along each one
      q('[data-m=rail]').forEach((rail, i) => {
        const x = rail.dataset.dir === 'x';
        gsap.from(rail, { [x ? 'scaleX' : 'scaleY']: 0, transformOrigin: x ? '0 50%' : '50% 0', duration: 1.8, delay: 0.2 + i * 0.2, ease: 'power3.inOut' });
        const pulse = rail.firstElementChild;
        gsap.timeline({ repeat: -1, repeatDelay: gsap.utils.random(0.6, 2.4), delay: 1.6 + i * 0.6 })
          .fromTo(pulse, { [x ? 'left' : 'top']: '0%' }, { [x ? 'left' : 'top']: '100%', duration: gsap.utils.random(3, 5), ease: 'power1.inOut' }, 0)
          .fromTo(pulse, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0)
          .to(pulse, { opacity: 0, duration: 0.4 }, '>-0.4');
      });

      const fig = q('[data-m=photo]')[0];
      const img = q('[data-m=photo] img')[0];
      const tiles = q('[data-m=tile]');
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      tl.from(q('[data-m=back]'), { x: -30, opacity: 0, duration: 0.7 })
        .from(q('[data-m=ch]'), {
          yPercent: 140, rotateX: -110, rotateZ: () => gsap.utils.random(-25, 25), opacity: 0, filter: 'blur(12px)',
          transformOrigin: '50% 100%', transformPerspective: 600, stagger: 0.045, duration: 1.3, clearProps: 'filter',
        }, 0.05)
        .fromTo(q('h1 .text-accent'), { textShadow: '0 0 0 rgba(255,92,97,0)' }, { textShadow: '0 0 34px rgba(255,92,97,1)', duration: 0.3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.9)
        .from(q('[data-m=copy]'), { y: 40, opacity: 0, filter: 'blur(10px)', stagger: 0.14, duration: 1.1, clearProps: 'filter' }, 0.55)
        // The photo: tiles flip in from the centre outwards, a scan line passes, then the real image takes over
        .set(img, { opacity: 0 }, 0)
        .fromTo(tiles, { rotateY: -100, rotateX: 25, scale: 0.4, opacity: 0, transformPerspective: 800 }, { rotateY: 0, rotateX: 0, scale: 1, opacity: 1, duration: 1.1, stagger: { grid: [ROWS, COLS], from: 'center', amount: 0.9 }, ease: 'power3.out' }, 0.3)
        .fromTo(q('[data-m=scan]'), { yPercent: -100, opacity: 1 }, { yPercent: 1100, duration: 1.1, ease: 'power2.inOut' }, 1.3)
        .set(img, { opacity: 1 }, 2.3)
        .to(tiles, { opacity: 0, duration: 0.3 }, 2.3)
        .set(q('[data-m=scan]'), { opacity: 0 })
        .fromTo(fig, { boxShadow: '0 0 0px -10px rgba(0,152,222,0)' }, { boxShadow: '0 0 70px -10px rgba(0,152,222,.6)', duration: 0.6, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 2.2)
        .from(q('[data-m=stmt]'), { y: 40, opacity: 0, stagger: 0.15, duration: 1 }, 1.4)
        .from(q('[data-m=stmt] i'), { scaleX: 0, transformOrigin: '0 50%', stagger: 0.15, duration: 1.2 }, 1.5)
        .from(q('[data-m=stmt] [data-m=w]'), { opacity: 0.08, y: 10, stagger: 0.05, duration: 0.6, ease: 'power2.out' }, 1.8);
      q('[data-m=scr]').forEach((el, i) => tl.add(scramble(el), 1.5 + i * 0.15));

      let off;
      if (introOut()) tl.play();
      else off = onIntroOut(() => tl.play());

      // The photo card drifts a little slower than the page; the current lines drift slower still
      gsap.to(q('[data-m=tilt]'), { y: 80, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(q('[data-m=rails]'), { yPercent: 12, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      return () => off?.();
    });

    // With a mouse: a light that follows the pointer, and the photo card tilting towards it with a moving glare
    mm.add(`${MOTION} and ${FINE}`, () => {
      const el = root.current;
      const [spot] = q('[data-m=spot]');
      const [card] = q('[data-m=tilt]');
      const [glare] = q('[data-m=glare]');
      const sx = gsap.quickTo(spot, 'x', { duration: 0.8, ease: 'power3' });
      const sy = gsap.quickTo(spot, 'y', { duration: 0.8, ease: 'power3' });
      const rx = gsap.quickTo(card, 'rotateX', { duration: 0.7, ease: 'power3' });
      const ry = gsap.quickTo(card, 'rotateY', { duration: 0.7, ease: 'power3' });
      gsap.set(card, { transformPerspective: 1100 });
      const move = (e) => {
        const r = el.getBoundingClientRect();
        sx(e.clientX - r.left);
        sy(e.clientY - r.top);
        gsap.to(spot, { opacity: 1, duration: 0.4, overwrite: 'auto' });
        const c = card.getBoundingClientRect();
        const nx = gsap.utils.clamp(-1, 1, (e.clientX - (c.left + c.width / 2)) / c.width);
        const ny = gsap.utils.clamp(-1, 1, (e.clientY - (c.top + c.height / 2)) / c.height);
        rx(-ny * 8);
        ry(nx * 10);
        gsap.to(glare, { opacity: 0.9, xPercent: nx * 30, yPercent: ny * 30, duration: 0.5, overwrite: 'auto' });
      };
      const leave = () => {
        gsap.to(spot, { opacity: 0, duration: 0.6, overwrite: 'auto' });
        gsap.to(glare, { opacity: 0, duration: 0.6, overwrite: 'auto' });
        rx(0);
        ry(0);
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    });
  }, { scope: root });

  return (
    <section ref={root} id="about" data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep pt-[128px] pb-[clamp(56px,7vw,96px)] text-white max-sm:pt-[108px]">
      {/* A faint blueprint grid and a cyan glow behind the photo */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_85%_40%,rgba(0,152,222,.22),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,32px_32px,32px_32px]" />
      {/* Thin current lines across the band, each with a pulse of current (drawn and set running by GSAP) */}
      <div data-m="rails" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {rails.map((r) => (
          <span
            key={r.dir + r.at}
            data-m="rail"
            data-dir={r.dir}
            className={r.dir === 'x' ? 'absolute inset-x-0 h-px bg-[linear-gradient(90deg,transparent,rgba(92,196,244,.22)_15%,rgba(92,196,244,.22)_85%,transparent)]' : 'absolute inset-y-0 w-px bg-[linear-gradient(180deg,transparent,rgba(92,196,244,.18)_15%,rgba(92,196,244,.18)_85%,transparent)]'}
            style={r.dir === 'x' ? { top: `${r.at}%` } : { left: `${r.at}%` }}
          >
            <i className={`absolute rounded-full bg-[radial-gradient(closest-side,#E6F6FF,#0098DE_45%,transparent)] opacity-0 ${r.dir === 'x' ? 'top-1/2 h-1.5 w-28 -translate-x-1/2 -translate-y-1/2' : 'left-1/2 h-28 w-1.5 -translate-x-1/2 -translate-y-1/2'}`} />
          </span>
        ))}
      </div>
      {/* The pointer light (mouse only), centred on the pointer */}
      <div aria-hidden="true" data-m="spot" className="pointer-events-none absolute top-0 left-0 -z-10 -mt-[320px] -ml-[320px] size-[640px] rounded-full bg-[radial-gradient(circle,rgba(0,152,222,.22),transparent_65%)] opacity-0" />

      <Wrap className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] items-center gap-[clamp(32px,5vw,72px)] max-md:grid-cols-1">
        <div>
          <div data-m="back"><BackLink className="mb-5 max-sm:mb-4" /></div>
          {/* "About" in white; FaraDigm with its F and D in the logo red. Letters are split for the entrance, so the
              heading carries its own label for screen readers. */}
          <h1 aria-label="About FaraDigm®" className="text-[clamp(2.5rem,5.6vw,4.2rem)] leading-[1.02] font-extrabold tracking-[-.025em] text-white italic">
            <span aria-hidden="true" className="inline-block whitespace-nowrap">{letters('About')}</span>{' '}
            <span aria-hidden="true" className="inline-block whitespace-nowrap">
              <span className="text-accent">{letters('F')}</span>{letters('ara')}<span className="text-accent">{letters('D')}</span>{letters('igm')}
              <sup data-m="ch" className="inline-block text-[.4em] align-[1.1em]">®</sup>
            </span>
          </h1>
          <Rail short />
          <p data-m="copy" className="mt-5 mb-0 max-w-[600px] text-[clamp(1.05rem,1.4vw,1.2rem)] leading-[1.65] text-white/80">
            Our belief, “MOTTO” shapes our ambitions and actions every day since our inception in 2017. As a 100% subsidiary of Aartech Solonics Ltd., we have grown into an integrated DC player across energy storage devices &amp; solutions, power converters, and defence equipment. We have been powering commercial, industrial, and defence customers with customization, solutions, and more.
          </p>
          <p data-m="copy" className="mt-3 mb-0 max-w-[600px] text-[clamp(1.05rem,1.4vw,1.2rem)] leading-[1.65] text-white/80">
            We are DC Specialist and are embracing the new energy future of electric mobility, energy storage, and stronger defence capability by making it India’s own.
          </p>
          {/* #trademark: the old "Registered trademark" menu anchor lands on the company line */}
          <p data-m="copy" id="trademark" className="mt-4 mb-0 max-w-[600px] text-[15px] leading-[1.6] text-white/60">
            FUPL (Faradigm Ultracapacitor Pvt. Ltd.) is a 100% subsidiary of{' '}
            <a href={site.aartech} target="_blank" rel="noopener" className="font-semibold text-accent underline underline-offset-[3px] hover:decoration-2">Aartech Solonics Ltd.</a>
          </p>
        </div>

        {/* The FUPL team, with the vision and mission under it; the whole card tilts towards the pointer */}
        <div data-m="tilt" className="min-w-0 will-change-transform">
          <figure data-m="photo" className="relative m-0 overflow-hidden border border-white/12">
            <img src={PHOTO} alt="The FUPL team: DC Specialist" width="426" height="234" fetchPriority="high" className="block aspect-[426/234] w-full object-cover" />
            {/* The tiles the photo is rebuilt from (only seen during the entrance) */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${COLS},1fr)`, gridTemplateRows: `repeat(${ROWS},1fr)` }}>
              {Array.from({ length: COLS * ROWS }, (_, i) => (
                <span
                  key={i}
                  data-m="tile"
                  className="opacity-0 [backface-visibility:hidden]"
                  style={{
                    backgroundImage: `url(${PHOTO})`,
                    backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                    backgroundPosition: `${((i % COLS) / (COLS - 1)) * 100}% ${(Math.floor(i / COLS) / (ROWS - 1)) * 100}%`,
                  }}
                />
              ))}
            </div>
            <span aria-hidden="true" data-m="scan" className="pointer-events-none absolute inset-x-0 top-0 h-[10%] bg-[linear-gradient(180deg,transparent,rgba(92,196,244,.6),transparent)] opacity-0 mix-blend-screen" />
            <span aria-hidden="true" data-m="glare" className="pointer-events-none absolute -inset-1/2 bg-[radial-gradient(circle_at_center,rgba(255,255,255,.22),transparent_45%)] opacity-0 mix-blend-overlay" />
          </figure>
          <dl className="m-0 grid grid-cols-2 border-x border-b border-white/12 bg-brand-navy-deep/60 backdrop-blur-[2px] max-sm:grid-cols-1">
            {statements.map((s) => (
              <div key={s.label} data-m="stmt" className="relative border-r border-white/12 px-5 py-5 last:border-r-0 max-sm:border-r-0 max-sm:border-b max-sm:last:border-b-0">
                {/* A cyan hairline drawn along the top of each statement */}
                <i aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-[linear-gradient(90deg,var(--color-brand-cyan),transparent)]" />
                <dt data-m="scr" className="font-mono text-xs font-medium tracking-[.18em] text-[#5CC4F4] uppercase">{s.label}</dt>
                <dd className="m-0 mt-2.5 font-display text-[clamp(1.05rem,1.5vw,1.25rem)] leading-[1.35] font-extrabold text-white italic">{words(s.text)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Wrap>
    </section>
  );
}

// The ticker's phrases, all from the About page's own introduction
const ticker = ['DC Specialist', 'Energy storage devices & solutions', 'Power converters', 'Defence equipment', 'Made in India'];

/**
 * Two crossing bands between the title band and the values: a red one with the company's areas in white, and a
 * faint outlined one behind it running the other way. They drift endlessly, race when the page is scrolled and
 * turn round to follow the scroll direction.
 */
export function Ticker() {
  const root = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const [front, back] = gsap.utils.selector(root)('[data-m=track]');
      marquee(front, { duration: 28 });
      marquee(back, { duration: 36, reversed: true });
    });
  }, { scope: root });

  const row = (outlined) =>
    [0, 1].map((half) => (
      <span key={half} className="flex shrink-0 items-center" aria-hidden={half === 1 || undefined}>
        {ticker.map((t) => (
          <span key={t} className="flex items-center">
            <span className={outlined ? 'text-transparent [-webkit-text-stroke:1px_rgba(92,196,244,.45)]' : 'text-white'}>{t}</span>
            {/* The logo's + and − terminals as separators */}
            <span aria-hidden="true" className={`mx-[clamp(18px,2.4vw,36px)] grid size-[.9em] place-items-center rounded-full font-mono text-[.55em] not-italic ${outlined ? 'border border-[#5CC4F4]/40 text-[#5CC4F4]/60' : 'bg-white text-brand-red'}`}>
              {outlined ? '−' : '+'}
            </span>
          </span>
        ))}
      </span>
    ));

  return (
    <section ref={root} aria-label="What we do" data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep pt-[clamp(96px,11vw,150px)] pb-[clamp(40px,6vw,72px)]">
      <div className="-mx-[5vw] -rotate-[2deg] overflow-hidden bg-[linear-gradient(90deg,#8E0408,#B9060B_30%,#D0151B_70%,#8E0408)] py-[clamp(12px,1.6vw,20px)] shadow-[0_20px_60px_-20px_rgba(185,6,11,.6)]">
        <div data-m="track" className="flex w-max font-display text-[clamp(1.4rem,3.2vw,2.6rem)] leading-none font-extrabold whitespace-nowrap uppercase italic">{row(false)}</div>
      </div>
      {/* The outlined band sits above the red one, with a clear gap, so its words stay readable */}
      <div aria-hidden="true" className="absolute inset-x-[-5vw] top-[clamp(18px,2.6vw,40px)] -z-10 rotate-[1.2deg] overflow-hidden border-y border-[#5CC4F4]/25 py-[clamp(10px,1.4vw,18px)]">
        <div data-m="track" className="flex w-max font-display text-[clamp(1.4rem,3.2vw,2.6rem)] leading-none font-extrabold whitespace-nowrap uppercase italic">{row(true)}</div>
      </div>
    </section>
  );
}

/**
 * Our values. On large screens the heading stays in place on the left (with a big outlined number and a counter)
 * while the seven values scroll past on the right; the value crossing the middle of the screen lights up: its
 * card brightens, its rule draws across, its number fills in, and the big number on the left flips to it.
 * On smaller screens the cards rise in turn. Without motion every card is shown at full strength.
 */
export function Values() {
  const root = useRef(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();

    mm.add(MOTION, () => {
      scramble(q('[data-m=scr]')[0]);
      gsap.from(q('h2 [data-m=w]'), { yPercent: 110, opacity: 0, rotateX: -80, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 75%' } });
    });

    mm.add(`${MOTION} and (min-width: 1024px)`, () => {
      const cards = q('[data-m=card]');
      const [big] = q('[data-m=big]');
      const [count] = q('[data-m=count]');
      const [bar] = q('[data-m=bar]');
      gsap.set(cards, { opacity: 0.35 });
      gsap.from(cards, { x: 80, stagger: 0.08, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: q('ol'), start: 'top 85%' } });
      gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: q('ol'), start: 'top 55%', end: 'bottom 55%', scrub: true } });

      const light = (card, on) => {
        gsap.to(card, { opacity: on ? 1 : 0.35, duration: 0.4, overwrite: 'auto' });
        gsap.to(card.querySelector('[data-m=rule]'), { scaleX: on ? 1 : 0, duration: on ? 0.8 : 0.4, ease: 'expo.out', overwrite: 'auto' });
        gsap.to(card.querySelector('[data-m=num]'), { color: on ? 'rgba(0,152,222,1)' : 'rgba(0,152,222,0)', duration: 0.4, overwrite: 'auto' });
        card.toggleAttribute('data-on', on);
      };
      cards.forEach((card, i) => {
        gsap.set(card.querySelector('[data-m=rule]'), { scaleX: 0 });
        ScrollTrigger.create({
          trigger: card,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            light(card, self.isActive);
            if (!self.isActive) return;
            const n = String(i + 1).padStart(2, '0');
            count.textContent = n;
            gsap.timeline()
              .to(big, { yPercent: -40, opacity: 0, duration: 0.18, ease: 'power2.in' })
              .add(() => { big.textContent = n; })
              .fromTo(big, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'expo.out' });
          },
        });
      });
      return () => cards.forEach((c) => c.removeAttribute('data-on'));
    });

    mm.add(`${MOTION} and (max-width: 1023.98px)`, () => {
      q('[data-m=card]').forEach((card) => {
        const st = { trigger: card, start: 'top 88%' };
        gsap.from(card, { y: 60, rotateX: -25, opacity: 0, transformPerspective: 900, transformOrigin: '50% 0%', duration: 0.9, ease: 'power3.out', scrollTrigger: st });
        gsap.from(card.querySelector('[data-m=rule]'), { scaleX: 0, duration: 1.1, delay: 0.3, ease: 'expo.out', scrollTrigger: st });
      });
    });
  }, { scope: root });

  return (
    <section ref={root} id="values" data-theme="dark" className="relative isolate bg-brand-navy-deep py-[clamp(56px,7vw,96px)] text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(40%_60%_at_15%_30%,rgba(0,152,222,.18),transparent_70%),radial-gradient(35%_50%_at_90%_80%,rgba(185,6,11,.14),transparent_70%)]" />
      <Wrap className="grid grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] items-start gap-[clamp(32px,5vw,80px)] max-lg:grid-cols-1">
        {/* The heading stays in view while the values pass (large screens) */}
        <div className="lg:sticky lg:top-32">
          <span data-m="scr" className="mb-3 block font-mono text-[11px] font-medium tracking-[.16em] text-[#5CC4F4] uppercase">What drives us</span>
          <h2 className="m-0 text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.04] font-extrabold tracking-[-.025em] text-white italic [perspective:600px]">
            {words('Our values')}
          </h2>
          <Rail short />
          {/* The value in focus: a big outlined number and the way through (large screens) */}
          <div aria-hidden="true" className="mt-10 hidden lg:block">
            <span className="block overflow-hidden">
              <span data-m="big" className="block font-display text-[clamp(7rem,12vw,11rem)] leading-[.9] font-extrabold text-transparent italic [-webkit-text-stroke:2px_var(--color-brand-cyan)]">01</span>
            </span>
            <div className="mt-6 flex max-w-[280px] items-center gap-4 font-mono text-sm text-white/60">
              <span><b data-m="count" className="font-medium text-white">01</b> / {String(values.length).padStart(2, '0')}</span>
              <span className="relative h-0.5 flex-1 bg-white/15"><i data-m="bar" className="absolute inset-0 origin-left scale-x-0 bg-brand-cyan" /></span>
            </div>
          </div>
        </div>

        <ol className="m-0 grid list-none gap-4 p-0 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {values.map((v, i) => (
            <li
              key={v.title}
              data-m="card"
              className="group relative grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-7 overflow-hidden border border-white/12 bg-[linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.015))] p-[clamp(22px,2.4vw,30px)] transition-[border-color,box-shadow] duration-500 hover:border-brand-cyan/70 data-[on]:border-brand-cyan/60 data-[on]:shadow-[0_0_0_1px_rgba(0,152,222,.25),0_30px_70px_-34px_rgba(0,152,222,.65)] max-lg:last:col-span-2 max-sm:grid-cols-1 max-sm:last:col-span-1"
            >
              {/* A light sweeping across on hover */}
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-[20deg] bg-[linear-gradient(90deg,transparent,rgba(92,196,244,.14),transparent)] transition-[left] duration-700 group-hover:left-[150%]" />
              <span data-m="num" aria-hidden="true" className="font-display text-[clamp(2.4rem,3.6vw,3.2rem)] leading-none font-extrabold text-transparent italic [-webkit-text-stroke:1.5px_var(--color-brand-cyan)] max-sm:mb-4">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="m-0 text-[clamp(1.2rem,1.7vw,1.45rem)] leading-tight font-bold text-white not-italic">{v.title}</h3>
                <span aria-hidden="true" className="relative my-3 block h-px bg-white/12"><i data-m="rule" className="absolute inset-0 origin-left bg-[linear-gradient(90deg,var(--color-brand-cyan),transparent)]" /></span>
                {/* Left-aligned: short card lines gape when justified */}
                <p className="m-0 text-left! text-[15.5px] leading-[1.6] text-white/70 transition-colors duration-300 group-hover:text-white/90">{v.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Wrap>
    </section>
  );
}

// The company's story: the 2017 start (as the About brief gives it, with no line), then facts stated elsewhere on the site
const steps = [
  { tag: '2017', title: 'EST. of FUPL' },
  { tag: 'Proven', title: 'Qualified in the field', text: 'MIL grade JS55555 and Indian Army qualified; Project UPLIFT with IIT Bombay saved over 25% of lift energy.' },
  { tag: 'Today & beyond', title: 'The full DC chain', text: 'Storage devices, storage applications and power converters, built by one team.', live: true },
];

/**
 * Our Journey: the steps on one line (a column on phones).
 * Motion: on desktop the scroll draws the line like a charge flowing; as it reaches each step the node bursts with a
 * ring of light and turns cyan, and its text rises out of a blur (scrolling back rewinds it). A pulse of current
 * then keeps running along the line, and a huge outlined "JOURNEY" eases sideways behind. On phones the steps slide in.
 */
export function Journey() {
  const root = useRef(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();

    mm.add(MOTION, () => {
      gsap.fromTo(q('[data-m=ghost]'), { x: 60 }, { x: -60, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    mm.add(`${MOTION} and (min-width: 768px)`, () => {
      const [list] = q('ol');
      const n = steps.length;
      const tl = gsap.timeline({ scrollTrigger: { trigger: list, start: 'top 80%', end: 'bottom 45%', scrub: 0.8 } });
      tl.fromTo(q('[data-m=line]'), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 0);
      q('[data-m=step]').forEach((li, i) => {
        const at = i / (n - 1) - (i ? 0.06 : 0);
        const node = li.querySelector('[data-m=node]');
        tl.from(node, { scale: 0, rotate: -180, duration: 0.12, ease: 'back.out(2.5)' }, at)
          .fromTo(li.querySelector('[data-m=ring]'), { scale: 1, opacity: 0.9 }, { scale: 2.8, opacity: 0, duration: 0.2, ease: 'power2.out' }, at + 0.06)
          .fromTo(node, { backgroundColor: '#060448', color: '#5CC4F4' }, { backgroundColor: '#0098DE', color: '#ffffff', duration: 0.08 }, at + 0.06)
          .from(li.querySelector('[data-m=text]').children, { y: 30, opacity: 0, filter: 'blur(6px)', stagger: 0.03, duration: 0.16 }, at + 0.05);
      });
      const pulse = q('[data-m=pulse]');
      gsap.timeline({ repeat: -1, repeatDelay: 1.4, delay: 1 })
        .fromTo(pulse, { left: '0%' }, { left: '100%', duration: 2.2, ease: 'power1.inOut' }, 0)
        .fromTo(pulse, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0)
        .to(pulse, { opacity: 0, duration: 0.3 }, 1.9);
    });

    mm.add(`${MOTION} and (max-width: 767.98px)`, () => {
      q('[data-m=step]').forEach((li) => {
        gsap.from(li, { x: -40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 88%' } });
      });
    });
  }, { scope: root });

  return (
    <Section id="journey" className="relative isolate overflow-hidden">
      <div ref={root}>
        <Wrap>
          <SectionHead title="Our" bold="Journey" />
          <div className="relative">
          {/* A huge outlined word, centred behind the steps, easing a little sideways with the scroll */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 text-center select-none max-md:hidden">
            <span data-m="ghost" className="inline-block font-display text-[clamp(5rem,14vw,12.5rem)] leading-none font-extrabold whitespace-nowrap text-transparent uppercase italic [-webkit-text-stroke:1.5px_rgba(6,4,72,.07)]">Journey</span>
          </span>
          <ol className="relative m-0 grid list-none grid-cols-3 gap-6 p-0 max-md:grid-cols-1 max-md:gap-0">
            {/* The connecting line, behind the step numbers, from the first circle's centre to the last */}
            <span aria-hidden="true" data-m="line" className="absolute top-[26px] right-[16.667%] left-[16.667%] h-[3px] origin-left bg-[linear-gradient(90deg,#060448,#0098DE)] max-md:hidden">
              <span data-m="pulse" className="absolute top-1/2 left-0 h-2.5 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,#B8E6FF,#0098DE_45%,transparent)] opacity-0" />
            </span>
            {steps.map((s, i) => (
              <li key={s.title} data-m="step" className="relative flex flex-col items-center text-center max-md:flex-row max-md:items-start max-md:gap-4 max-md:pb-8 max-md:text-left max-md:last:pb-0">
                {/* The phone layout's line runs down between the circles */}
                {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-[52px] bottom-0 left-[26px] hidden w-0.5 bg-line max-md:block" />}
                <span className="relative z-[1] shrink-0">
                  <span aria-hidden="true" data-m="ring" className="absolute inset-0 rounded-full border-2 border-brand-cyan opacity-0" />
                  <span
                    data-m="node"
                    className="relative grid size-[54px] place-items-center rounded-full border-2 border-brand-cyan bg-brand-navy text-[#5CC4F4] shadow-[0_0_0_6px_rgba(0,152,222,.08)] transition-shadow duration-300 hover:shadow-[0_0_0_8px_rgba(0,152,222,.18),0_0_30px_rgba(0,152,222,.6)]"
                  >
                    <span className="font-mono text-[13px] font-medium tracking-[.06em]">{String(i + 1).padStart(2, '0')}</span>
                    {s.live && <span aria-hidden="true" className="absolute -inset-1 animate-ping rounded-full border border-brand-cyan opacity-40" />}
                  </span>
                </span>
                <div data-m="text" className="mt-5 max-md:mt-1">
                  <span className="block font-mono text-[11px] font-medium tracking-[.16em] text-brand-cyan uppercase">{s.tag}</span>
                  <h3 className="mt-1.5 mb-2 text-[1.2rem] leading-tight font-semibold text-heading">{s.title}</h3>
                  {s.text && <p className="m-0 mx-auto max-w-[260px] text-[14.5px] leading-[1.6] text-muted max-md:mx-0 max-md:max-w-none">{s.text}</p>}
                </div>
              </li>
            ))}
          </ol>
          </div>
        </Wrap>
      </div>
    </Section>
  );
}

/**
 * Leadership cards (rendered by Team in AartechParent.jsx): on the About page they tilt in 3D towards the mouse and
 * spring back when it leaves. Renders nothing; it listens on the #leadership section, so it also covers the cards
 * that arrive later from the admin's team list.
 */
export function LeadershipMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION} and ${FINE}`, () => {
      const sec = document.getElementById('leadership');
      if (!sec) return undefined;
      let current = null;
      const reset = (li) => li && gsap.to(li, { rotateX: 0, rotateY: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,.6)', overwrite: 'auto' });
      const move = (e) => {
        const li = e.target.closest('#leadership li');
        if (li !== current) { reset(current); current = li; }
        if (!li) return;
        const r = li.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(li, { rotateY: nx * 14, rotateX: -ny * 10, y: -8, transformPerspective: 1000, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      };
      const leave = () => { reset(current); current = null; };
      sec.addEventListener('pointermove', move);
      sec.addEventListener('pointerleave', leave);
      return () => {
        sec.removeEventListener('pointermove', move);
        sec.removeEventListener('pointerleave', leave);
        sec.querySelectorAll('li').forEach((li) => gsap.set(li, { clearProps: 'transform' }));
      };
    });
  });
  return null;
}

/**
 * Partnered with: the partners' logos on an endless strip (kept at #trusted, where the menus link). The strip
 * drifts, races when the page is scrolled and slows to a stop under the mouse; the heading's letters flip up first.
 * Without motion the tiles sit in a row that can be scrolled sideways.
 */
export function TrustedGrid() {
  const root = useRef(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const head = new SplitText(q('h2'), { type: 'chars' });
      gsap.from(head.chars, { yPercent: 110, rotateX: -90, opacity: 0, stagger: 0.035, duration: 0.9, ease: 'expo.out', transformPerspective: 600, scrollTrigger: { trigger: q('h2'), start: 'top 85%' } });
      const [strip] = q('[data-m=strip]');
      const [track] = q('[data-m=track]');
      gsap.from(strip, { opacity: 0, y: 50, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: strip, start: 'top 90%' } });
      strip.classList.replace('overflow-x-auto', 'overflow-hidden');
      const loop = marquee(track, { duration: 26 });
      const pause = () => gsap.to(loop, { timeScale: 0, duration: 0.6, overwrite: true });
      const play = () => gsap.to(loop, { timeScale: 1, duration: 0.6, overwrite: true });
      strip.addEventListener('pointerenter', pause);
      strip.addEventListener('pointerleave', play);
      return () => {
        strip.removeEventListener('pointerenter', pause);
        strip.removeEventListener('pointerleave', play);
        strip.classList.replace('overflow-hidden', 'overflow-x-auto');
      };
    });
  }, { scope: root });

  // The strip holds the line-up four times over (two identical halves), so it never runs out
  // Each tile opens the company's website in a new tab (a plain tile where there is no site yet). The copies that
  // keep the strip looping are hidden from screen readers and skipped by Tab, so each company is announced once.
  const tile = 'group relative flex w-[clamp(200px,20vw,260px)] shrink-0 flex-col items-center justify-center gap-4 overflow-hidden border bg-surface-raised px-4 py-7 text-center transition-[border-color,box-shadow] duration-300 before:pointer-events-none before:absolute before:inset-y-0 before:-left-1/2 before:w-1/3 before:-skew-x-[20deg] before:bg-[linear-gradient(90deg,transparent,rgba(0,152,222,.16),transparent)] before:transition-[left] before:duration-700 hover:border-brand-cyan hover:shadow-[0_22px_44px_-24px_rgba(3,2,47,.45)] hover:before:left-[120%] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan';
  const tiles = [0, 1, 2, 3].flatMap((round) =>
    partners.map((t) => {
      const copy = round > 0;
      const body = (
        <>
          <img src={`/partners/${t.logo}.webp`} alt={copy ? '' : `${t.name} logo`} width={t.w} height={t.h} loading="lazy" decoding="async" className="h-16 w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-110 max-sm:h-12" />
          <span className="text-[14.5px] leading-tight font-semibold text-heading">
            {t.name}
            {t.url && <span aria-hidden="true" className="ml-1 inline-block text-brand-cyan opacity-0 transition-[opacity,translate] duration-300 group-hover:translate-x-0.5 group-hover:opacity-100">↗</span>}
          </span>
        </>
      );
      return (
        <li key={`${round}-${t.logo}`} aria-hidden={copy || undefined} className="flex shrink-0">
          {t.url ? (
            <a href={t.url} target="_blank" rel="noopener" tabIndex={copy ? -1 : undefined} aria-label={copy ? undefined : `${t.name} website (opens in a new tab)`} className={tile}>{body}</a>
          ) : (
            <div className={tile}>{body}</div>
          )}
        </li>
      );
    }),
  );

  return (
    <Section id="trusted" aria-labelledby="trusted-title">
      <div ref={root}>
        <Wrap>
          <div className="mb-10">
            <h2 id="trusted-title" className="text-[clamp(2rem,4vw,3rem)] leading-[1.06] font-extrabold tracking-[-.025em] italic">
              Partnered <b className="font-extrabold">with</b>
            </h2>
            <Rail short />
          </div>
        </Wrap>
        {/* Faded at both ends, so tiles slide in and out of view */}
        <div data-m="strip" className="overflow-x-auto [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <ul data-m="track" className="m-0 flex w-max list-none gap-4 p-0 py-2 pr-4">{tiles}</ul>
        </div>
      </div>
    </Section>
  );
}
