import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { whyApps, whyProof } from '../../data/content.js';
import { cn, prefersReducedMotion } from '../../lib/env.js';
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
    <figure className={cn('why-card group relative m-0 h-[220px] w-[300px] shrink-0 overflow-hidden max-sm:h-[190px] max-sm:w-[250px]', loaded ? (a.contain ? 'bg-white' : 'bg-brand-navy-deep') : 'skel')}>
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
      {/* Hover: cyan corner marks draw in and a scan line runs down the picture (index.css, .why-card) */}
      <span aria-hidden="true" className="why-corners" />
      <span aria-hidden="true" className="why-scan" />
      {/* The name shows along the bottom; hovering slides up the line about it */}
      <figcaption className="absolute inset-x-0 bottom-0 translate-y-[calc(100%-42px)] bg-brand-navy px-4 py-3.5 text-white transition-transform duration-[450ms] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:translate-y-0">
        <b className="block text-base leading-[1.2] font-extrabold italic">{a.name}</b>
        <span className="mt-2 block text-[13.5px] leading-[1.45] text-white/80">{a.text}</span>
      </figcaption>
    </figure>
  );
}

/**
 * Scroll speed made visible: while the page moves, the rows lean (skewX) with the direction of travel, up to
 * MAX_LEAN degrees, and ease back once it stops. Returns a ref for the rows' container (sets --lean on it).
 */
const MAX_LEAN = 6;
function useScrollLean() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return undefined;
    let last = window.scrollY;
    let lean = 0;
    let frame = 0;
    const tick = () => {
      const y = window.scrollY;
      const target = Math.max(-MAX_LEAN, Math.min(MAX_LEAN, (y - last) * 0.18));
      last = y;
      lean += (target - lean) * 0.18;
      if (target === 0 && Math.abs(lean) < 0.02) {
        lean = 0;
        frame = 0;
      } else frame = requestAnimationFrame(tick);
      el.style.setProperty('--lean', `${lean.toFixed(2)}deg`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}

const CARD = 316; // card width plus the gap
const NUDGE = 'transform .6s cubic-bezier(.2,.7,.2,1)';
// Each half of a row must cover the widest screen (about 2000 px) plus one round of the row's own cards on each
// side, the room the ‹ › buttons can move it by, so no gap ever shows at either end
const fill = (apps) => Array.from({ length: Math.ceil((2000 + 2 * apps.length * CARD) / (apps.length * CARD)) }, () => apps).flat();

/**
 * A row that glides sideways for ever: the cards (repeated to fill the screen) twice over, moved by half its width
 * per loop. Only the first card of each application is read out; repeats and the copy are hidden from screen readers.
 * Hover or focus pauses both rows (index.css, .why-carousel).
 *
 * The ‹ › buttons nudge the row one card at a time (`nudge` is { dir: -1 | 1 } from the parent) on a wrapper
 * around the gliding row, so the glide carries on. The wrapper starts one round of cards to the left; since the
 * cards repeat every round, a nudge that reaches a whole round is folded back without anyone seeing it.
 */
function Row({ apps, reverse = false, nudge }) {
  const cards = fill(apps);
  const shell = useRef(null);
  const shift = useRef(0); // cards moved by the buttons: + is towards the next ones (the row moves left)
  const round = apps.length;
  const place = (animate) => {
    shell.current.style.transition = animate ? NUDGE : 'none';
    shell.current.style.transform = `translateX(${-(round + shift.current) * CARD}px)`;
  };
  useLayoutEffect(() => place(false), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!nudge) return;
    // Already a whole round out (quick repeated presses): fold back first, invisibly, then move on
    if (Math.abs(shift.current + nudge.dir) > round) {
      shift.current -= Math.sign(shift.current) * round;
      place(false);
      shell.current.getBoundingClientRect(); // apply that before the animated step
    }
    shift.current += nudge.dir;
    place(true);
  }, [nudge]); // eslint-disable-line react-hooks/exhaustive-deps
  const settle = (e) => {
    if (e.target !== shell.current || Math.abs(shift.current) < round) return;
    shift.current -= Math.sign(shift.current) * round;
    place(false);
  };
  const set = (copy) => (
    <ul aria-hidden={copy || undefined} className="m-0 flex list-none gap-4 p-0">
      {cards.map((a, i) => <li key={`${a.id}-${i}`} aria-hidden={(!copy && i >= apps.length) || undefined}><AppCard app={a} /></li>)}
    </ul>
  );
  return (
    // Outside in: the lane (sweeps in, leans with the scroll speed), the drift with the page scroll (each row its
    // own way), the ‹ › shell, then the gliding row (index.css, .why-rows)
    <div className="w-max">
      <div className={cn('why-par w-max', reverse && 'why-par-rev')}>
        <div ref={shell} onTransitionEnd={settle} className="w-max will-change-transform">
          <div className={cn('why-row flex w-max gap-4', reverse && 'why-row-rev')}>
            {set(false)}
            {set(true)}
          </div>
        </div>
      </div>
    </div>
  );
}

/** ‹ or ›: moves both rows one card the other way, to bring in earlier or later applications. */
function NudgeButton({ dir, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir < 0 ? 'Show previous applications' : 'Show next applications'}
      className={cn(
        'absolute top-1/2 z-10 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/25 bg-brand-navy text-white shadow-[0_8px_24px_rgba(3,2,47,.28)] transition-[background-color,scale] duration-200 hover:scale-105 hover:bg-brand-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan active:scale-95 max-sm:size-10',
        dir < 0 ? 'left-[max(16px,calc((100vw-var(--container-page))/2-24px))]' : 'right-[max(16px,calc((100vw-var(--container-page))/2-24px))]',
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5">
        <path d={dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
      </svg>
    </button>
  );
}

export default function Why() {
  const live = usePauseOffscreen(); // the drift and the rows stop while off screen
  const [bgLoaded, setBgLoaded] = useState(false); // the navy band holds until the photo is in
  const [bgRef, bgSeen] = useInView({ threshold: 0.15 }); // ...and until the band scrolls into view
  const [nudge, setNudge] = useState(null); // the last ‹ › press (a new object each time, so repeats count)
  const [rowsRef, rowsSeen] = useInView({ threshold: 0.2 }); // the rows sweep in from opposite sides
  const lean = useScrollLean();
  return (
    <div ref={live}>
      <Section id="why" data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep text-white">
        {/* Backdrop: the FaraDigm range showcase (UCESS, DC supplies, KranKing, AAPM at a defence and grid site).
            Once the photo is in and the band scrolls into view, it is uncovered by an angled wipe (the logo's lean,
            a cyan line riding the edge); then it drifts slowly and moves slower than the page (parallax). Three
            sizes; the band is taller than wide on phones, so they take the middle one. Effects: index.css, .why-bg */}
        {/* Visibility is watched on this unclipped wrapper: the clipped layer inside has no area before its wipe */}
        <div ref={bgRef} aria-hidden="true" className="absolute inset-0 -z-20">
        <div data-in={(bgSeen && bgLoaded) || undefined} className="why-bg absolute inset-0">
          <img
            src="/range/scene-showcase.webp"
            srcSet="/range/scene-showcase-768.webp 768w, /range/scene-showcase-1024.webp 1024w, /range/scene-showcase.webp 1536w"
            sizes="(max-width: 767px) 1024px, 112vw"
            alt=""
            width="1536"
            height="1024"
            loading="lazy"
            decoding="async"
            onLoad={() => setBgLoaded(true)}
            className="absolute top-[-6%] left-[-6%] h-[112%] w-[112%] max-w-none object-cover object-[center_60%] opacity-90"
          />
        </div>
        </div>
        {/* The navy shade stays deep behind the text on the left and thins to the right so the equipment shows */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(3,2,47,.95)_22%,rgba(3,2,47,.6)_55%,rgba(3,2,47,.25)),linear-gradient(rgba(3,2,47,.1),rgba(3,2,47,.55)_45%,rgba(3,2,47,.88))] max-md:bg-[rgba(3,2,47,.86)]" />
        {/* Over the shade: a faint engineering grid drifting on the equipment side, and a soft band of light
            sweeping across the scene every few seconds */}
        <div aria-hidden="true" className="why-grid absolute inset-0 -z-10" />
        <div aria-hidden="true" className="why-sheen absolute inset-0 -z-10" />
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
          <Reveal>
            <h3 id="where-title" className="m-0 text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.08] font-extrabold italic">Where it goes to work</h3>
            <p className="mt-2 mb-0 text-base text-muted">Applications we have engineered and delivered. Hover a picture to read more.</p>
          </Reveal>
        </Wrap>
        {/* The two gliding rows, with ‹ › at the sides to move them by hand. Hovering anywhere here pauses them.
            Scrolling in, the rows sweep in from opposite sides; while the page moves they drift apart and lean
            with its speed; hovering a picture dims the rest (index.css, .why-rows) */}
        <div ref={rowsRef} data-in={rowsSeen || undefined} className="why-carousel relative">
          <div ref={lean} className="why-rows grid gap-4">
            <Row apps={whyApps.slice(0, 4)} nudge={nudge} />
            <Row apps={whyApps.slice(4)} reverse nudge={nudge} />
          </div>
          <NudgeButton dir={-1} onClick={() => setNudge({ dir: -1 })} />
          <NudgeButton dir={1} onClick={() => setNudge({ dir: 1 })} />
        </div>
      </Section>
    </div>
  );
}
