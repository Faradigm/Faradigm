import { Children } from 'react';
import useSeo from '../lib/seo.js';
import Reveal from './ui/Reveal.jsx';
import Eyebrow from './ui/Eyebrow.jsx';
import Rail from './ui/Rail.jsx';
import SplitWords from './ui/SplitWords.jsx';
import { Wrap } from './ui/Layout.jsx';
import BackLink from './ui/BackLink.jsx';

// Two circuit traces for the page hero: the + line (cyan) and the − line (navy), with right-angle bends
const TRACE_P = 'M0 118H170l26-26H360l26 26H600';
const TRACE_N = 'M0 150H120l22 18H330l22-18H600';

/** Circuit traces along the bottom of the band: they draw in, then current runs along them and a spark rides the + line. */
function Traces() {
  return (
    <svg aria-hidden="true" viewBox="0 0 600 190" preserveAspectRatio="xMaxYMax slice" className="ph-traces pointer-events-none absolute right-0 bottom-0 h-[190px] w-[min(44%,640px)] [mask-image:linear-gradient(90deg,transparent,#000_30%)] max-lg:hidden">
      <path d={TRACE_N} className="ph-trace ph-trace-n" />
      <path d={TRACE_P} className="ph-trace" />
      <path d={TRACE_P} className="ph-current" />
      {[[170, 118], [196, 92], [360, 92], [386, 118], [120, 150], [330, 168]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" className="ph-pad" />
      ))}
      <circle r="5" className="ph-spark" style={{ offsetPath: `path('${TRACE_P}')` }} />
    </svg>
  );
}

/**
 * Title band for inner pages: eyebrow, headline, rail, lede. It sits on the same white as the
 * header, so the logo never sits on a mismatched background. Also sets the page's title (`seoTitle`, else the
 * headline), description (the `description` prop, else the lede) and canonical URL; `image`, `crumb` and `schema`
 * go to useSeo as they are (the share image, the breadcrumb name and extra structured data).
 */
export default function PageHero({ eyebrow, title, bold, description, seoTitle, noindex, image, crumb, schema, children }) {
  const heading = `${title} ${bold || ''}`.trim();
  const lede = Children.toArray(children).filter((c) => typeof c === 'string').join(' ');
  // The browser-tab / search title: `seoTitle`, else the headline without its closing full stop
  useSeo({ title: seoTitle || heading.replace(/\.$/, ''), description: description || lede || undefined, noindex, image, crumb, schema });
  return (
    <section className="relative overflow-hidden border-b bg-surface pt-[128px] pb-[clamp(40px,5vw,64px)] max-sm:pt-[108px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] opacity-50 [background-size:44px_44px] [mask-image:linear-gradient(200deg,#000,transparent_55%)]"
      />
      <Traces />
      <Wrap className="relative">
        <Reveal className="max-w-[900px]">
          <BackLink className="mb-5 max-sm:mb-4" />
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h1 className="text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.06] font-extrabold tracking-[-.025em] italic [overflow-wrap:anywhere]">
            <SplitWords text={title} /> {bold && <b className="font-extrabold text-accent"><SplitWords text={bold} start={String(title).split(' ').length} /></b>}
          </h1>
          <Rail short />
          {children && <p className="mt-5 mb-0 max-w-[720px] text-xl leading-[30px] text-muted">{children}</p>}
        </Reveal>
      </Wrap>
    </section>
  );
}
