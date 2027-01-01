import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { whyApps } from '../../data/content.js';
import { cn } from '../../lib/env.js';
import useInView from '../../hooks/useInView.js';
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js';
import Eyebrow from '../ui/Eyebrow.jsx';
import Reveal from '../ui/Reveal.jsx';
import { Section, Wrap } from '../ui/Layout.jsx';
import { uiScale } from '../../lib/uiScale.js';
import { evenProps, useEvenWords, usePhone } from '../../hooks/useEvenWords.jsx';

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

// CONTENT 12, the paragraphs under the line (updated 20 Nov 2026 with the team's new wording)
const LEAD = 'Because the best solutions are built with you, not just for you.';
const WHY_TEXT = [
  'Faradigm is where deep expertise meets real-world manufacturing. Direct current is at the core of everything we do, and it is the reason we exist. As Direct Current Specialists, we bring focus, depth and precision to every solution, so when your idea runs on DC, you already have someone who understands it. That sharp focus is how our specialists turn complex requirements into solutions that simply work.',
  'Every solution we create is shaped by leading specialists and built on proven manufacturing expertise, making it innovative by design and dependable in practice. We don’t hand you something off the shelf and walk away. We listen, customise to your exact needs, and take it all the way from idea to reality, until you can look at what you’ve built and feel proud of it.',
  'No matter what you’re building, Faradigm gives you the accurate technology and a partner who truly understands your vision. Wherever your work meets direct current, we want to be right there with you, curious about your challenge and committed to your success.',
];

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
    shell.current.style.transform = `translateX(${-(round + shift.current) * CARD * uiScale()}px)`;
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
    // Outside in: the ‹ › shell, then the gliding row (index.css, .why-rows)
    <div ref={shell} onTransitionEnd={settle} className="w-max will-change-transform">
      <div className={cn('why-row flex w-max gap-4', reverse && 'why-row-rev')}>
        {set(false)}
        {set(true)}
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

/** `rows={false}`: the dark Why FaraDigm® band only, without the "Where it goes to work" rows (the new home page has its own). */
export default function Why({ rows = true }) {
  const live = usePauseOffscreen(); // the drift and the rows stop while off screen
  const [bgLoaded, setBgLoaded] = useState(false); // the navy band holds until the photo is in
  const [bgRef, bgSeen] = useInView({ threshold: 0.15 }); // ...and until the band scrolls into view
  // The photo starts loading once the band is within two screens. Not loading="lazy" on its own: the photo sits in
  // a layer clipped to nothing until its wipe, so the browser never counts it as visible and would never load it.
  const [nearRef, bgNear] = useInView({ rootMargin: '100% 0px 100% 0px' }); // one screen ahead (21 Nov 2026; was two, which fetched it on page load)
  // Pre-rendering has no IntersectionObserver, so useInView says "in view" there; trusting it made the built page
  // preload this below-the-fold photo ahead of the hero. It only turns eager once the page runs in the browser.
  const [inBrowser, setInBrowser] = useState(false);
  useEffect(() => setInBrowser(true), []);
  const [nudge, setNudge] = useState(null); // the last ‹ › press (a new object each time, so repeats count)
  // Every line of the lead and the paragraphs runs edge to edge, the last ones too (9 Dec 2026, lib/evenLines.js).
  // 19 Dec 2026, from the user's phone screenshots ("make the text alignment even also properly"): on phones too, with
  // chosen line breaks (hooks/useEvenWords.jsx). 21 Dec 2026 (the user's 320 px screenshot): the lead is fitted by its
  // type size instead (data-phone-size, components/PhoneEven.jsx), two even lines across the paragraphs' full width
  const phone = usePhone();
  const [words, fit] = useEvenWords(phone);
  return (
    <div ref={live}>
      <Section id="why" data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep text-white">
        {/* Backdrop: the FaraDigm range showcase (UCESS, DC supplies, KranKing, AAPM at a defence and grid site).
            Once the photo is in and the band scrolls into view, it is uncovered by an angled wipe (the logo's lean,
            a cyan line riding the edge); then it drifts slowly and moves slower than the page (parallax). Three
            sizes; the band is taller than wide on phones, so they take the middle one. Effects: index.css, .why-bg */}
        {/* Visibility is watched on this unclipped wrapper: the clipped layer inside has no area before its wipe */}
        <div ref={bgRef} aria-hidden="true" className="absolute inset-0 -z-20">
        <div ref={nearRef} className="absolute inset-0" />
        {/* The wipe moves layers (index.css, .why-wipe): a window slanted at the logo's lean slides in while its
            contents slide back by the same amount, so the photo stays put and only the slanted edge sweeps across */}
        <div data-in={(bgSeen && bgLoaded) || undefined} className="why-wipe absolute inset-0">
        <div className="why-bg">
        <div className="why-bg-in">
        <div className="why-bg-pic">
          <img
            src="/range/scene-showcase.webp"
            srcSet="/range/scene-showcase-768.webp 768w, /range/scene-showcase-1024.webp 1024w, /range/scene-showcase.webp 1536w"
            sizes="(max-width: 767px) 1024px, 112vw"
            alt="Energy storage and DC power conversion equipment at a site"
            width="1536"
            height="1024"
            loading={inBrowser && bgNear ? 'eager' : 'lazy'}
            decoding="async"
            // Decoded before the wipe starts, so the browser never has to unpack the big photo mid-scroll
            onLoad={(e) => { const done = () => setBgLoaded(true); e.currentTarget.decode ? e.currentTarget.decode().then(done, done) : done(); }}
            className="absolute top-[-6%] left-[-6%] h-[112%] w-[112%] max-w-none object-cover object-[center_60%] opacity-90"
          />
        </div>
        </div>
        </div>
        </div>
        </div>
        {/* The navy shade stays deep behind the text on the left and thins to the right so the equipment shows */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(3,2,47,.95)_22%,rgba(3,2,47,.6)_55%,rgba(3,2,47,.25)),linear-gradient(rgba(3,2,47,.1),rgba(3,2,47,.55)_45%,rgba(3,2,47,.88))] max-md:bg-[rgba(3,2,47,.86)]" />
        {/* Over the shade: a faint engineering grid drifting on the equipment side, and a soft band of light
            sweeping across the scene every few seconds */}
        <div aria-hidden="true" className="why-grid absolute inset-0 -z-10" />
        <div aria-hidden="true" className="why-sheen absolute inset-0 -z-10" />
        <Wrap>
          {/* CONTENT 11 (the small label) and 12 (the line, then three paragraphs), as sent on 5 Nov 2026. The three
              reasons that sat under the line (CONTENT 13 to 21) were removed then. The h2 stays for search engines and
              screen readers. */}
          {/* One column (5 Nov 2026): the line and the paragraphs share one width, the line broken after "with you,"
              and the paragraphs justified, so both edges run straight */}
          {/* 9 Dec 2026: the lead's hand-made break after "with you," is gone; the lead and every paragraph fill their
              lines edge to edge, the last line included (data-fill, lib/evenLines.js). Phones: see useEvenWords above; the
              box (eyebrow included, so all keep one left edge) is centred when it narrows */}
          <Reveal className="max-w-[880px]">
            <div ref={words} className="max-sm:mx-auto" style={fit ? { width: fit.w } : undefined}>
              <Eyebrow type className="text-[clamp(1.05rem,1.3vw,1.25rem)] leading-snug font-semibold text-white">Why Faradigm?</Eyebrow>
              <h2 className="sr-only">Why Faradigm?</h2>
              <p className="m-0 text-justify hyphens-none text-[clamp(1.5rem,2.8vw,2.2rem)] leading-[1.3] font-medium text-white max-sm:text-left" {...evenProps(phone, LEAD, fit?.paras[0], 'size', true)} data-phone-even={undefined} data-phone-size={phone ? '' : undefined} />
              <div className="mt-8 grid gap-4 text-[clamp(1rem,1.25vw,1.0625rem)] leading-[1.75] text-white/78 max-md:mt-6">
                {WHY_TEXT.map((t, i) => <p key={t.slice(0, 24)} className="m-0 text-justify hyphens-none max-sm:text-left" {...evenProps(phone, t, fit?.paras[i], 'tracking')} />)}
              </div>
            </div>
          </Reveal>
        </Wrap>
      </Section>

      {rows && (
      <Section aria-labelledby="where-title" className="overflow-hidden bg-surface-alt">
        {/* No scroll effects here: the heading and rows are simply in place */}
        <Wrap className="mb-[34px]">
          <h3 id="where-title" className="m-0 text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.08] font-extrabold italic">Where it goes to work</h3>
          <p className="mt-2 mb-0 text-base text-muted">Applications we have engineered and delivered. Hover a picture to read more.</p>
        </Wrap>
        {/* The two gliding rows, with ‹ › at the sides to move them by hand. Hovering anywhere here pauses them;
            hovering a picture dims the rest (index.css, .why-rows) */}
        <div className="why-carousel relative">
          <div className="why-rows grid gap-4">
            <Row apps={whyApps.slice(0, 4)} nudge={nudge} />
            <Row apps={whyApps.slice(4)} reverse nudge={nudge} />
          </div>
          <NudgeButton dir={-1} onClick={() => setNudge({ dir: -1 })} />
          <NudgeButton dir={1} onClick={() => setNudge({ dir: 1 })} />
        </div>
      </Section>
      )}
    </div>
  );
}
