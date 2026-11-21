import { useMemo } from 'react';
import { ZOOM_HINT, ZOOM_HINT_MOUSE, ZOOM_HINT_TOUCH, clickZoom } from '../../lib/hoverZoom.js';
import { cn } from '../../lib/env.js';

// Click (or tap) to zoom, as on the catalogue's product pages (lib/hoverZoom.js): the photo zooms in on the spot
// clicked, the mouse pans it while zoomed, and a click, Esc or moving off zooms out. Used by the EV Trolley and
// ultracapacitor pages (21 Nov 2026). Give the photo inside it the ZOOM_IMG class for the ease in and out.

const ZoomHint = () => (
  <span className={ZOOM_HINT}>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-3.5"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5M11 8.5v5M8.5 11h5" /></svg>
    <span className={ZOOM_HINT_MOUSE}>Click to zoom</span>
    <span className={ZOOM_HINT_TOUCH}>Tap to zoom</span>
  </span>
);

export default function ZoomFrame({ label, scale = 2.2, className, children }) {
  const zoom = useMemo(() => clickZoom(scale), [scale]);
  return (
    <div data-zoom {...zoom} aria-label={label} className={cn('reg group/zoom relative cursor-zoom-in overflow-hidden data-[zooming]:cursor-zoom-out', className)}>
      {children}
      <ZoomHint />
    </div>
  );
}
