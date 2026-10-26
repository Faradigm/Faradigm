import { useRef } from 'react';
import { trusted } from '../../data/content.js';
import { gsap, ScrollTrigger, useGSAP, MOTION, marquee } from '../../lib/motion.js';

/**
 * Trusted by, on navy: a giant outlined "TRUSTED BY" drifts behind, and the logos ride a strip in front on white
 * tiles. The strip races while the page scrolls, turns with the scroll direction and leans into it; under the mouse
 * it slows to a stop. Without motion the logos sit in a row that can be scrolled sideways.
 */
export default function NextTrust() {
  const root = useRef(null);
  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const [strip] = q('[data-m=strip]');
      strip.classList.replace('overflow-x-auto', 'overflow-hidden');
      const loop = marquee(q('[data-m=track]')[0], { duration: 30 });
      marquee(q('[data-m=ghost]')[0], { duration: 60, reversed: true });
      const lean = gsap.quickTo(q('[data-m=track]')[0], 'skewX', { duration: 0.5, ease: 'power3' });
      const st = ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onUpdate: (self) => lean(gsap.utils.clamp(-10, 10, -self.getVelocity() / 300)) });
      gsap.from(q('[data-m=tile]'), { y: 60, opacity: 0, rotateX: -50, transformPerspective: 800, stagger: 0.05, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 85%' } });
      const pause = () => gsap.to(loop, { timeScale: 0, duration: 0.6, overwrite: true });
      const play = () => gsap.to(loop, { timeScale: 1, duration: 0.6, overwrite: true });
      strip.addEventListener('pointerenter', pause);
      strip.addEventListener('pointerleave', play);
      return () => {
        st.kill();
        strip.removeEventListener('pointerenter', pause);
        strip.removeEventListener('pointerleave', play);
        strip.classList.replace('overflow-hidden', 'overflow-x-auto');
      };
    });
  }, { scope: root });

  // Two identical halves, so the -50% loop is seamless; the copy is hidden from screen readers
  const tiles = [0, 1].flatMap((copy) =>
    trusted.map((t) => (
      <li key={`${copy}-${t.logo}`} aria-hidden={copy ? true : undefined} data-m="tile" className="group flex w-[clamp(180px,17vw,230px)] shrink-0 flex-col items-center gap-3">
        <span className="grid h-[104px] w-full place-items-center rounded-2xl bg-white p-4 shadow-[0_20px_40px_-24px_rgba(0,0,0,.6)] transition-[translate,box-shadow] duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[0_0_0_2px_#0098DE,0_26px_50px_-24px_rgba(0,152,222,.7)]">
          <img src={`/trusted/${t.logo}.webp`} alt="" width={t.w} height={t.h} loading="lazy" decoding="async" className="max-h-16 w-auto max-w-full object-contain" />
        </span>
        <span className="font-display text-[15px] font-semibold whitespace-nowrap text-white/75 transition-colors group-hover:text-white">{t.name}</span>
      </li>
    )),
  );

  return (
    <section ref={root} id="trusted" data-theme="dark" aria-label="Customers and collaborators" className="relative isolate overflow-hidden bg-brand-navy-deep py-[clamp(56px,7vw,88px)]">
      <div aria-hidden="true" className="absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 overflow-hidden">
        <div data-m="ghost" className="flex w-max will-change-transform font-display text-[clamp(5rem,14vw,12rem)] leading-none font-extrabold whitespace-nowrap text-transparent uppercase italic [-webkit-text-stroke:1.5px_rgba(92,196,244,.12)]">
          {[0, 1].map((h) => <span key={h} className="pr-[.4em]">Trusted by ·&nbsp;</span>)}
        </div>
      </div>
      <p className="mb-10 text-center font-mono text-xs leading-4 font-medium tracking-[.24em] text-[#5CC4F4] uppercase">Trusted by</p>
      <div data-m="strip" className="overflow-x-auto [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <ul data-m="track" className="m-0 flex w-max list-none gap-8 p-0 py-3 pr-8 will-change-transform">{tiles}</ul>
      </div>
    </section>
  );
}
