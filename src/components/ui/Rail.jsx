import useInView from '../../hooks/useInView.js';
import { cn } from '../../lib/env.js';

/**
 * The brand rail, a cyan line that draws itself in and ends in a + node. `terminals` draws it as the logo does
 * instead: line, + node, an open gap (64px) that a spark of current keeps jumping, − node, and the line carries on.
 */
export default function Rail({ short = false, terminals = false, className }) {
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
