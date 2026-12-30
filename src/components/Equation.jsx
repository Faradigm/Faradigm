import { useEffect, useLayoutEffect, useRef } from 'react';

// Layout effect in the browser (its cleanup runs before React removes the section), plain effect when pre-rendering
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
import { Wrap } from './ui/Layout.jsx';
import Rail from './ui/Rail.jsx';

// Splits a word into one span per letter, so each dropped letter can fall on its own
const letters = (text) => [...text].map((c, i) => <span key={i} data-m="ch" className="inline-block">{c}</span>);
// Splits a line into word spans, for the word-by-word light-up
const words = (text) =>
  text.split(' ').map((w, i, all) => (
    <span key={i}>
      <span data-m="wd">{w}</span>
      {i < all.length - 1 && ' '}
    </span>
  ));

// The line under the name (About brief, 4 Nov 2026: CONTENT 09 and 10). Team review, 4 Nov 2026: one line in one
// format, set like the bold opening line at the top of the About page; "handcraft" became "create".
const LINE = 'At Faradigm, we measure your exact requirement and create the perfect solution. As DC Specialists, we don’t just deliver a product, we deliver a paradigm change.';

/**
 * Name origin, as "The name" chapter of the story design (docs/home-story-preview, animation A12 name merge).
 * As the section comes into view, FARA·DS + PARA·DIGM grows in and the story plays by itself in about one second
 * (quickened on 4 Nov 2026; it was about two):
 * the extra letters (DS, PARA) fall away and spin off, the + shrinks, the gaps close so FARA and DIGM join into one
 * word that turns cyan, the real logo wipes in over it, the line underneath lights up word by word and a charge rail
 * fills. Scrolling back up past the same point rewinds it, a little faster, so it plays again on the way down.
 * It runs on time, not on the scroll, and never holds the page, so the arrow keys and the wheel move past it at the
 * normal pace (holding the page here cost 13 extra arrow-key presses).
 * GSAP loads only when the section is on a page, and nothing moves for visitors who ask for reduced motion: they see
 * the logo and the full line straight away.
 */
export default function Equation() {
  const root = useRef(null);

  useIsoLayoutEffect(() => {
    let mm;
    let cancelled = false;
    import('../lib/motion.js').then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !root.current) return;
      const section = root.current;
      const q = gsap.utils.selector(section);
      mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: reduce)', () => {
        // The finished state, without the motion
        gsap.set(q('[data-m=eq] > :not([data-m=logo])'), { opacity: 0 });
        gsap.set(q('[data-m=logo]'), { clipPath: 'inset(0 0% 0 0)' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const drop = q('[data-m=drop]');
        const op = q('[data-m=op]');
        const keep = q('[data-m=keep]');
        const logo = q('[data-m=logo]');
        const wds = q('[data-m=wd]');
        gsap.set(wds, { opacity: 0.12 });

        // Plays (about 1 s) once the section's top has come a third of the way up the screen; scrolling back up past
        // that point rewinds it at 1.6 times the speed (about 1.2 s), ready to play again. A page that opens already
        // past it (a reload, a link further down) plays it straight away. Times in seconds.
        const tl = gsap.timeline({ paused: true });
        tl.from(q('[data-m=eq]'), { scale: 0.75, opacity: 0, duration: 0.3, ease: 'power3.out' }, 0)
          // A brief moment to read FARADS + PARADIGM, then the merge
          .to(q('[data-m=drop] [data-m=ch]'), {
            y: () => gsap.utils.random(120, 360), x: () => gsap.utils.random(-120, 120), rotate: () => gsap.utils.random(-90, 90),
            opacity: 0, stagger: 0.02, duration: 0.28, ease: 'power2.in',
          }, 0.35)
          .to(op, { opacity: 0, scale: 0, duration: 0.18 }, 0.35)
          .to([...drop, ...op], { width: 0, paddingLeft: 0, paddingRight: 0, duration: 0.25, ease: 'power3.inOut' }, 0.5)
          .to(keep, { color: '#5CC4F4', duration: 0.15 }, 0.68)
          .to(logo, { clipPath: 'inset(0 0% 0 0)', duration: 0.3, ease: 'power3.inOut' }, 0.75)
          .to([...keep.map((k) => k.parentElement), ...op], { opacity: 0, duration: 0.15 }, 0.95)
          .to(wds, { opacity: 1, stagger: 0.008, duration: 0.12 }, 0.8);
        // The speed is set before play() and reverse(): GSAP keeps the direction in the sign of the time scale, so
        // setting it after reverse() would turn the rewind back into a forward play
        ScrollTrigger.create({
          trigger: section, start: 'top 65%',
          onEnter: () => tl.timeScale(1).play(),
          // Opened below the section and scrolled back up into it: play it then too
          onEnterBack: () => tl.timeScale(1).play(),
          onLeaveBack: () => tl.timeScale(1.6).reverse(),
        });
      });
    });
    return () => {
      cancelled = true;
      mm?.revert();
    };
  }, []);

  return (
    // 7 Dec 2026 ("too much white space"): the space under the rail cut from up to 96 px to 44 px
    <section
      ref={root}
      id="name"
      aria-label="Name origin"
      data-theme="dark"
      className="relative isolate overflow-hidden bg-brand-navy pt-[clamp(56px,7vw,96px)] pb-[clamp(28px,2.9vw,44px)] text-center text-white"
    >
      {/* 7 Dec 2026, to the design system: a flat brand-navy band (#060448, the guidelines' colour for brand fields),
          one step brighter than the hero's deep navy above it, and set apart from it by a solid cyan line along the
          top (the system separates bands by ground shifts and borders, and cyan is for lines). It was deep navy with
          glows, the same as the hero; a white band and a cyan-to-navy gradient were tried the same day. A faint grid
          of the theme's light cyan over it; the logo lands on a white card */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(92,196,244,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.06)_1px,transparent_1px)] bg-[length:32px_32px]" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-brand-cyan" />
      <Wrap>
        {/* FARA·DS + PARA·DIGM, with the logo plate waiting (clipped to nothing) over the middle */}
        <div
          data-m="eq"
          role="img"
          aria-label="Farads plus paradigm equals FaraDigm"
          className="relative flex items-center justify-center font-display text-[clamp(1.6rem,8.4vw,8.5rem)] leading-none font-extrabold tracking-[-.04em] whitespace-nowrap italic"
        >
          <span aria-hidden="true">
            <span data-m="keep" className="text-white">FARA</span>
            <span data-m="drop" className="inline-block overflow-hidden align-bottom text-[#5CC4F4]">{letters('DS')}</span>
          </span>
          <span data-m="op" aria-hidden="true" className="inline-block overflow-hidden px-[.18em] text-[#FF5C61]">+</span>
          <span aria-hidden="true">
            <span data-m="drop" className="inline-block overflow-hidden align-bottom text-[#5CC4F4]">{letters('PARA')}</span>
            <span data-m="keep" className="text-white">DIGM</span>
          </span>
          {/* The result is the real logo, full colour on its white card (as the brand asks) */}
          <span data-m="logo" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-[.55em] py-[.3em] [clip-path:inset(0_100%_0_0)]">
            <img src="/brand/faradigm-logo-720.webp" srcSet="/brand/faradigm-logo-720.webp 720w, /brand/faradigm-logo-1360.webp 1360w" sizes="(min-width: 1400px) 660px, 50vw" alt="Faradigm® logo" width="720" height="146" loading="lazy" decoding="async" className="block h-[clamp(48px,9.6vw,132px)] w-auto max-w-none" />
          </span>
        </div>
        {/* The logo plate is taller than the word row it sits over, so the lines start a little lower to clear it.
            4 Dec 2026: widened from 760 to 1100 px, so the line runs fuller (two lines on a laptop, was three) */}
        {/* data-phone-full (30 Dec 2026): on phones its lines all run edge to edge (components/PhoneEven.jsx), the words
            keeping their own spans for the light-up */}
        <p data-phone-full="" data-phone-words="" className="mx-auto mt-[clamp(52px,7vw,92px)] mb-0 max-w-[1100px] text-[clamp(1.2rem,1.7vw,1.45rem)] leading-[1.45] font-bold text-white even-center">{words(LINE)}</p>
        {/* The brand rail under the story (line, + node, the logo's gap with a charge crossing it, − node, line), the
            same one the other sections use (5 Nov 2026; it was a one-off bar that filled with cyan) */}
        <Rail short className="mx-auto mt-[clamp(32px,4vw,48px)]" />
      </Wrap>
    </section>
  );
}
