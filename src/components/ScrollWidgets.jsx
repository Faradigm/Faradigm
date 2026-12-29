import useScrollValue from '../hooks/useScrollValue.js';
import { cn } from '../lib/env.js';

// The page height only changes when content does, so it is watched (ResizeObserver) instead of read on every scroll
let pageMax = 0;
if (typeof window !== 'undefined') {
  const measure = () => { pageMax = document.documentElement.scrollHeight - window.innerHeight; };
  measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.documentElement);
  window.addEventListener('resize', measure);
}
const scrollPercent = () => {
  // The meter only shows on desktop (max-xl:hidden); below that it isn't redrawn at every percent either (17 Dec 2026)
  if (window.innerWidth <= 1240) return 0;
  const max = pageMax;
  return max > 0 ? Math.round(Math.min(1, Math.max(0, window.scrollY / max)) * 100) : 0;
};
const pastHalfScreen = () => window.scrollY > window.innerHeight * 0.5;
export const pastFold = () => window.scrollY > 700; // also tells CeoChibi.jsx when Back to top is on screen

/** State-of-charge meter: the page itself charges as you scroll. Ten cells, like the hero cell. */
export function ScrollMeter() {
  const pct = useScrollValue(scrollPercent);
  const show = useScrollValue(pastHalfScreen);
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed top-1/2 right-[3px] z-[45] flex -translate-y-1/2 flex-col items-center gap-1.5 px-0 pt-2 pb-1.5 opacity-0 transition-opacity duration-[400ms] max-xl:hidden',
        show && 'opacity-100',
      )}
    >
      <div className="h-[5px] w-2.5 bg-brand-cyan" />
      <div className="relative h-[min(40vh,320px)] w-[18px] overflow-hidden border-2 border-brand-cyan p-0.5">
        <div
          className="absolute inset-0.5"
          style={{ maskImage: 'repeating-linear-gradient(0deg, #000 0 calc(10% - 2px), transparent calc(10% - 2px) 10%)' }}
        >
          <div className="absolute inset-0 origin-bottom bg-brand-cyan" style={{ transform: `scaleY(${pct / 100})` }} />
        </div>
      </div>
      <div className="min-w-8 pt-0.5 text-center font-mono text-[10px] leading-[1.2] font-medium tracking-[.08em] text-brand-cyan">
        <span>{pct}%</span>
      </div>
    </div>
  );
}

/**
 * Back to top: in the bottom right corner (since 3 Dec 2026, when the round chat button that held the corner was
 * removed). Above the CEO mini character (z-50), who peeks out from behind it at the right (CeoChibi.jsx).
 */
export function ToTop() {
  const show = useScrollValue(pastFold);
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={cn(
        'to-top fixed right-[22px] bottom-[22px] z-50 grid size-12 max-sm:right-4 max-sm:bottom-4 place-items-center rounded-full border border-white/10 bg-brand-navy font-sans text-white shadow-popover transition-all duration-300 hover:bg-[#1B1880] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-cyan',
        show ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-3 opacity-0',
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-[2.2] [stroke-linecap:round] [stroke-linejoin:round]">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
