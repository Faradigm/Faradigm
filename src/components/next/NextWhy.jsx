import { useRef } from 'react';
import { whyProof } from '../../data/content.js';
import { gsap, useGSAP, MOTION, FINE } from '../../lib/motion.js';
import { Wrap } from '../ui/Layout.jsx';

const LINE = 'Faradigm is your trusted DC specialist. From advanced power converters and energy storage systems to integrated solutions, we make sure your energy is ready to perform the moment you need it.';
const LIT = ['DC', 'specialist.', 'power', 'converters', 'energy', 'storage', 'systems'];

/**
 * Why FaraDigm®: the range at a defence and grid site fills the band, opening out of a slanted window and drifting
 * slower than the page. The statement lights up word by word as it is read (the key words in cyan). Then the three
 * reasons flip up as glass cards with big outlined numbers; with a mouse, a light follows the pointer inside each
 * card and the card leans towards it.
 */
export default function NextWhy() {
  const root = useRef(null);
  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const sec = root.current;
      gsap.fromTo(q('[data-m=photo]'), { scale: 0.82, opacity: 0.2 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 20%', scrub: true } });
      gsap.fromTo(q('[data-m=photo] img'), { scale: 1.35, yPercent: -8 }, { scale: 1.05, yPercent: 8, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo(q('[data-m=w]'), { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: q('[data-m=line]')[0], start: 'top 82%', end: 'bottom 45%', scrub: true } });
      gsap.from(q('[data-m=eyebrow]'), { x: -40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 70%' } });
      gsap.from(q('[data-m=card]'), {
        y: 120, rotateX: -55, opacity: 0, transformPerspective: 1000, transformOrigin: '50% 100%',
        stagger: 0.15, duration: 1.2, ease: 'expo.out', clearProps: 'transform',
        scrollTrigger: { trigger: q('[data-m=cards]')[0], start: 'top 85%' },
      });
      gsap.from(q('[data-m=num]'), { yPercent: 60, opacity: 0, stagger: 0.15, duration: 1.2, delay: 0.3, ease: 'expo.out', scrollTrigger: { trigger: q('[data-m=cards]')[0], start: 'top 85%' } });
    });
    mm.add(`${MOTION} and ${FINE}`, () => {
      const cards = q('[data-m=card]');
      const move = (e) => {
        const c = e.currentTarget;
        const r = c.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        c.style.setProperty('--mx', `${x}px`);
        c.style.setProperty('--my', `${y}px`);
        gsap.to(c, { rotateY: (x / r.width - 0.5) * 12, rotateX: -(y / r.height - 0.5) * 10, transformPerspective: 900, duration: 0.5, overwrite: 'auto' });
      };
      const leave = (e) => gsap.to(e.currentTarget, { rotateX: 0, rotateY: 0, duration: 0.9, ease: 'elastic.out(1,.6)', overwrite: 'auto' });
      cards.forEach((c) => { c.addEventListener('pointermove', move); c.addEventListener('pointerleave', leave); });
      return () => cards.forEach((c) => { c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', leave); });
    });
  }, { scope: root });

  return (
    <section ref={root} id="why" data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep py-[clamp(80px,10vw,140px)] text-white">
      <div aria-hidden="true" data-m="photo" className="absolute inset-0 -z-20 overflow-hidden will-change-transform">
        <img src="/range/scene-showcase.webp" srcSet="/range/scene-showcase-768.webp 768w, /range/scene-showcase-1024.webp 1024w, /range/scene-showcase.webp 1536w" sizes="100vw" alt="" loading="lazy" decoding="async" className="size-full object-cover object-[center_60%] will-change-transform" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(3,2,47,.96),rgba(3,2,47,.72)_35%,rgba(3,2,47,.8)_70%,rgba(3,2,47,.97))]" />
      <Wrap>
        <span data-m="eyebrow" className="mb-6 inline-flex items-center gap-3 font-mono text-xs tracking-[.24em] text-[#5CC4F4] uppercase">
          <i aria-hidden="true" className="h-px w-10 bg-brand-cyan" />Why FaraDigm®
        </span>
        <h2 className="sr-only">Why FaraDigm®</h2>
        <p data-m="line" className="m-0 max-w-[1050px] font-display text-[clamp(1.7rem,3.8vw,3.2rem)] leading-[1.18] font-extrabold tracking-[-.015em] italic text-left!">
          {LINE.split(' ').map((w, i, all) => (
            <span key={i}>
              <span data-m="w" className={LIT.includes(w.replace(/,$/, '')) ? 'text-[#5CC4F4]' : 'text-white'}>{w}</span>
              {i < all.length - 1 && ' '}
            </span>
          ))}
        </p>

        <ul data-m="cards" className="m-0 mt-[clamp(56px,7vw,96px)] grid list-none grid-cols-3 gap-6 p-0 max-lg:grid-cols-1">
          {whyProof.map((p, i) => (
            <li
              key={p.id}
              data-m="card"
              className="group relative overflow-hidden rounded-3xl border border-white/12 bg-[#0B0A3D]/80 p-[clamp(26px,3vw,36px)] transition-[border-color] duration-300 [transform-style:preserve-3d] hover:border-brand-cyan/60 before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(260px_circle_at_var(--mx,50%)_var(--my,0%),rgba(0,152,222,.28),transparent_70%)] before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100"
            >
              <span data-m="num" aria-hidden="true" className="block font-display text-[clamp(4rem,7vw,6rem)] leading-[.8] font-extrabold text-transparent italic [-webkit-text-stroke:1.5px_rgba(92,196,244,.75)] transition-colors duration-500 group-hover:text-brand-cyan">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="relative mt-8 mb-3 text-[clamp(1.3rem,1.9vw,1.6rem)] leading-tight font-extrabold text-white uppercase italic">{p.title}</h3>
              <p className="relative m-0 text-[15.5px] leading-[1.65] text-white/72 text-left!">{p.text}</p>
              <span aria-hidden="true" className="absolute bottom-0 left-0 h-[3px] w-0 bg-[linear-gradient(90deg,#0098DE,#5CC4F4)] transition-[width] duration-500 group-hover:w-full" />
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
}
