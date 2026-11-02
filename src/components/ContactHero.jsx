import { useRef } from 'react';
import useSeo from '../lib/seo.js';
import { introOut, onIntroOut } from '../lib/intro.js';
import { gsap, useGSAP, MOTION, FINE } from '../lib/motion.js';
import Rail from './ui/Rail.jsx';
import BackLink from './ui/BackLink.jsx';
import { Wrap } from './ui/Layout.jsx';

// The Contact page's title band, in the About hero's style (components/AboutSections.jsx, AboutHero): the same
// dark band, blueprint grid, current lines and letter entrance, with the Contact page's own words. Motion is
// GSAP under the reduced-motion query, so the pre-rendered page and reduced-motion visitors see it finished.

const TITLE = 'Tell us about your';
const BOLD = 'application.';
const LEDE = "Whether it's a pain point, an OEM requirement or a partnership idea, our team would love to hear from you.";

// Thin current lines across the band (positions in %), each with a pulse of current running along it
const rails = [
  { dir: 'x', at: 24 },
  { dir: 'x', at: 78 },
  { dir: 'y', at: 64 },
  { dir: 'y', at: 90 },
];

// One span per letter, for the letter-by-letter entrance; words stay unbroken
const letters = (text) =>
  text.split(' ').map((word, w, all) => (
    <span key={w}>
      <span className="inline-block whitespace-nowrap">
        {[...word].map((c, i) => <span key={i} data-m="ch" className="inline-block will-change-transform">{c}</span>)}
      </span>
      {w < all.length - 1 && ' '}
    </span>
  ));

/**
 * Motion: the current lines draw across and pulses keep running along them; once the opening intro uncovers the
 * page the label decodes, the headline's letters spin up out of a blur ("application." flashes red), the rail
 * and the lede sharpen in. With a mouse, a soft light follows the pointer across the band.
 */
export default function ContactHero() {
  useSeo({ title: 'Contact Us: Enquiries & Quotes', schema: { pageType: 'ContactPage' }, description: 'Contact FaraDigm® about energy storage, power converters or a custom DC configuration: a pain point, an OEM requirement or a partnership idea.' });
  const root = useRef(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();

    mm.add(MOTION, () => {
      q('[data-m=rail]').forEach((rail, i) => {
        const x = rail.dataset.dir === 'x';
        gsap.from(rail, { [x ? 'scaleX' : 'scaleY']: 0, transformOrigin: x ? '0 50%' : '50% 0', duration: 1.8, delay: 0.2 + i * 0.2, ease: 'power3.inOut' });
        const pulse = rail.firstElementChild;
        gsap.timeline({ repeat: -1, repeatDelay: gsap.utils.random(0.6, 2.4), delay: 1.6 + i * 0.6 })
          .fromTo(pulse, { [x ? 'left' : 'top']: '0%' }, { [x ? 'left' : 'top']: '100%', duration: gsap.utils.random(3, 5), ease: 'power1.inOut' }, 0)
          .fromTo(pulse, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0)
          .to(pulse, { opacity: 0, duration: 0.4 }, '>-0.4');
      });

      const label = q('[data-m=scr]')[0];
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      tl.from(q('[data-m=back]'), { x: -30, opacity: 0, duration: 0.7 })
        .to(label, { scrambleText: { text: label.textContent, chars: '01+−DCAV', speed: 0.5, revealDelay: 0.25 }, duration: 1.1 }, 0.1)
        .from(q('[data-m=ch]'), {
          yPercent: 140, rotateX: -110, rotateZ: () => gsap.utils.random(-25, 25), opacity: 0, filter: 'blur(12px)',
          transformOrigin: '50% 100%', transformPerspective: 600, stagger: 0.03, duration: 1.3, clearProps: 'filter',
        }, 0.1)
        .fromTo(q('h1 .text-accent'), { textShadow: '0 0 0 rgba(255,92,97,0)' }, { textShadow: '0 0 34px rgba(255,92,97,1)', duration: 0.3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 1)
        .from(q('[data-m=copy]'), { y: 40, opacity: 0, filter: 'blur(10px)', stagger: 0.14, duration: 1.1, clearProps: 'filter' }, 0.6);

      let off;
      if (introOut()) tl.play();
      else off = onIntroOut(() => tl.play());

      // The current lines drift a little slower than the page
      gsap.to(q('[data-m=rails]'), { yPercent: 14, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      return () => off?.();
    });

    mm.add(`${MOTION} and ${FINE}`, () => {
      const el = root.current;
      const [spot] = q('[data-m=spot]');
      const sx = gsap.quickTo(spot, 'x', { duration: 0.8, ease: 'power3' });
      const sy = gsap.quickTo(spot, 'y', { duration: 0.8, ease: 'power3' });
      const move = (e) => {
        const r = el.getBoundingClientRect();
        sx(e.clientX - r.left);
        sy(e.clientY - r.top);
        gsap.to(spot, { opacity: 1, duration: 0.4, overwrite: 'auto' });
      };
      const leave = () => gsap.to(spot, { opacity: 0, duration: 0.6, overwrite: 'auto' });
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    });
  }, { scope: root });

  return (
    <section ref={root} data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep pt-[128px] pb-[clamp(48px,6vw,80px)] text-white max-sm:pt-[108px]">
      {/* A faint blueprint grid and a cyan glow on the right */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(45%_70%_at_90%_30%,rgba(0,152,222,.2),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,32px_32px,32px_32px]" />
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
      <div aria-hidden="true" data-m="spot" className="pointer-events-none absolute top-0 left-0 -z-10 -mt-[320px] -ml-[320px] size-[640px] rounded-full bg-[radial-gradient(circle,rgba(0,152,222,.22),transparent_65%)] opacity-0" />

      <Wrap>
        <div className="max-w-[900px]">
          <div data-m="back"><BackLink className="mb-5 max-sm:mb-4" /></div>
          <span data-m="scr" className="mb-3 block font-mono text-xs font-medium tracking-[.18em] text-[#5CC4F4] uppercase">Contact Us</span>
          {/* Letters are split for the entrance, so the heading carries its own label for screen readers */}
          <h1 aria-label={`${TITLE} ${BOLD}`} className="text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.06] font-extrabold tracking-[-.025em] text-white italic">
            <span aria-hidden="true">{letters(TITLE)}</span>{' '}
            <span aria-hidden="true" className="text-accent">{letters(BOLD)}</span>
          </h1>
          <div data-m="copy"><Rail short /></div>
          <p data-m="copy" className="mt-5 mb-0 max-w-[720px] text-[clamp(1.05rem,1.5vw,1.25rem)] leading-[1.6] text-white/80">{LEDE}</p>
          {/* The office days, as a small badge */}
          <span data-m="copy" className="mt-6 inline-flex items-center gap-2.5 border border-white/25 bg-white/5 px-3.5 py-2 font-mono text-xs tracking-[.12em] text-white/85 uppercase">
            <i aria-hidden="true" className="size-2 rounded-full bg-[#1FB978]" />
            Office open · Mon–Sat
          </span>
        </div>
      </Wrap>
    </section>
  );
}
