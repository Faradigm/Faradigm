import Eyebrow from '../ui/Eyebrow.jsx';
import Rail from '../ui/Rail.jsx';
import Reveal from '../ui/Reveal.jsx';
import { Section, Wrap } from '../ui/Layout.jsx';

// Home · Why DC? (20 Nov 2026, the team's copy). Sits between the hero and the dark Why Faradigm? band: the line,
// then two columns (the history on the left, why we chose DC on the right), then the closing line on the rail.
// Plain text on white, no effects; the paragraphs are justified (index.css, .even-lines).

const HISTORY = [
  'In the 1880s, Edison’s DC could only reach customers near the power station. Tesla’s AC could travel far, because a transformer could raise its voltage for the journey. After Chicago in 1893 and Niagara Falls in 1895, AC became the grid.',
];
const CHOSE = [
  'Modern power electronics now change DC voltage efficiently, without a transformer. And most of what we use already runs on DC: solar panels, batteries, EVs and data centres. Every AC to DC conversion costs you energy, space and money. Cut the conversions and you keep all three.',
];

const para = 'm-0 text-[clamp(1rem,1.25vw,1.0625rem)] leading-[1.75] text-muted';
const strong = 'm-0 mt-4 text-[clamp(1.05rem,1.4vw,1.2rem)] leading-snug font-semibold text-heading';
const subhead = 'm-0 font-display text-[clamp(1.3rem,2vw,1.6rem)] leading-tight font-extrabold text-heading italic';

export default function WhyDc() {
  return (
    <Section id="why-dc" aria-labelledby="why-dc-title" className="bg-surface">
      <Wrap>
        <Reveal className="max-w-[880px]">
          <Eyebrow>Why DC?</Eyebrow>
          <h2 id="why-dc-title" className="m-0 text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.08] font-extrabold tracking-[-.02em] text-heading italic">
            AC won the grid. DC was never wrong.
          </h2>
        </Reveal>

        <div className="mt-[clamp(28px,3.5vw,44px)] grid grid-cols-2 gap-[clamp(28px,4vw,64px)] max-md:grid-cols-1">
                    <Reveal className="even-lines flex flex-col border-l-[3px] border-brand-red pl-[clamp(16px,2vw,24px)] md:pr-[clamp(32px,8vw,120px)]">
            {HISTORY.map((t) => <p key={t.slice(0, 24)} className={para}>{t}</p>)}
            <p className={`${strong} md:mt-auto md:pt-4`}>AC won because of one device, not because DC was wrong.</p>
          </Reveal>
          <Reveal className="even-lines flex flex-col border-l-[3px] border-brand-cyan pl-[clamp(16px,2vw,24px)]">
            <h3 className={subhead}>Why we chose DC</h3>
            <p className="m-0 mt-1.5 font-mono text-[12px] tracking-[.14em] text-brand-cyan uppercase">The old reason for AC is gone.</p>
            {CHOSE.map((t) => <p key={t.slice(0, 24)} className={`${para} mt-3`}>{t}</p>)}
            <p className={`${strong} md:mt-auto md:pt-4`}>So Faradigm went all in on one domain, DC, and became its specialist.</p>
          </Reveal>
        </div>

        <Reveal className="mt-[clamp(32px,4vw,52px)] flex flex-col items-center text-center">
          <p className="m-0 font-display text-[clamp(1.2rem,2vw,1.6rem)] leading-snug font-extrabold text-heading italic">
            One domain. End-to-end expertise. Limitless possibilities.
          </p>
          <Rail short className="mx-auto" />
        </Reveal>
      </Wrap>
    </Section>
  );
}
