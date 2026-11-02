import { Link } from 'react-router-dom';
import { whyApps } from '../../data/content.js';
import { cn } from '../../lib/env.js';
import { Wrap } from '../ui/Layout.jsx';

const TILE = 'group flex h-full flex-col overflow-hidden border border-brand-navy no-underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-cyan';
const PICTURE = 'relative aspect-[7/4] overflow-hidden';

/** The solid bar under a tile's picture: its name, an arrow, and on touch screens (no hover) the line about it. */
function Caption({ name, text }) {
  return (
    <span className="block flex-1 bg-brand-navy px-3.5 py-3.5 text-white transition-colors duration-200 group-hover:bg-[#1B1880] group-focus-visible:bg-[#1B1880]">
      <span className="flex items-center justify-between gap-3 text-[1.05rem] leading-snug font-semibold">
        {name}
        <span aria-hidden="true" className="flex-none text-xl leading-none transition-transform duration-200 group-hover:translate-x-1">→</span>
      </span>
      {text && <span className="mt-1.5 hidden text-sm leading-normal text-white/80 [@media(hover:none)]:block">{text}</span>}
    </span>
  );
}

/**
 * Where it goes to work: a plain grid of application tiles, each a picture over a solid navy bar with its name and an
 * arrow. Hovering a tile (or tabbing to it) slides the line about it up over the picture; touch screens show that line
 * in the bar instead. A tile opens the enquiry form with its application filled in. The last tile keeps the grid whole
 * and asks about anything not listed.
 */
export default function NextWork() {
  return (
    <section aria-labelledby="where-title" className="bg-surface py-[clamp(56px,7vw,88px)]">
      <Wrap>
        <div className="mb-[clamp(32px,4vw,48px)] text-center">
          <h3 id="where-title" className="m-0 text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.08] font-extrabold text-brand-navy italic">Where it goes to work</h3>
          <p className="mt-2 mb-0 text-base text-muted">Applications we have engineered and delivered. Hover a picture to read more.</p>
        </div>
        <ul className="m-0 grid list-none grid-cols-4 gap-x-8 gap-y-10 p-0 max-lg:grid-cols-2 max-lg:gap-x-5 max-lg:gap-y-6 max-sm:grid-cols-1">
          {whyApps.map((a) => (
            <li key={a.id}>
              <Link to={`/contact?product=${encodeURIComponent(a.name)}`} className={TILE}>
                <span className={cn(PICTURE, 'block bg-white')}>
                  <img
                    src={`/why/${a.id}.webp`}
                    alt=""
                    width={a.w}
                    height={a.h}
                    loading="lazy"
                    decoding="async"
                    className={cn('absolute inset-0 size-full transition-transform duration-500 group-hover:scale-105', a.contain ? 'object-contain p-3' : 'object-cover')}
                  />
                  <span className="absolute inset-x-0 bottom-0 translate-y-full bg-brand-navy/95 px-3.5 py-3 text-sm leading-normal text-white transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0 [@media(hover:none)]:hidden">{a.text}</span>
                </span>
                <Caption name={a.name} text={a.text} />
              </Link>
            </li>
          ))}
          <li>
            <Link to="/contact" className={TILE}>
              <span className={cn(PICTURE, 'grid place-content-center bg-brand-navy-deep px-5 text-center font-display text-[1.25rem] leading-tight font-extrabold text-white italic')}>
                Have a different application?
              </span>
              <Caption name="Tell us about it" />
            </Link>
          </li>
        </ul>
      </Wrap>
    </section>
  );
}
