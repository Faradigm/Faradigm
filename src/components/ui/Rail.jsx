import useInView from '../../hooks/useInView.js';
import { cn } from '../../lib/env.js';

/**
 * The brand rail, a cyan line that draws itself in. By default it is drawn as the logo does: line, + node in the middle,
 * an open gap (the same 64px on every rail) that a spark of current keeps jumping, − node, and the line carries on.
 * `terminals={false}` gives the older single line ending in a + node.
 */
export default function Rail({ short = false, terminals = true, className }) {
  const [ref, seen] = useInView({ threshold: 0.2 });
  return (
    <div ref={ref} aria-hidden="true" data-in={seen || undefined} className={cn('rail', short && 'short', terminals && 'terminals', className)}>
      {terminals && (
        <>
          <i className="ln" />
          <i className="nd">+</i>
          {/* The fixed gap between the terminals, with a spark of current jumping across it */}
          <i className="gap"><b /></i>
          <i className="nd minus">−</i>
          <i className="ln" />
        </>
      )}
    </div>
  );
}
