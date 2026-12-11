import { cn } from '../../lib/env.js';
import Reveal from './Reveal.jsx';
import Eyebrow from './Eyebrow.jsx';
import Rail from './Rail.jsx';
import SplitWords from './SplitWords.jsx';

/**
 * Eyebrow (optional), headline, rail and optional lede, with a ghost index numeral behind when `index` is given.
 * `oneLine` keeps a longer headline on a single line from small tablets up (the type scales with the screen).
 * `compact` is for a long, sentence-like headline: a smaller size across the full width, so it sits on two lines
 * on desktop and tablet. `center` centres the eyebrow, headline, rail and lede. `accent`: word(s) of the headline
 * shown in the brand red (see SplitWords).
 */
export default function SectionHead({ index, eyebrow, title, bold, accent, oneLine = false, compact = false, center = false, children }) {
  return (
    <Reveal
      data-index={index}
      className={cn('relative isolate mb-12 before:pointer-events-none before:absolute before:top-1/2 before:right-0 before:-z-10 before:-translate-y-1/2 before:font-display before:text-[clamp(6rem,15vw,13rem)] before:leading-[.8] before:font-extrabold before:tracking-[-.04em] before:text-transparent before:italic before:content-[attr(data-index)] before:[-webkit-text-stroke:1.5px_var(--border)] max-sm:before:hidden *:max-w-[800px]', (oneLine || compact) && 'sm:*:max-w-none', center && 'text-center *:mx-auto')}
    >
      {eyebrow && <Eyebrow type>{eyebrow}</Eyebrow>}
      <h2 className={cn('leading-[1.04] font-extrabold tracking-[-.025em] italic', oneLine ? 'text-[clamp(2.2rem,4.4vw,3.6rem)] sm:whitespace-nowrap' : compact ? 'text-[clamp(1.75rem,3.3vw,2.75rem)] leading-[1.12]' : 'text-[clamp(2.2rem,5vw,3.6rem)]')}>
        <SplitWords text={title} accent={accent} /> <b className="font-extrabold"><SplitWords text={bold} start={String(title).split(' ').length} accent={accent} /></b>
      </h2>
      <Rail short />
      {children && <p className="mt-5 text-xl leading-[30px] text-muted">{children}</p>}
    </Reveal>
  );
}
