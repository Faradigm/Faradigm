import { useRef } from 'react';
import { whyApps } from '../../data/content.js';
import { cn } from '../../lib/env.js';
import { gsap, useGSAP, MOTION } from '../../lib/motion.js';
import { Wrap } from '../ui/Layout.jsx';

/**
 * Where it goes to work: on large screens the section stays on screen (CSS sticky, so React's own nodes never move)
 * while scrolling carries a row of big application cards sideways. Each card leans with the speed of the scroll,
 * its picture drifts inside it, and hovering slides up the line about it. A counter and a bar track the way through,
 * and a huge outlined word drifts the other way behind. Phones and reduced motion get a row that scrolls sideways.
 */
export default function NextWork() {
  const root = useRef(null);
  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(`${MOTION} and (min-width: 1024px)`, () => {
      const sec = root.current;
      const [track] = q('[data-m=track]');
      const [view] = q('[data-m=view]');
      const [bar] = q('[data-m=bar]');
      const [count] = q('[data-m=count]');
      const cards = q('[data-m=card]');
      const dist = () => Math.max(0, track.scrollWidth - view.clientWidth);
      // The section is as tall as the sideways distance, plus one screen to sit on
      const size = () => { sec.style.height = `${dist() + innerHeight}px`; };
      size();
      sec.dataset.run = '';
      const lean = gsap.quickTo(track, 'skewX', { duration: 0.4, ease: 'power3' });
      // While the row slides, the cards pass under a still mouse: their hover effects would fire one after another
      // (and the line reveal changes the layout), so the row ignores the pointer until it settles
      let idle = 0;
      const still = () => { track.style.pointerEvents = ''; idle = 0; };
      gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: sec,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          invalidateOnRefresh: true,
          onRefreshInit: size,
          onUpdate: (self) => {
            gsap.set(bar, { scaleX: self.progress });
            // Rewritten only when the number changes (each new text means a new layout)
            const n = String(Math.min(cards.length, Math.floor(self.progress * (cards.length - 1)) + 1)).padStart(2, '0');
            if (count.textContent !== n) count.textContent = n;
            lean(gsap.utils.clamp(-8, 8, self.getVelocity() / -250));
            if (!idle) track.style.pointerEvents = 'none';
            clearTimeout(idle);
            idle = setTimeout(still, 180);
          },
        },
      });
      gsap.fromTo(q('[data-m=ghost]'), { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true } });
      gsap.from(q('[data-m=head] > *'), { y: 50, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 75%' } });
      return () => { clearTimeout(idle); still(); sec.style.height = ''; delete sec.dataset.run; };
    });
  }, { scope: root });

  return (
    <section ref={root} aria-labelledby="where-title" data-theme="dark" className="group/w relative bg-brand-navy text-white">
      <div className="relative overflow-hidden py-[clamp(56px,7vw,88px)] group-data-[run]/w:sticky group-data-[run]/w:top-0 group-data-[run]/w:flex group-data-[run]/w:h-screen group-data-[run]/w:flex-col group-data-[run]/w:justify-center group-data-[run]/w:py-0 group-data-[run]/w:pt-[76px]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_20%_30%,rgba(0,152,222,.2),transparent_70%),radial-gradient(40%_50%_at_90%_90%,rgba(185,6,11,.16),transparent_70%)]" />
        <span aria-hidden="true" data-m="ghost" className="pointer-events-none absolute top-1/2 left-0 -z-10 -translate-y-1/2 will-change-transform font-display text-[clamp(8rem,22vw,20rem)] leading-none font-extrabold whitespace-nowrap text-transparent uppercase italic select-none [-webkit-text-stroke:1.5px_rgba(92,196,244,.1)]">
          Delivered
        </span>
        <Wrap className="mb-[clamp(28px,4vw,44px)]">
          <div data-m="head" className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h3 id="where-title" className="m-0 text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.02] font-extrabold text-white italic">Where it goes to work</h3>
              <p className="mt-3 mb-0 text-[clamp(1rem,1.3vw,1.1rem)] text-white/70">Applications we have engineered and delivered. Hover a picture to read more.</p>
            </div>
            <div aria-hidden="true" className="hidden min-w-[220px] items-center gap-4 font-mono text-sm text-white/60 group-data-[run]/w:flex">
              <span><b data-m="count" className="font-medium text-white">01</b> / {String(whyApps.length).padStart(2, '0')}</span>
              <span className="relative h-0.5 flex-1 bg-white/15"><i data-m="bar" className="absolute inset-0 origin-left scale-x-0 bg-brand-cyan will-change-transform" /></span>
            </div>
          </div>
        </Wrap>
        <div data-m="view" className="overflow-x-auto pl-[max(24px,calc((100vw-1200px)/2+24px))] group-data-[run]/w:overflow-visible max-sm:pl-[18px]">
          <ul data-m="track" className="m-0 flex w-max list-none gap-6 p-0 pr-[10vw] pb-2 will-change-transform">
            {whyApps.map((a, i) => (
              <li key={a.id} data-m="card" className="group relative h-[clamp(340px,56vh,520px)] w-[clamp(270px,30vw,420px)] shrink-0 overflow-hidden rounded-[28px] bg-brand-navy-deep">
                <div className={cn('absolute inset-0 overflow-hidden', a.contain && 'bg-[linear-gradient(160deg,#FFFFFF,#E7ECF6)]')}>
                  <img
                    src={`/why/${a.id}.webp`}
                    alt=""
                    width={a.w}
                    height={a.h}
                    loading="lazy"
                    decoding="async"
                    className={cn('absolute inset-0 size-full transition-transform duration-700 group-hover:scale-110', a.contain ? 'object-contain px-[14%] pt-[10%] pb-[34%]' : 'object-cover')}
                  />
                </div>
                <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(0deg,rgba(3,2,47,.95)_8%,rgba(3,2,47,.35)_45%,transparent_70%)]" />
                <span aria-hidden="true" className="absolute top-5 left-5 rounded-full bg-brand-navy-deep/90 px-3.5 py-1.5 font-display text-[1.35rem] leading-none font-extrabold text-white italic">{String(i + 1).padStart(2, '0')}<span className="text-[#5CC4F4]"> / {String(whyApps.length).padStart(2, '0')}</span></span>
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <b className="block font-display text-[clamp(1.3rem,1.9vw,1.7rem)] leading-tight font-extrabold text-white italic">{a.name}</b>
                  <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 group-hover:grid-rows-[1fr] max-lg:grid-rows-[1fr]">
                    <span className="overflow-hidden">
                      <span className="block pt-2.5 text-[14.5px] leading-[1.5] text-white/80">{a.text}</span>
                    </span>
                  </span>
                  <span aria-hidden="true" className="mt-4 block h-0.5 w-full origin-left scale-x-[.12] bg-brand-cyan transition-transform duration-500 group-hover:scale-x-100" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
