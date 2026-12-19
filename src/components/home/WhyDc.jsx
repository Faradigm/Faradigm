import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/env.js';
import { fillAll } from '../../lib/evenLines.js';
import DcMascot from './DcMascot.jsx';

// Phones (18 Dec 2026, "in responsive also make the text alignment even properly"): the site keeps text left-aligned
// below 640 px (index.css, .even-lines), so these two cards' words ran ragged there. Now their paragraph is justified on
// phones too, and the bold closing line joins the fill: both end edge to edge, the last lines too, in a box narrowed
// (and centred) to the width with the narrowest word gaps. Set after the page is up, as the pre-rendered HTML can't know
// the screen; the fill runs again when it changes.
const PHONE = '(max-width: 639px)';
function usePhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(PHONE);
    const on = () => setPhone(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return phone;
}
// The closing line: left-aligned from 640 px (as before), justified and filled on phones
const closeAlign = 'max-[639px]:text-justify! max-[639px]:hyphens-none min-[640px]:text-left!';
import Eyebrow from '../ui/Eyebrow.jsx';
import Rail from '../ui/Rail.jsx';
import Reveal from '../ui/Reveal.jsx';
import { Section, Wrap } from '../ui/Layout.jsx';

// Home · Why DC? (20 Nov 2026, the team's copy; new copy 25 Nov 2026). Sits between the hero and the dark Why Faradigm?
// band: the line, then two columns (the war of the currents on the left, why we chose DC on the right), then the closing
// line on the rail. The paragraphs are justified (index.css, .even-lines).
// 25 Nov 2026: both columns are built the same way (Column below: title, small capital line, paragraph, closing line)
// with the same widths and spacing, so their titles, lines and closing lines sit level with each other side by side.

const COLUMNS = [
  {
    title: 'War of the currents',
    tag: 'Distance decided the race.',
    text: 'In the 1880s, Edison’s DC could only serve customers near the power station. Tesla’s AC could travel much farther, because transformers could raise its voltage for the long journey. After the Chicago World’s Fair in 1893 and Niagara Falls in 1895, AC became the backbone of the grid.',
    close: 'AC led because of one device, not because DC was wrong.',
    edge: 'border-l-brand-red hl-box-red',
  },
  {
    title: 'Why we chose DC',
    tag: 'The old reason for AC is gone.',
    text: 'Today, power electronics change DC voltage efficiently, without bulky conventional transformers. Solar panels generate DC, batteries store it, and EVs and data centres run on it. Every extra AC–DC conversion costs energy, space and money. Cut the conversions and you save all three.',
    close: 'So Faradigm went all in on DC and became its specialist.',
    edge: 'border-l-brand-cyan',
    mascot: true,
  },
];

// The war of the currents' two sides (10 Dec 2026): the portraits are cut from the team's "War of Currents" artwork
// (public/home/war-*.webp). Edison is DC, so he gets the site's DC cyan; Tesla is AC, the AC red.
// pos: which part of the photo shows. On phones the box is narrower than the photo, and Edison's face is at his photo's
// right edge, Tesla's at his left, so there the crop takes the other side (17 Dec 2026: it cut both faces at the middle).
const SIDES = [
  { name: 'Edison', current: 'DC', src: '/home/war-edison.webp', w: 430, h: 405, alt: 'Thomas Edison holding a lit bulb', chip: 'bg-brand-cyan', pos: 'object-[100%_30%] md:object-[35%_30%]' },
  { name: 'Tesla', current: 'AC', src: '/home/war-tesla.webp', w: 406, h: 405, alt: 'Nikola Tesla, chin on his hand, with a coil throwing sparks behind him', chip: 'bg-brand-red', pos: 'object-[0%_30%] md:object-[45%_30%]' },
];

const para = 'm-0 mt-3 text-[clamp(1rem,1.25vw,1.0625rem)] leading-[1.75] text-muted';
const strong = 'm-0 pt-4 text-[clamp(1.05rem,1.4vw,1.2rem)] leading-snug font-semibold text-heading md:mt-auto';
const subhead = 'm-0 font-display text-[clamp(1.3rem,2vw,1.6rem)] leading-tight font-extrabold text-heading italic';
const tagline = 'm-0 mt-1.5 font-mono text-[12px] tracking-[.14em] text-brand-cyan uppercase';

/** One column: a coloured rule on the left, the title, the small capital line, the paragraph, and the closing line at
 * the foot (md:mt-auto), so both columns' closing lines are level however long their paragraphs run.
 * 27 Nov 2026: each column is a tinted box that lights up on hover (index.css, .hl-box): AC in the logo red's tint,
 * DC in the brand cyan's. The box sits inside the Reveal, so its hover doesn't upset the reveal's own motion. */
function Column({ c }) {
  // Every line of the paragraph edge to edge, the last one too, centred so both margins match (lib/evenLines.js)
  const words = useRef(null);
  const phone = usePhone();
  useEffect(() => (words.current ? fillAll(words.current, phone ? { gaps: true } : undefined) : undefined), [phone]);
  return (
    <Reveal className="h-full">
      <div className={`hl-box even-lines flex h-full flex-col rounded-md border border-l-[3px] ${c.edge} p-[clamp(20px,2.4vw,32px)]`}>
        {/* 10 Dec 2026: the DC mascot (the chatbot character, waist up, arms folded) stands just left of the title, small,
            the title and its line beside him; the paragraph keeps the box's full width */}
        <div className="flex items-center gap-[clamp(12px,1.2vw,18px)]">
          {c.mascot && <DcMascot className="-mt-[clamp(8px,1vw,14px)] w-[clamp(54px,4.6vw,68px)] shrink-0" />}
          <div className="min-w-0">
            <h3 className={subhead}>{c.title}</h3>
            <p className={`${tagline} text-left!`}>{c.tag}</p>
          </div>
        </div>
        {/* 10 Dec 2026, on request: the closing line sits in the paragraph's (narrowed, centred) box, so it starts at
            the paragraph's left edge; still at the box's foot (md:mt-auto), level with the other column's */}
        <div ref={words} className="mx-auto flex w-full flex-1 flex-col">
          <p data-fill="tracking" className={`${para} text-justify hyphens-none`}>{c.text}</p>
          <p data-fill={phone ? 'tracking' : undefined} className={`${strong} ${closeAlign}`}>{c.close}</p>
        </div>
      </div>
    </Reveal>
  );
}

// The entrance, once, as the card comes into view (Reveal's data-in): each portrait slides in from its own side, the
// two halves of the top line run in from the corners and meet over the "vs". Nothing moves for reduced motion.
const enter = 'transition-[translate,opacity,scale] duration-[1000ms] ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none';

/** One side of the duel: the portrait in its top corner, fading toward the middle and the foot, the name and its
 * current under the face. */
function Side({ s, right }) {
  // 10 Dec 2026, on request: the fade toward the middle starts later (was #000 45%), so the faces stay clear and only
  // the inner edge melts into the navy. 17 Dec 2026: side by side (phones, tablets) the faces reach that inner edge, so
  // there only its last sliver fades (--fade) and a navy gap keeps the two men apart
  const fade = `linear-gradient(${right ? '270deg' : '90deg'}, #000 var(--fade), transparent 100%), linear-gradient(0deg, transparent, #000 32%)`;
  return (
    <figure
      className={cn(
        'relative m-0 aspect-[9/10] max-h-[300px] w-full overflow-hidden [--fade:94%] md:absolute md:top-0 md:aspect-auto md:h-full md:max-h-none md:w-[31%] md:[--fade:72%] md:max-xl:w-[250px]',
        right ? 'md:right-0' : 'md:left-0',
        enter,
        'opacity-0 group-data-[in]/reveal:translate-x-0 group-data-[in]/reveal:opacity-100 motion-reduce:translate-x-0 motion-reduce:opacity-100',
        right ? 'translate-x-10' : '-translate-x-10',
      )}
    >
      <img
        src={s.src}
        alt={s.alt}
        width={s.w}
        height={s.h}
        loading="lazy"
        decoding="async"
        className={`block size-full object-cover ${s.pos}`}
        style={{ maskImage: fade, maskComposite: 'intersect', WebkitMaskImage: fade, WebkitMaskComposite: 'source-in' }}
      />
      <figcaption className={`absolute bottom-[clamp(12px,1.4vw,20px)] flex items-center gap-2.5 ${right ? 'right-[clamp(16px,2vw,28px)] flex-row-reverse' : 'left-[clamp(16px,2vw,28px)]'}`}>
        <span className="font-display text-[clamp(1.2rem,1.7vw,1.5rem)] leading-none font-extrabold text-white italic">{s.name}</span>
        <span className={`rounded-full ${s.chip} px-2.5 py-1 font-mono text-[12px] leading-none font-semibold tracking-[.12em] text-white`}>{s.current}</span>
      </figcaption>
    </figure>
  );
}

/**
 * War of the currents as a duel (10 Dec 2026, on request: the two men in the left and right corners, compared), in its
 * own column beside Why we chose DC: a deep-navy card, Edison (DC) in the top-left corner and Tesla (AC) in the
 * top-right, facing each other, the "vs", title and line between them; the column's own words under them, the closing
 * line at the foot (level with the DC column's). The top line is cyan on the DC side and red on the AC side. On phones
 * and tablets the two portraits sit side by side above the words.
 */
function Duel({ c }) {
  // Every line of the paragraph edge to edge, the last one too, centred so both margins match (lib/evenLines.js)
  const words = useRef(null);
  const phone = usePhone();
  useEffect(() => (words.current ? fillAll(words.current, phone ? { gaps: true } : undefined) : undefined), [phone]);
  return (
    <Reveal className="h-full">
      <article className="relative isolate flex h-full flex-col overflow-hidden rounded-md bg-brand-navy-deep text-white">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 z-20 flex h-[3px]">
          <span className={`flex-1 origin-left scale-x-0 bg-brand-cyan ${enter} group-data-[in]/reveal:scale-x-100 motion-reduce:scale-x-100`} />
          <span className={`flex-1 origin-right scale-x-0 bg-brand-red ${enter} group-data-[in]/reveal:scale-x-100 motion-reduce:scale-x-100`} />
        </div>
        {/* The two corners, and between them the "vs", the title and its line */}
        <div className="relative grid grid-cols-2 gap-x-3 md:block md:h-[clamp(180px,14vw,210px)] md:max-xl:h-[225px]">
          {SIDES.map((s, i) => <Side key={s.name} s={s} right={i === 1} />)}
          <div className="relative z-10 col-span-2 flex flex-col items-center px-[clamp(20px,2.4vw,32px)] pt-6 text-center md:absolute md:inset-x-[22%] md:top-0 md:px-0 md:pt-[clamp(16px,1.8vw,24px)]">
            <div aria-hidden="true" className={`flex w-full max-w-[200px] items-center gap-3 ${enter} scale-75 opacity-0 delay-300 group-data-[in]/reveal:scale-100 group-data-[in]/reveal:opacity-100 motion-reduce:scale-100 motion-reduce:opacity-100`}>
              <span className="h-0.5 flex-1 bg-brand-cyan" />
              <span className="grid size-11 place-items-center rounded-full border-2 border-white/80 font-display text-[1.05rem] leading-none font-extrabold text-white italic">vs</span>
              <span className="h-0.5 flex-1 bg-brand-red" />
            </div>
            <h3 className={cn(subhead, 'mt-[clamp(14px,1.6vw,20px)] text-white')}>{c.title}</h3>
            <p className={cn(tagline, 'text-[#5CC4F4]')}>{c.tag}</p>
          </div>
        </div>
        <div className="relative z-10 flex flex-1 flex-col px-[clamp(20px,2.4vw,32px)] pb-[clamp(20px,2.4vw,32px)]">
          {/* The closing line in the paragraph's box too, so it starts at the paragraph's left edge (10 Dec 2026) */}
          <div ref={words} className="mx-auto flex w-full flex-1 flex-col">
            <p data-fill="tracking" className="even-lines m-0 mt-4 text-justify text-[clamp(1rem,1.25vw,1.0625rem)] leading-[1.75] text-white/80 hyphens-none md:mt-1">{c.text}</p>
            <p data-fill={phone ? 'tracking' : undefined} className={`m-0 pt-4 ${closeAlign} text-[clamp(1.05rem,1.4vw,1.2rem)] leading-snug font-semibold text-white md:mt-auto`}>{c.close}</p>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export default function WhyDc() {
  return (
    <Section id="why-dc" aria-labelledby="why-dc-title" className="bg-surface">
      <Wrap>
        <Reveal className="max-w-[880px]">
          <Eyebrow className="text-[clamp(1.05rem,1.3vw,1.25rem)] leading-snug font-semibold">Why DC?</Eyebrow>
          <h2 id="why-dc-title" className="m-0 text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.08] font-extrabold tracking-[-.02em] text-heading italic">
            AC led the grid. DC was never wrong.
          </h2>
        </Reveal>

        {/* 10 Dec 2026: the war of the currents is a duel card (Duel), still beside why we chose DC. 17 Dec 2026: side by
            side from 1241px only (was 921px): any narrower and the duel's title ran over the two faces */}
        <div className="mt-[clamp(28px,3.5vw,44px)] grid grid-cols-2 items-stretch gap-[clamp(20px,2.6vw,40px)] max-xl:grid-cols-1">
          <Duel c={COLUMNS[0]} />
          <Column c={COLUMNS[1]} />
        </div>

        <Reveal className="mt-[clamp(32px,4vw,52px)] flex flex-col items-center text-center">
          <p className="m-0 font-display text-[clamp(1.2rem,2vw,1.6rem)] leading-snug font-extrabold text-heading italic">
            One domain. End-to-End expertise. Limitless possibilities.
          </p>
          <Rail short className="mx-auto" />
        </Reveal>
      </Wrap>
    </Section>
  );
}
