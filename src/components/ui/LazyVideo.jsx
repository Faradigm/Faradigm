import { useEffect, useRef, useState } from 'react';
import { posterUrl, videoUrl } from '../../lib/catalog.js';

/**
 * A product video that costs nothing until it is needed: nothing (not even the poster) is requested until
 * the player is about to scroll into view, and then only the poster frame. The video itself downloads only
 * when the visitor presses play, and streams from Cloudinary's CDN as it plays.
 */
export default function LazyVideo({ src, title }) {
  const box = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || near) return undefined;
    if (!('IntersectionObserver' in window)) return setNear(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '300px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  return (
    <div ref={box} className="aspect-video w-full bg-black">
      {near && (
        <video controls preload="none" playsInline poster={posterUrl(src)} title={title} className="block size-full object-contain">
          <source src={videoUrl(src)} type="video/mp4" />
          {/* Only if the compressed copy is not ready yet (just uploaded): fall back to the original */}
          <source src={src} />
        </video>
      )}
    </div>
  );
}
