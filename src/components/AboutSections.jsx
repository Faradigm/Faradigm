import { useEffect, useRef } from 'react';
import { useFillEffect, usePhone } from '../hooks/useEvenWords.jsx';
import { fillAll } from '../lib/evenLines.js';
import { partners } from '../data/content.js';
import useSeo from '../lib/seo.js';
import { introOut, onIntroOut } from '../lib/intro.js';
import { SplitText } from 'gsap/SplitText';
import { gsap, ScrollTrigger, useGSAP, MOTION, FINE, marquee, currentPulse, blurIn } from '../lib/motion.js';
import Rail from './ui/Rail.jsx';
import SectionHead from './ui/SectionHead.jsx';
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

// The hero's current lines: thin rails across the band (positions in %), each with a pulse of current running along it
const rails = [
  { dir: 'x', at: 19 },
  { dir: 'x', at: 71 },
  { dir: 'x', at: 93 },
  { dir: 'y', at: 52 },
  { dir: 'y', at: 88 },
];

// Mono labels "decode" like an instrument readout
const scramble = (el, delay = 0) => gsap.to(el, { scrambleText: { text: el.textContent, chars: '01+−DCAV', speed: 0.5, revealDelay: 0.25 }, duration: 1.1, delay });

/**
 * Dark title band (About brief, 4 Nov 2026: CONTENT 01-04), everything centred: the logo, "About Us" (no + − line),
 * the opening line, the belief, then the promise in a framed panel.
 * Motion: thin current lines draw across the background and pulses of current keep running along them. Once the
 * opening intro uncovers the page, the title's letters spin up out of a blur and the copy sharpens in. (The light
 * that followed the mouse and the cyan glow are off since 7 Dec 2026: the brand guidelines say no glows.)
 */
export function AboutHero() {
  // 9 Dec 2026: the opening line and the belief share one pair of edges, the belief's last line full too; in the
  // promise panel its first line fills the panel (lib/evenLines.js). Lines too short to fill stay centred.
  const opening = useRef(null);
  const promise = useRef(null);
  // 30 Dec 2026 (user's phone screenshots): on phones every text here is fitted by components/PhoneEven.jsx instead
  // (data-phone-full: every line edge to edge, the last one too), so the wide-screen fill is off there
  const phone = usePhone();
  useFillEffect(() => {
    if (phone) return undefined;
    const stops = [opening.current, promise.current].filter(Boolean).map((el) => fillAll(el));
    return () => stops.forEach((f) => f());
  }, [phone]);
  useSeo({
    title: 'About Us: The DC Specialist Since 2017',
    schema: { pageType: 'AboutPage' },
    description: 'Faradigm was built on a simple belief: remarkable things happen when curious minds, skilled hands and shared ambition come together. A 100% subsidiary of Aartech Solonics Ltd.',
  });
  const root = useRef(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();

    mm.add(MOTION, () => {
      // The current lines draw across, then a pulse keeps running along each one
      const pulses = [];
      q('[data-m=rail]').forEach((rail, i) => {
        const x = rail.dataset.dir === 'x';
        gsap.from(rail, { [x ? 'scaleX' : 'scaleY']: 0, transformOrigin: x ? '0 50%' : '50% 0', duration: 1.8, delay: 0.2 + i * 0.2, ease: 'power3.inOut' });
        pulses.push(currentPulse(rail.firstElementChild, root.current, { axis: rail.dataset.dir, run: gsap.utils.random(3, 5), rest: gsap.utils.random(0.6, 2.4), delay: 1.6 + i * 0.6 }));
      });

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      tl.from(q('[data-m=ch]'), {
          yPercent: 140, rotateX: -110, rotateZ: () => gsap.utils.random(-25, 25), opacity: 0, ...blurIn(12),
          transformOrigin: '50% 100%', transformPerspective: 600, stagger: 0.045, duration: 1.3,
        }, 0.05)
        .from(q('[data-m=copy]'), { y: 40, opacity: 0, ...blurIn(10), stagger: 0.14, duration: 1.1 }, 0.55);

      let off;
      if (introOut()) tl.play();
      else off = onIntroOut(() => tl.play());

      // The current lines drift slower than the page
      gsap.to(q('[data-m=rails]'), { yPercent: 12, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      return () => { off?.(); pulses.forEach((stop) => stop()); };
    });
    // The light that followed the mouse is off (7 Dec 2026): the brand guidelines say no glows
  }, { scope: root });

  return (
    // 7 Dec 2026 (team review: "too large"): the band above the title was cut from up to 380 px to 170 px and the
    // promise panel tightened, so the hero fits one laptop screen (940 px tall at 1536 px, now about 750)
    <section ref={root} id="about" data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep pt-[clamp(120px,10vw,170px)] pb-[clamp(56px,6vw,88px)] text-white max-sm:pt-[112px]">
      {/* Backdrop: the same FaraDigm range photo as the home page's Why Faradigm band (UCESS, DC supplies, KranKing,
          AAPM at a defence and grid site), under a navy shade that stays deep behind the centred text and thins
          towards the edges so the equipment shows. Centred (it was top-aligned): the wordmark printed at the top of
          the photo now sits up behind the header, not under the title; the real logo follows in Our Name below */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 bottom-0 -z-20">{/* from the very top, under the fixed header (5 Dec 2026; top-[76px], the header's old height, left a navy strip) */}
        <img
          src="/range/scene-showcase.webp"
          srcSet="/range/scene-showcase-768.webp 768w, /range/scene-showcase-1024.webp 1024w, /range/scene-showcase.webp 1536w"
          // The page's largest element: fetched first (17 Nov 2026). On phones it sits under an 86% navy shade, so the
          // 1024 px file is plenty (the 1536 px one cost 85 KB more for no visible gain)
          sizes="(max-width: 767px) 390px, 100vw"
          alt=""
          width="1536"
          height="1024"
          fetchPriority="high"
          decoding="async"
          className="size-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_45%,rgba(3,2,47,.9),rgba(3,2,47,.62)_70%,rgba(3,2,47,.4)),linear-gradient(rgba(3,2,47,.15),rgba(3,2,47,.55)_55%,rgba(3,2,47,.9))] max-md:bg-[rgba(3,2,47,.86)]" />
      </div>
      {/* A faint blueprint grid (7 Dec 2026: the cyan glow that was with it is off; the brand guidelines say no glows) */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:32px_32px]" />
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
            {/* The carrier, as long as the line: moved along it by currentPulse (lib/motion.js) */}
            <span className="absolute inset-0 opacity-0">
              <i className={`absolute bg-brand-cyan ${r.dir === 'x' ? 'top-1/2 left-0 h-0.5 w-16 -translate-x-1/2 -translate-y-1/2' : 'top-0 left-1/2 h-16 w-0.5 -translate-x-1/2 -translate-y-1/2'}`} />
            </span>
          </span>
        ))}
      </div>

      <Wrap className="flex flex-col items-center text-center">
        <div className="flex w-full flex-col items-center">
          {/* CONTENT 01: "About Us" (the logo above it was taken off on 5 Nov 2026; the header already carries it).
              Letters are split for the entrance, so the heading carries its own label. */}
          <h1 aria-label="About Us" className="m-0 text-[clamp(2.75rem,6vw,4.6rem)] leading-[1.02] font-extrabold tracking-[-.025em] text-white italic">
            <span aria-hidden="true" className="inline-block whitespace-nowrap">{letters('About')}</span>{' '}
            <span aria-hidden="true" className="inline-block whitespace-nowrap">{letters('Us')}</span>
          </h1>
          {/* CONTENT 02: the opening line, in bold, centred (the + − line under the heading is off, as the brief asks) */}
          {/* 9 Dec 2026: the line and the belief in one box that lib/evenLines.js narrows (centred) until the belief's
              last line is full; the line is then sized to run exactly as wide (data-fill) */}
          <div ref={opening} className="mx-auto w-full max-w-[1280px]">
          <p data-m="copy" data-fill={phone ? undefined : 'size'} data-phone-full="" data-phone-range="0.88,1.25" className="mx-auto mt-[clamp(20px,2.4vw,28px)] mb-0 max-w-[1280px] text-[clamp(1.25rem,1.9vw,1.6rem)] leading-[1.4] font-bold text-white hyphens-none even-center">
            Every great leap begins with a shift in thinking, and every shift begins with people.
          </p>
          {/* CONTENT 03: the belief, on the same measure as the promise panel below (4 Dec 2026: both widened
              from 1000 to 1280 px, so the text runs fuller across the screen) */}
          <p data-m="copy" data-fill={phone ? undefined : 'tracking'} data-phone-full="" className="mx-auto mt-5 mb-0 max-w-[1280px] text-[clamp(1.02rem,1.3vw,1.15rem)] leading-[1.75] text-white/78 hyphens-none even-center">
            Faradigm was built on a simple belief: remarkable things happen when curious minds, skilled hands and shared ambition come together. A paradigm doesn’t shift on its own. It takes people willing to rethink what’s possible, and to do the careful work of making it real.
          </p>
          </div>
        </div>

        {/* CONTENT 04: the promise, in a framed panel under the text, every line centred (the cyan hairline and frame of
            the old vision and mission boxes). The last line carries the weight. #trademark: the old "Registered
            trademark" menu anchor. */}
        <aside data-m="copy" id="trademark" aria-label="Our promise" ref={promise} className="relative mt-[clamp(28px,3vw,44px)] w-full max-w-[1280px] border border-white/12 bg-brand-navy-deep/70 px-[clamp(24px,4vw,56px)] py-[clamp(20px,2.4vw,32px)]">
          <i aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-brand-cyan" />
          <p data-fill={phone ? undefined : 'size'} data-phone-full="" className="mx-auto my-0 text-[clamp(1.02rem,1.3vw,1.15rem)] leading-[1.75] text-white/80 hyphens-none even-center">Our promise is simple. We want you to feel confident in the choices you make, proud of what you build and curious about what comes next.</p>
          <p data-phone-full="" className="mx-auto mt-4 mb-0 border-t border-white/12 pt-4 text-[clamp(1.02rem,1.3vw,1.15rem)] leading-[1.75] text-pretty text-white/80 hyphens-none even-center">No two journeys are alike, so no two solutions should be.</p>
          {/* On phones one plain text, so its lines can be fitted; words stay whole ("engi-neering" was split there) */}
          <p data-phone-full="" className="mx-auto mt-4 mb-0 border-t border-white/12 pt-4 font-display text-[clamp(1.2rem,1.7vw,1.45rem)] leading-[1.35] font-extrabold text-white italic hyphens-none! text-center!">{phone ? 'At Faradigm, great engineering is only half the story. How it makes you feel is the other half.' : <>At Faradigm, great engineering is only half the story.<br className="max-sm:hidden" /> How it makes you feel is the other half.</>}</p>
        </aside>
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
 * Trusted Brands We Carry (was "Partnered with", 20 Nov 2026): the partners' logos, centred in one still row (kept at #trusted, where the menus link). Only the
 * named partners show; the empty blocks kept for partners to come stay out (5 Nov 2026, was an endless sliding strip
 * with them in it). The heading's letters flip up as it comes into view; each tile opens the company's website.
 */
export function TrustedGrid() {
  const root = useRef(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      // Split into words, then letters: letters alone let a phone wrap mid-word ("Car / ry", 7 Dec 2026)
      const head = new SplitText(q('h2'), { type: 'words,chars' });
      gsap.from(head.chars, { yPercent: 110, rotateX: -90, opacity: 0, stagger: 0.035, duration: 0.9, ease: 'expo.out', transformPerspective: 600, scrollTrigger: { trigger: q('h2'), start: 'top 85%' } });
      gsap.from(q('[data-m=tile]'), { opacity: 0, y: 30, stagger: 0.12, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: q('[data-m=tiles]'), start: 'top 90%' } });
    });
  }, { scope: root });

  // 7 Dec 2026 (second pass, to the design system's light card): a white panel with a hairline border and 0 px
  // corners, the logo on white (the logo files have white grounds, which showed as white patches on the light-blue
  // tile before), and a light-cyan strip with the name under a hairline. The cursor turns the border and the
  // name cyan; no lift, shine or zoom (the brand is flat). The red top edge is off: the + in Our Name is the page's
  // one red accent now.
  const tile = 'group flex h-full w-full flex-col border border-line bg-white no-underline transition-colors duration-300 hover:border-brand-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan';

  return (
    // 7 Dec 2026: white (4 Dec it took the light navy tint, which read as the same colour as the light-cyan
    // Specialists band above it). The About page alternates: navy hero, brand-navy Our Name, light-cyan Specialists,
    // white Trusted Brands, navy footer
    // 7 Dec 2026 ("too much white space"): the space above the heading cut from up to 80 px to 44 px
    <Section id="trusted" aria-labelledby="trusted-title" className="bg-surface pt-[clamp(28px,2.9vw,44px)] pb-[clamp(48px,6vw,80px)]">

      <div ref={root}>
        <Wrap>
          <div className="mb-12 flex flex-col items-center text-center">
            <h2 id="trusted-title" className="text-[clamp(2rem,4vw,3rem)] leading-[1.06] font-extrabold tracking-[-.025em] italic">
              Trusted Brands We Carry
            </h2>
            <Rail short className="mx-auto" />
          </div>
          <ul data-m="tiles" className="m-0 flex list-none flex-wrap justify-center gap-[clamp(16px,2.4vw,28px)] p-0">
            {partners.filter((t) => t.name).map((t) => {
              const body = (
                <>
                  <span className="flex h-[clamp(128px,10vw,156px)] items-center justify-center px-8">
                    <img src={`/partners/${t.logo}.webp`} alt={`${t.name} logo`} width={t.w} height={t.h} loading="lazy" decoding="async" className="h-[clamp(52px,4.4vw,68px)] w-auto max-w-full object-contain max-sm:h-12" />
                  </span>
                  <span className="mt-auto flex min-h-[52px] items-center justify-between gap-3 border-t border-line bg-cyan-100 px-5 py-3 text-left max-sm:px-4">
                    <span className="text-[15px] leading-tight font-semibold text-heading transition-colors duration-300 group-hover:text-brand-cyan">{t.name}</span>
                    {t.url && <span aria-hidden="true" className="shrink-0 font-mono text-[11px] tracking-[.14em] text-brand-cyan uppercase">Website ↗</span>}
                  </span>
                </>
              );
              return (
                <li key={t.logo} data-m="tile" className="flex w-[clamp(260px,27vw,340px)] max-sm:w-full">
                  {t.url
                    ? <a href={t.url} target="_blank" rel="noopener" aria-label={`${t.name} website (opens in a new tab)`} className={tile}>{body}</a>
                    : <div className={tile}>{body}</div>}
                </li>
              );
            })}
          </ul>
        </Wrap>
      </div>
    </Section>
  );
}
