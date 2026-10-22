import { processSteps } from '../data/content.js';
import useInView from '../hooks/useInView.js';
import { cn } from '../lib/env.js';
import Reveal from './ui/Reveal.jsx';
import SectionHead from './ui/SectionHead.jsx';
import { Section, Wrap } from './ui/Layout.jsx';

// Each step's dot lights after the current passes it
const dotDelays = ['delay-[350ms]', 'delay-[800ms]', 'delay-[1250ms]', 'delay-[1700ms]'];

export default function Process({ headless = false, index }) {
  const [ref, lit] = useInView({ threshold: 0.4 });
  return (
    <Section
      id="process"
      data-theme="dark"
      className="overflow-hidden bg-surface text-ink before:pointer-events-none before:absolute before:inset-0 before:bg-[linear-gradient(rgba(255,255,255,.055)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.055)_1px,transparent_1px)] before:[background-size:44px_44px] before:[mask-image:linear-gradient(200deg,#000,transparent_62%)]"
    >
      <Wrap className="relative">
        {headless ? <h2 className="sr-only">How we work</h2> : <SectionHead index={index} title="How We Work:" bold="Precision at Every Farad" />}

        {/* Current flows down the line and the steps charge in turn. Each box shows its step's first letter: F U P L */}
        <div
          ref={ref}
          className="relative grid grid-cols-4 gap-6 before:absolute before:inset-x-[6%] before:top-[34px] before:h-0.5 before:bg-brand-cyan before:opacity-30 max-lg:grid-cols-2 max-lg:gap-y-11 max-lg:before:hidden max-sm:grid-cols-1 max-sm:gap-y-9"
        >
          <span
            aria-hidden="true"
            className={cn(
              'absolute inset-x-[6%] top-[34px] h-0.5 origin-left scale-x-0 bg-brand-cyan transition-transform duration-[1800ms] ease-[cubic-bezier(.4,0,.2,1)] max-lg:hidden',
              lit && 'scale-x-100',
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              'absolute top-[21px] left-[6%] z-[2] size-7 rounded-pill bg-[radial-gradient(circle,#fff_0_4px,rgba(92,196,244,.85)_5px,rgba(0,152,222,.25)_9px,transparent_14px)] opacity-0 max-lg:hidden',
              lit && 'animate-current',
            )}
          />
          {processSteps.map((s, i) => (
            <Reveal key={s.n} id={`step-${s.n}`} delay={i} className="group/step relative px-1.5">
              <div
                className={cn(
                  'relative z-[1] mb-6 grid size-[76px] place-items-center border-2 border-brand-cyan bg-surface-highlight font-display text-[34px] font-extrabold text-heading italic transition-[background-color,border-color,color] duration-[400ms] group-hover/step:bg-white group-hover/step:text-brand-navy-deep',
                  lit && `bg-brand-cyan text-white ${dotDelays[i]}`,
                )}
              >
                <span aria-hidden="true">{s.title[0]}</span>
              </div>
              <h3 className="mt-1.5 mb-2.5 text-[1.2rem]"><span className="text-[#5CC4F4]">{s.title[0]}</span>{s.title.slice(1)}</h3>
              <p className="m-0 text-[15px] text-muted">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}
