import { Link } from 'react-router-dom';
import { applicationTabs } from '../../data/content.js';
import { useCatalog } from '../../lib/catalog.js';
import { cn } from '../../lib/env.js';
import Reveal from '../ui/Reveal.jsx';
import SectionHead from '../ui/SectionHead.jsx';
import { Section, Wrap } from '../ui/Layout.jsx';
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js';
import ModuleScene from './ModuleScene.jsx';

const tile =
  'group relative isolate flex h-full flex-col overflow-hidden border bg-surface-raised p-7 transition-colors duration-300 hover:border-brand-cyan max-sm:p-6 before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:origin-left before:scale-x-0 before:bg-[linear-gradient(90deg,#0098DE,#3B38C9)] before:transition-transform before:duration-500 before:ease-[cubic-bezier(.16,1,.3,1)] hover:before:scale-x-100';

function Head({ n, title, text }) {
  return (
    <>
      <span className="font-mono text-xs font-medium tracking-[.16em] text-brand-cyan">[{n}]</span>
      <h3 className="mt-4 mb-2 text-[1.45rem]">{title}</h3>
      <p className="m-0 max-w-[38ch] text-[15px] text-muted">{text}</p>
    </>
  );
}

function Explore({ label = 'Explore', light = false }) {
  return (
    <span className={cn('mt-auto inline-flex items-center gap-2 pt-6 font-mono text-xs font-medium tracking-[.16em] uppercase', light ? 'text-white' : 'text-link')}>
      {label} <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
    </span>
  );
}

/**
 * "Everything about our technology": a bento grid, shown on the Products page.
 * `catalogueLink={false}` drops the "View the catalogue" link (it would point at the page it is on). Products is the big tile (a 3D power module you can
 * turn and open, and the live model count); Applications streams where they are used and opens the Portfolio;
 * About and Contact are compact. (Solutions and Service Support pages are hidden, so those tiles now point here.)
 */
export default function ExploreGrid({ index, catalogueLink = true }) {
  const live = usePauseOffscreen(); // looping animations stop while off screen
  const { products } = useCatalog();
  const apps = applicationTabs[0].items;

  return (
    <Section ref={live} className="isolate overflow-hidden bg-surface-alt">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(6,4,72,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,4,72,.05)_1px,transparent_1px)] bg-[length:32px_32px] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_45%,#000_30%,transparent_90%)]" />
      <Wrap>
        <SectionHead index={index} eyebrow="Explore Faradigm®" title="Everything about" bold="our technology." />

        <div className="grid grid-cols-4 grid-rows-[auto_auto] gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1 *:min-w-0">
          {/* 01 Products: the big tile */}
          <Reveal className="col-span-2 row-span-2 max-sm:col-span-1">
            {/* Not a link as a whole, so turning the model never leaves the page; the catalogue link sits at the bottom */}
            <div className={cn(tile, 'min-h-[440px] max-sm:min-h-0')}>
              <Head n="01" title="Products" text="Low cost, prismatic, aqueous electrolyte ultracapacitors with one of the lowest ESR in the industry, plus power modules and energy storage." />
              {/* A 3D power module: drag left or right to turn it, the lid lifts as you scroll */}
              <ModuleScene />
              <div className="mt-auto flex items-end justify-between gap-4 border-t pt-5">
                {products.length > 0 && (
                  <span className="font-mono text-[11px] tracking-[.14em] text-muted uppercase">
                    <strong className="mr-2 font-mono text-[1.9rem] leading-none font-medium tracking-normal text-heading">{products.length}</strong>models
                  </span>
                )}
                {catalogueLink && (
                  <Link to="/products" className="ml-auto">
                    <Explore label="View the catalogue" />
                  </Link>
                )}
              </div>
            </div>
          </Reveal>

          {/* 02 Applications: they stream past; opens Industries (the Solutions page and the Portfolio are removed) */}
          <Reveal delay={1} className="col-span-2 max-sm:col-span-1">
            <Link to="/industries" className={tile}>
              <Head n="02" title="Applications" text="Engine starting, battery assist, UPS, regenerative braking, elevators and more." />
              <div aria-hidden="true" className="relative mt-6 -mr-7 -ml-7 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)] max-sm:-mx-6">
                <div className="flex w-max animate-marquee gap-2.5 [animation-duration:28s] group-hover:[animation-play-state:paused]">
                  {[...apps, ...apps].map((a, i) => (
                    <span key={`${a}-${i}`} className="shrink-0 border bg-surface-alt px-3 py-1.5 font-mono text-xs whitespace-nowrap text-heading">{a}</span>
                  ))}
                </div>
              </div>
              <Explore label="See the industries" />
            </Link>
          </Reveal>

          {/* 03 About Us (the Portfolio already has tile 02)
          <Reveal delay={2}>
            <Link to="/work" className={tile}>
              <Head n="03" title="Our Work" text="Proven in the harshest conditions and in everyday infrastructure." />
              <div aria-hidden="true" className="mt-5 flex gap-2">
                {['Defence', 'Infrastructure'].map((t) => <span key={t} className="bg-brand-navy px-2.5 py-1 font-mono text-[10px] tracking-[.14em] text-white uppercase">{t}</span>)}
              </div>
              <Explore />
            </Link>
          </Reveal> */}
          <Reveal delay={2}>
            <Link to="/about" className={tile}>
              <Head n="03" title="About Us" text="A 100% subsidiary of Aartech Solonics Ltd., incorporated in 2017." />
              <div aria-hidden="true" className="mt-5 flex gap-2">
                {['Made in India', 'Since 2017'].map((t) => <span key={t} className="bg-brand-navy px-2.5 py-1 font-mono text-[10px] tracking-[.14em] text-white uppercase">{t}</span>)}
              </div>
              <Explore />
            </Link>
          </Reveal>

          {/* 04 Service Support: a dark tile with a live "engineer online" signal. Opens Contact (/support is hidden) */}
          <Reveal delay={3}>
            <Link to="/contact" data-theme="dark" className={cn(tile, 'border-brand-navy bg-brand-navy-deep text-white hover:border-brand-cyan')}>
              <span className="flex items-center justify-between font-mono text-xs font-medium tracking-[.16em] text-brand-cyan">
                [04]
                <span className="flex items-center gap-2 text-[10px] text-white/70"><span className="relative size-2 rounded-full bg-[#1FB978]"><span className="absolute inset-0 animate-ping rounded-full bg-[#1FB978]" /></span>ENGINEERS ONLINE</span>
              </span>
              <h3 className="mt-4 mb-2 text-[1.45rem] text-white">Service Support</h3>
              <p className="m-0 text-[15px] text-white/70">Share your energy storage pain points. Our team dives deep into your application.</p>
              <Explore label="Talk to us" light />
            </Link>
          </Reveal>
        </div>
      </Wrap>
    </Section>
  );
}
