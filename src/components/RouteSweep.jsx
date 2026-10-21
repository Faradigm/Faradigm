import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Page change: a current runs along the top of the window, a cyan line with a bright spark at its head,
 * then fades. Skipped on the first load (the intro covers that) and for #section jumps within a page.
 */
export default function RouteSweep() {
  const { pathname } = useLocation();
  const first = useRef(true);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setRun((n) => n + 1);
  }, [pathname]);

  if (!run) return null;
  return <div key={run} aria-hidden="true" className="route-sweep" />;
}
