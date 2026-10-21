import { Link } from 'react-router-dom';
import { cn } from '../lib/env.js';
import Reveal from './ui/Reveal.jsx';

/**
 * One product from the range (see `areas` in content.js): photo, name, one line and its key figures.
 * The whole card links on: to an enquiry with the product filled in, or to the catalogue.
 * Photos with their own scene fill the frame (`pos` picks the crop); cut-out shots (`fit: 'contain'`) sit on white.
 */
export default function RangeCard({ item: p, delay = 0, headingLevel: H = 'h4' }) {
  const contain = p.fit === 'contain';
  return (
    <Reveal delay={delay % 3} className="h-full">
      <Link
        to={p.to}
        className="charge-card group relative flex h-full flex-col overflow-hidden border bg-surface-raised transition-colors duration-200 before:absolute before:top-0 before:left-0 before:z-[1] before:h-1 before:w-0 before:bg-brand-cyan before:transition-[width] before:duration-[450ms] before:ease-[cubic-bezier(.2,.7,.2,1)] hover:border-brand-cyan hover:before:w-full"
      >
        <div className={cn('wipe relative aspect-[4/3] overflow-hidden', contain ? 'bg-white' : 'bg-surface-alt')}>
          <img
            src={p.img}
            alt={`${p.name}, FaraDigm®`}
            width={p.w}
            height={p.h}
            loading="lazy"
            decoding="async"
            style={p.pos ? { objectPosition: p.pos } : undefined}
            className={cn(
              'size-full transition-transform duration-[600ms] group-hover:scale-[1.04]',
              contain ? 'object-contain p-[6%]' : 'object-cover',
            )}
          />
          <span className="absolute top-3 left-3 rounded-pill bg-brand-navy px-2.5 py-1 font-mono text-[10px] font-medium tracking-[.14em] text-white uppercase">
            {p.tag}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <H className="text-[1.15rem] leading-[1.25] [overflow-wrap:anywhere]">{p.name}</H>
          <p className="mt-2 mb-4 text-sm leading-[21px] text-muted">{p.text}</p>
          <ul aria-label="Key figures" className="m-0 mb-4 flex list-none flex-wrap gap-1.5 p-0">
            {p.specs.map((s) => (
              <li key={s} className="bg-surface-highlight px-2 py-1 font-mono text-xs leading-none font-medium tracking-[.02em] text-heading">{s}</li>
            ))}
          </ul>
          <span className="mt-auto text-sm font-semibold text-link">
            {p.to.startsWith('/contact') ? 'Enquire' : 'See the catalogue'} <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
          </span>
        </div>
      </Link>
    </Reveal>
  );
}
