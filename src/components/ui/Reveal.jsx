import useInView from '../../hooks/useInView.js';
import { cn, finePointer } from '../../lib/env.js';

// Touch screens (19 Dec 2026, "in responsive the website feels laggy"): a flick carried blocks onto the screen while
// they were still hidden, waiting until 12 % of them showed, so the page looked empty for a moment and then caught up.
// There a block now starts its reveal a quarter of a screen before it comes into view, so it is already fading in as it
// arrives. Same motion and timing; with a mouse, as before.
const EARLY = finePointer ? undefined : { threshold: 0, rootMargin: '0px 0px 25% 0px' };

/**
 * Fades and lifts its content in the first time it scrolls into view.
 * Descendants can react to the reveal with `group-data-[in]/reveal:` variants.
 * `delay` is in tenths of a second (1 = 100ms) to stagger siblings.
 */
export default function Reveal({ as: Tag = 'div', delay = 0, className, style, children, ...rest }) {
  const [ref, seen] = useInView(EARLY);
  return (
    <Tag
      ref={ref}
      data-in={seen || undefined}
      style={delay ? { transitionDelay: `${delay * 100}ms`, ...style } : style}
      className={cn(
        'group/reveal translate-y-[34px] opacity-0 transition-[opacity,translate] duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)] data-[in]:translate-y-0 data-[in]:opacity-100',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
