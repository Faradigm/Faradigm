import { Fragment, useState } from 'react';
import { whyApps, whyProof } from '../../data/content.js';
import { cn } from '../../lib/env.js';
import useInView from '../../hooks/useInView.js';
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js';
import Eyebrow from '../ui/Eyebrow.jsx';
import Rail from '../ui/Rail.jsx';
import Reveal from '../ui/Reveal.jsx';
import { Section, Wrap } from '../ui/Layout.jsx';

/**
 * Why FaraDigm, as a dark band: the booklet's defence-and-grid scene drifts faintly behind, the brand rail (+ and −)
 * draws across, and each proof point's title rises in as the line passes over it. Plain CSS, no drawings
 * (index.css, .why-surge); with reduced motion it all shows at once, still.
 */
function Surge() {
  const [ref, seen] = useInView({ threshold: 0.3 });
  return (
    <div ref={ref} data-in={seen || undefined} className="why-surge relative mt-14 max-md:mt-10">
      {/* The brand rail across the full width: line, + in the middle, −, line */}
      <Rail className="absolute inset-x-0 top-0 mt-0 max-md:hidden" />
      <ul className="m-0 grid list-none grid-cols-3 gap-[clamp(24px,4vw,56px)] p-0 pt-12 max-md:grid-cols-1 max-md:gap-10 max-md:pt-0">
        {whyProof.map((p) => (
          <li key={p.id} className="text-center">
            {/* A hyphenated word (off-the-shelf) is kept whole rather than broken at a hyphen */}
            <h3 className="why-fig mt-0 mb-2.5 text-[1.4rem] leading-[1.2] font-extrabold text-white uppercase italic">
              {p.title.split(' ').map((w, i) => <Fragment key={w}>{i > 0 && ' '}{w.includes('-') ? <span className="whitespace-nowrap">{w}</span> : w}</Fragment>)}
            </h3>
            <p className="mx-auto my-0 max-w-[32ch] text-base leading-[1.65] text-white/75">{p.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One picture card in the moving rows. A shimmering skeleton holds its place until the photo has loaded. */
function AppCard({ app: a }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <figure className={cn('group relative m-0 h-[220px] w-[300px] shrink-0 overflow-hidden max-sm:h-[190px] max-sm:w-[250px]', loaded ? (a.contain ? 'bg-white' : 'bg-brand-navy-deep') : 'skel')}>
      <img
        src={`/why/${a.id}.webp`}
        alt=""
        width={a.w}
        height={a.h}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={cn(
          'size-full transition-[opacity,scale] duration-700 group-hover:scale-[1.08]',
          a.contain ? 'object-contain px-[8%] pt-[6%] pb-[26%]' : 'object-cover',
          loaded ? 'opacity-100' : 'opacity-0',
        )}
      />
      {/* The name shows along the bottom; hovering slides up the line about it */}
      <figcaption className="absolute inset-x-0 bottom-0 translate-y-[calc(100%-42px)] bg-brand-navy px-4 py-3.5 text-white transition-transform duration-[450ms] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:translate-y-0">
        <b className="block text-base leading-[1.2] font-extrabold italic">{a.name}</b>
        <span className="mt-2 block text-[13.5px] leading-[1.45] text-white/80">{a.text}</span>
      </figcaption>
    </figure>
  );
}

// Each half of a row must be wider than the widest screen, or a gap shows as the loop restarts: about 2000 px
const CARD = 316; // card width plus the gap
const fill = (apps) => Array.from({ length: Math.ceil(2000 / (apps.length * CARD)) }, () => apps).flat();

/**
 * A row that glides sideways for ever: the cards (repeated to fill the screen) twice over, moved by half its width
 * per loop. Only the first card of each application is read out; repeats and the copy are hidden from screen readers.
 * Hover or focus pauses both rows (index.css, .why-rows).
 */
function Row({ apps, reverse = false }) {
  const cards = fill(apps);
  const set = (copy) => (
    <ul aria-hidden={copy || undefined} className="m-0 flex list-none gap-4 p-0">
      {cards.map((a, i) => <li key={`${a.id}-${i}`} aria-hidden={(!copy && i >= apps.length) || undefined}><AppCard app={a} /></li>)}
    </ul>
  );
  return (
    <div className={cn('why-row flex w-max gap-4', reverse && 'why-row-rev')}>
      {set(false)}
      {set(true)}
    </div>
  );
}

export default function Why() {
  const live = usePauseOffscreen(); // the drift and the rows stop while off screen
  const [bgLoaded, setBgLoaded] = useState(false); // the navy band holds until the photo is in, then it fades up
  return (
    <div ref={live}>
      <Section id="why" data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep text-white">
        {/* Backdrop: the FaraDigm range showcase (UCESS, DC supplies, KranKing, AAPM at a defence and grid site),
            drifting slowly. The navy shade stays deep behind the text on the left and thins to the right so the
            equipment shows through. Three sizes; the band is taller than wide on phones, so they take the middle one. */}
        <img
          src="/range/scene-showcase.webp"
          srcSet="/range/scene-showcase-768.webp 768w, /range/scene-showcase-1024.webp 1024w, /range/scene-showcase.webp 1536w"
          sizes="(max-width: 767px) 1024px, 112vw"
          alt=""
          aria-hidden="true"
          width="1536"
          height="1024"
          loading="lazy"
          decoding="async"
          onLoad={() => setBgLoaded(true)}
          className={cn(
            'absolute top-[-6%] left-[-6%] -z-20 h-[112%] w-[112%] max-w-none animate-why-drift object-cover object-[center_60%] transition-opacity duration-1000',
            bgLoaded ? 'opacity-90' : 'opacity-0',
          )}
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(3,2,47,.95)_22%,rgba(3,2,47,.6)_55%,rgba(3,2,47,.25)),linear-gradient(rgba(3,2,47,.1),rgba(3,2,47,.55)_45%,rgba(3,2,47,.88))] max-md:bg-[rgba(3,2,47,.86)]" />
        <Wrap>
          {/* No visible headline: the line itself leads. The h2 stays for search engines and screen readers. */}
          <Reveal className="max-w-[860px]">
            <Eyebrow type>Why FaraDigm®</Eyebrow>
            <h2 className="sr-only">Why FaraDigm®</h2>
            <p className="m-0 text-[clamp(1.5rem,2.8vw,2.2rem)] leading-[1.35] font-medium text-white">
              From the converter that makes clean DC to the storage that holds it and the system that puts it to work, we build every link, so your power is ready the moment you need it.
            </p>
          </Reveal>
          <Surge />
        </Wrap>
      </Section>

      <Section aria-labelledby="where-title" className="overflow-hidden bg-surface-alt">
        <Wrap className="mb-[34px]">
          <h3 id="where-title" className="m-0 text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.08] font-extrabold italic">Where it goes to work</h3>
          <p className="mt-2 mb-0 text-base text-muted">Applications we have engineered and delivered. Hover a picture to read more.</p>
        </Wrap>
        <div className="why-rows grid gap-4">
          <Row apps={whyApps.slice(0, 4)} />
          <Row apps={whyApps.slice(4)} reverse />
        </div>
      </Section>
    </div>
  );
}
