import { Fragment, useRef } from 'react';
import { processSteps } from '../../data/content.js';
import { gsap, useGSAP, MOTION } from '../../lib/motion.js';
import { Wrap } from '../ui/Layout.jsx';

const FULL_NAME = ['Faradigm', 'Ultracapacitors', 'Private', 'Limited'];

/**
 * How we work: the four steps spell FUPL. On large screens the section stays on screen (CSS sticky) while scrolling
 * charges it: a current runs along the line, each giant letter fills with cyan from the bottom as the current
 * reaches it, its node lights, its step card rises into place and the matching initial of the company name lights.
 * Phones and reduced motion show the four steps filled, one under another.
 */
export default function NextProcess() {
  const root = useRef(null);
  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.from(q('[data-m=head] > *'), { y: 50, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 75%' } });
    });
    mm.add(`${MOTION} and (min-width: 1024px)`, () => {
      const sec = root.current;
      sec.dataset.run = '';
      const n = processSteps.length;
      // The cyan copy sits in a window that slides up from below while the copy slides down by the same amount,
      // so the letter appears to fill from the bottom using transforms only
      gsap.set(q('[data-m=fill]'), { yPercent: 100 });
      gsap.set(q('[data-m=fill] > span'), { yPercent: -100 });
      gsap.set(q('[data-m=card]'), { y: 60, opacity: 0.12 });
      gsap.set(q('[data-m=node]'), { backgroundColor: 'rgba(3,2,47,1)', color: '#5CC4F4' });
      gsap.set(q('[data-m=initial]'), { backgroundColor: 'rgba(0,152,222,0)', color: '#ffffff' });
      const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      tl.fromTo(q('[data-m=current]'), { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: n }, 0);
      q('[data-m=step]').forEach((step, i) => {
        tl.to(step.querySelector('[data-m=fill]'), { yPercent: 0, ease: 'none', duration: 0.8 }, i)
          .to(step.querySelector('[data-m=fill] > span'), { yPercent: 0, ease: 'none', duration: 0.8 }, i)
          .to(step.querySelector('[data-m=node]'), { backgroundColor: '#0098DE', color: '#ffffff', scale: 1.15, duration: 0.15 }, i + 0.7)
          .to(step.querySelector('[data-m=node]'), { scale: 1, duration: 0.15 }, i + 0.85)
          .to(step.querySelector('[data-m=card]'), { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, i + 0.4)
          .to(q('[data-m=initial]')[i], { backgroundColor: '#0098DE', color: '#03022F', duration: 0.2 }, i + 0.75);
      });
      return () => { delete sec.dataset.run; };
    });
  }, { scope: root });

  return (
    <section ref={root} id="process" data-theme="dark" className="group/p relative bg-brand-navy-deep text-white data-[run]:h-[300vh]">
      <div className="relative overflow-hidden py-[clamp(64px,8vw,110px)] group-data-[run]/p:sticky group-data-[run]/p:top-0 group-data-[run]/p:flex group-data-[run]/p:h-screen group-data-[run]/p:flex-col group-data-[run]/p:justify-center group-data-[run]/p:py-0 group-data-[run]/p:pt-[76px]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(45%_55%_at_50%_45%,rgba(0,152,222,.16),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,48px_48px,48px_48px]" />
        <Wrap>
          <div data-m="head" className="mb-[clamp(28px,4vw,48px)] text-center">
            <span className="mb-3 inline-flex items-center gap-3 font-mono text-xs tracking-[.24em] text-[#5CC4F4] uppercase">How we work</span>
            <h2 className="m-0 text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.04] font-extrabold text-white italic">How We Work: <b className="font-extrabold text-[#5CC4F4]">Precision at Every Farad</b></h2>
          </div>

          <div className="relative">
            {/* The line the current runs along, behind the nodes */}
            <span aria-hidden="true" className="absolute top-[clamp(118px,13vw,190px)] right-[12.5%] left-[12.5%] hidden h-0.5 bg-white/15 group-data-[run]/p:block">
              <i data-m="current" className="absolute inset-0 origin-left bg-[linear-gradient(90deg,#0098DE,#5CC4F4)] will-change-transform" />
            </span>
            <ol className="relative m-0 grid list-none grid-cols-4 gap-6 p-0 max-lg:grid-cols-2 max-sm:grid-cols-1">
              {processSteps.map((s) => (
                <li key={s.n} data-m="step" className="flex flex-col items-center text-center">
                  {/* The giant letter: an outline, with a cyan copy over it that fills from the bottom */}
                  <span aria-hidden="true" className="relative font-display text-[clamp(6rem,11vw,10rem)] leading-[.95] font-extrabold italic">
                    <span className="text-transparent [-webkit-text-stroke:2px_rgba(92,196,244,.45)]">{s.title[0]}</span>
                    <span data-m="fill" className="absolute inset-0 overflow-hidden will-change-transform"><span className="block text-brand-cyan will-change-transform">{s.title[0]}</span></span>
                  </span>
                  <span data-m="node" aria-hidden="true" className="relative z-[1] mt-3 grid size-11 place-items-center rounded-full border-2 border-brand-cyan bg-brand-cyan font-mono text-[12px] font-medium text-white">{s.n}</span>
                  <div data-m="card" className="mt-5 max-w-[280px] will-change-transform">
                    <h3 className="m-0 mb-2 text-[clamp(1.3rem,1.8vw,1.6rem)] font-extrabold text-white italic"><span className="text-[#5CC4F4]">{s.title[0]}</span>{s.title.slice(1)}</h3>
                    <p className="m-0 text-[14.5px] leading-[1.6] text-white/70 text-center!">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <p className="mt-[clamp(32px,4vw,52px)] mb-0 text-center! font-display text-[clamp(1.3rem,2.4vw,1.9rem)] leading-[1.25] font-extrabold text-white italic">
            {FULL_NAME.map((word, i) => (
              <Fragment key={word}>
                {i > 0 && ' '}
                <span className="whitespace-nowrap"><span data-m="initial" className="bg-brand-cyan px-[.08em] text-brand-navy-deep">{word[0]}</span>{word.slice(1)}</span>
              </Fragment>
            ))}
          </p>
        </Wrap>
      </div>
    </section>
  );
}
