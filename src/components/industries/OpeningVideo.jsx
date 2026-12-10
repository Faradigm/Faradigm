import { useRef, useState } from 'react';

// A range's opening video (C&I, 9 Dec 2026), streamed from Cloudinary's CDN, so it puts no load on the site's own
// servers. Until the visitor presses play only one poster frame loads (40–92 KB on phones and laptops, no more than the
// photo it replaced weighed); the <video> asks for nothing (preload="none", and its address is set only on play). Then a copy
// made for the web streams as it plays: H.264 at most 1280 px wide (960 px on phones), about 7 MB instead of the 72 MB
// original. Cloudinary builds each copy on its first request and keeps it.

const cld = (url, t, ext) => url.replace('/video/upload/', `/video/upload/${t}/`).replace(/\.\w+$/, ext);
const VIDEO_T = { wide: 'c_limit,w_1280,q_auto:eco,vc_h264,ac_aac', narrow: 'c_limit,w_960,q_auto:eco,vc_h264,ac_aac' };
// The poster is a JPEG at quality 45 (9 Dec 2026): the garden's leaves made WebP and AVIF no smaller, and q_auto:eco
// came to 130 KB at 960 px against 92 KB here, with no visible difference behind the play button. 800 px suits most
// laptops (the video is 46 % of the screen wide), so they get 63 KB, less than the photo this replaced (51–88 KB)
const POSTER_W = [640, 800, 960, 1280];
const poster = (v, w) => cld(v.src, `so_${v.at},c_limit,w_${w},q_45`, '.jpg');

// `start` (seconds, optional): the streamed copy begins that far in (Cloudinary's so_), so the uploaded file stays whole
const videoUrl = (v, t) => cld(v.src, v.start ? `so_${v.start},${t}` : t, '.mp4');

/** v: { src (the Cloudinary upload URL), at (poster frame, seconds), start (where playback begins), w, h, title } */
export default function OpeningVideo({ v }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  // Inside the click, so browsers let it play with sound
  const play = () => {
    const el = ref.current;
    if (!el) return;
    el.src = videoUrl(v, window.matchMedia('(max-width: 767px)').matches ? VIDEO_T.narrow : VIDEO_T.wide);
    setOn(true);
    el.play().catch(() => {});
  };

  return (
    <div className="relative aspect-video w-full self-center overflow-hidden rounded-md bg-brand-navy-deep">
      <video ref={ref} preload="none" playsInline controls={on} title={v.title} className="absolute inset-0 size-full object-contain" />
      {!on && (
        <button
          type="button"
          onClick={play}
          aria-label={`Play the video: ${v.title}`}
          className="group absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan"
        >
          <img
            src={poster(v, 960)}
            srcSet={POSTER_W.map((w) => `${poster(v, w)} ${w}w`).join(', ')}
            sizes="(max-width: 1023px) 100vw, 46vw"
            alt=""
            width={v.w}
            height={v.h}
            fetchPriority="high"
            decoding="async"
            className="block size-full object-cover"
          />
          <span aria-hidden="true" className="absolute top-1/2 left-1/2 grid size-[72px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-navy transition-colors duration-200 group-hover:bg-brand-cyan group-hover:text-white">
            <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 size-7"><path d="M7 4.5v15l12.5-7.5z" /></svg>
          </span>
        </button>
      )}
    </div>
  );
}
