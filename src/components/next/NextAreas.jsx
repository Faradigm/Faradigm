import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { areas } from '../../data/content.js';
import { cn } from '../../lib/env.js';
import { gsap, useGSAP, MOTION } from '../../lib/motion.js';
import { Wrap } from '../ui/Layout.jsx';

const pad = (n) => String(n).padStart(2, '0');

/**
 * What we do: the three areas as big panels that stack as the page scrolls (CSS sticky on large screens). Each new
 * panel slides up over the one before, which sinks back, shrinks and dims. Inside a panel the title rises in, a giant
 * outlined number drifts, and the product cards flip up one after another, their pictures pushing in on hover.
 */
export default function NextAreas() {
  const root = useRef(null);
  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.from(q('[data-m=head] > *'), { y: 60, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 75%' } });
      const panels = q('[data-m=panel]');
      panels.forEach((p, i) => {
        const st = { trigger: p, start: 'top 75%' };
        gsap.from(p.querySelectorAll('[data-m=rise]'), { y: 50, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: st });
        gsap.from(p.querySelectorAll('[data-m=prod]'), { y: 80, rotateX: -40, opacity: 0, transformPerspective: 900, transformOrigin: '50% 100%', stagger: 0.12, duration: 1.1, ease: 'expo.out', clearProps: 'transform', scrollTrigger: st });
        gsap.fromTo(p.querySelector('[data-m=big]'), { yPercent: 30 }, { yPercent: -30, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
        // The panel underneath sinks back as the next one slides over it
        const next = panels[i + 1];
        if (next) {
          const st2 = { trigger: next, start: 'top bottom', end: 'top 120px', scrub: true };
          gsap.to(p.querySelector('[data-m=inner]'), { scale: 0.9, ease: 'none', scrollTrigger: st2 });
          gsap.to(p.querySelector('[data-m=dim]'), { opacity: 0.6, ease: 'none', scrollTrigger: st2 });
        }
      });
    });
  }, { scope: root });

  return (
    <section ref={root} id="areas" className="relative bg-surface py-[clamp(64px,8vw,110px)]">
      <Wrap>
        <div data-m="head" className="mb-[clamp(36px,5vw,64px)] max-w-[900px]">
          <span className="mb-4 inline-flex items-center gap-3 font-mono text-xs tracking-[.24em] text-brand-cyan uppercase"><i aria-hidden="true" className="h-px w-10 bg-brand-cyan" />What we do</span>
          <h2 className="m-0 text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.04] font-extrabold tracking-[-.025em] italic">
            Complete DC solutions <b className="font-extrabold text-brand-cyan">for energy storage, power conversion, and real-world applications.</b>
          </h2>
        </div>
        <ol className="m-0 grid list-none gap-6 p-0">
          {areas.map((a, ai) => (
            <li key={a.id} data-m="panel" className="lg:sticky" style={{ top: `${96 + ai * 28}px` }}>
              <div data-m="inner" data-theme="dark" className="relative isolate overflow-hidden rounded-[32px] will-change-transform bg-[linear-gradient(150deg,#14116A,#060448_55%,#03022F)] p-[clamp(26px,4vw,56px)] text-white shadow-[0_-30px_60px_-40px_rgba(3,2,47,.6)] ">
                {/* Darkens the panel as the next one slides over it */}
                <div aria-hidden="true" data-m="dim" className="pointer-events-none absolute inset-0 z-10 bg-[#03022F] opacity-0 will-change-[opacity]" />
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:48px_48px]" />
                <span data-m="big" aria-hidden="true" className="pointer-events-none absolute -top-6 right-6 -z-10 will-change-transform font-display text-[clamp(9rem,20vw,17rem)] leading-none font-extrabold text-transparent italic select-none [-webkit-text-stroke:2px_rgba(92,196,244,.18)]">{pad(ai + 1)}</span>
                <div className="grid grid-cols-[minmax(0,.85fr)_minmax(0,1.6fr)] gap-[clamp(28px,4vw,56px)] max-lg:grid-cols-1">
                  <div>
                    <span data-m="rise" className="block font-mono text-xs tracking-[.2em] text-[#5CC4F4] uppercase">{pad(ai + 1)} / {pad(areas.length)}</span>
                    <h3 data-m="rise" className="mt-4 mb-4 text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.02] font-extrabold text-white italic">{a.title}</h3>
                    <p data-m="rise" className="m-0 max-w-[420px] text-[clamp(1rem,1.3vw,1.12rem)] leading-[1.6] text-white/75 text-left!">{a.text}</p>
                    {a.also && <p data-m="rise" className="mt-6 mb-0 font-mono text-xs tracking-[.08em] text-white/55">Also: {a.also}</p>}
                  </div>
                  <ul className={cn('m-0 grid list-none gap-4 p-0', a.items.length > 2 ? 'grid-cols-3 max-xl:grid-cols-2 max-sm:grid-cols-1' : 'grid-cols-2 max-sm:grid-cols-1')}>
                    {a.items.map((p) => (
                      <li key={p.id} data-m="prod">
                        <Link to={p.to} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[.04] transition-[border-color,translate,box-shadow] duration-300 hover:-translate-y-1.5 hover:border-brand-cyan/70 hover:shadow-[0_30px_60px_-30px_rgba(0,152,222,.7)]">
                          <div className="relative h-[170px] overflow-hidden bg-[linear-gradient(160deg,#FFFFFF,#E4E9F5)]">
                            <img src={p.img} alt="" width={p.w} height={p.h} loading="lazy" decoding="async" style={p.pos ? { objectPosition: p.pos } : undefined} className={cn('size-full transition-transform duration-700 group-hover:scale-110', p.fit === 'contain' ? 'object-contain p-4' : 'object-cover')} />
                            <span className="absolute top-3 left-3 rounded-full bg-brand-navy px-2.5 py-1 font-mono text-[10px] tracking-[.14em] text-white uppercase">{p.tag}</span>
                          </div>
                          <div className="flex flex-1 flex-col p-4">
                            <b className="text-[16px] leading-tight font-extrabold text-white italic">{p.name}</b>
                            <span className="mt-1.5 text-[13.5px] leading-[1.5] text-white/65">{p.text}</span>
                            <span className="mt-3 flex flex-wrap gap-1.5">
                              {p.specs.map((sp) => <span key={sp} className="border border-white/15 px-2 py-0.5 font-mono text-[11px] text-[#5CC4F4]">{sp}</span>)}
                            </span>
                            <span className="mt-auto pt-4 text-[13.5px] font-semibold text-white">
                              {p.to.startsWith('/contact') ? 'Enquire' : 'See the catalogue'} <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span>
                            </span>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Wrap>
    </section>
  );
}
