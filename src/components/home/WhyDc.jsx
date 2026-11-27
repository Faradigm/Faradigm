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
  },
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
  return (
    <Reveal className="h-full">
      <div className={`hl-box even-lines flex h-full flex-col rounded-md border border-l-[3px] ${c.edge} p-[clamp(20px,2.4vw,32px)]`}>
        <h3 className={subhead}>{c.title}</h3>
        <p className={`${tagline} text-left!`}>{c.tag}</p>
        <p className={para}>{c.text}</p>
        <p className={`${strong} text-left!`}>{c.close}</p>
      </div>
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

        <div className="mt-[clamp(28px,3.5vw,44px)] grid grid-cols-2 items-stretch gap-[clamp(20px,2.6vw,40px)] max-md:grid-cols-1">
          {COLUMNS.map((c) => <Column key={c.title} c={c} />)}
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
