import useInView from '../../hooks/useInView.js';
import { cn } from '../../lib/env.js';

/**
 * The brand rail, a cyan line that draws itself in, drawn as the logo does: line, + node, an open gap as wide as the
 * logo's, − node, and the line carries on. A charge crosses the gap from + to −. `terminals={false}` gives the older
 * single line ending in a + node.
 */
export default function Rail({ short = false, terminals = true, className }) {
  const [ref, seen] = useInView({ threshold: 0.2 });
  return (
    <div ref={ref} aria-hidden="true" data-in={seen || undefined} className={cn('rail', short && 'short', terminals && 'terminals', className)}>
      {terminals && (
        <>
          <i className="ln" />
          <i className="nd">+</i>
          {/* The gap, with the charge crossing it (index.css, .rail-gap) */}
          <i className="rail-gap" />
          <i className="nd minus">−</i>
          <i className="ln" />
        </>
      )}
    </div>
  );
}
