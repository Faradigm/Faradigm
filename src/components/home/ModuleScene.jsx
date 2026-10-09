import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/env.js';

const LOGO = '/brand/faradigm-logo-colour-1360.webp'; // large enough to stay sharp across the lid

/**
 * The Products tile's 3D power module. The three.js code is fetched only when the tile comes near the
 * screen, and the animation stops while it is off screen. Nothing stands in while it loads, and if the
 * device can't run WebGL the stage simply stays empty.
 */
export default function ModuleScene() {
  const host = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    let engine = null;
    let loading = false;
    let cancelled = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !engine && !loading) {
        loading = true;
        import('./moduleEngine.js')
          .then(({ startModule }) => {
            if (cancelled) return;
            engine = startModule(el, { logoUrl: LOGO, reduce: prefersReducedMotion, onReady: () => setReady(true) });
          })
          .catch(() => {}); // no WebGL or the chunk failed: the photo simply stays
      }
      engine?.setRunning(e.isIntersecting);
    }, { rootMargin: '300px 0px' });
    io.observe(el);
    return () => { cancelled = true; io.disconnect(); engine?.dispose(); };
  }, []);

  return (
    <div className="mx-auto my-auto w-full max-w-[600px]">
      <div ref={host} className="relative aspect-[16/10] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing max-sm:aspect-[4/3]">
        {ready && (
          <span aria-hidden="true" className="pointer-events-none absolute top-1 right-0 font-mono text-[11px] tracking-[.08em] text-muted max-sm:hidden">
            Drag to turn · scroll to look inside
          </span>
        )}
      </div>
      {/* The model's headline figures, under it so they never cover the front panel */}
      <div className="mx-auto mt-1 flex w-max border bg-surface-raised font-mono text-xs font-medium whitespace-nowrap *:border-r *:px-3.5 *:py-2.5 *:last:border-r-0 max-sm:text-[11px] max-sm:*:px-2.5">
        <span className="bg-brand-navy text-white">MXR150050B-DC</span>
        <span className="text-ink">50 kW</span>
        <span className="text-ink">1500 V</span>
        <span className="text-ink max-xs:hidden">&gt; 98.5 %</span>
      </div>
    </div>
  );
}
