import { ORG } from './seo.js';

// The addresses of a range's opening video (data/industries.js `open.video`), all made by Cloudinary from the one
// upload: the poster frames, the copies that stream, the share image and the page's VideoObject. Each copy is built on
// its first request and kept, so every one used here is requested once when a video is added (no visitor waits).

/** `t` (a Cloudinary transformation) put into an upload's URL, with the file type `ext` */
export const cld = (url, t, ext) => url.replace('/video/upload/', `/video/upload/${t}/`).replace(/\.\w+$/, ext);

// The poster is a JPEG at quality 45 (9 Dec 2026): the garden's leaves made WebP and AVIF no smaller, and q_auto:eco
// came to 130 KB at 960 px against 92 KB here, with no visible difference behind the play button. 800 px suits most
// laptops (the video is 30-62 % of the screen wide), so they get 47-97 KB, less than the photos the videos replaced.
export const POSTER_W = [640, 800, 960, 1280];
export const poster = (v, w) => cld(v.src, `so_${v.at},c_limit,w_${w},q_45`, '.jpg');

// The copy that streams: 1600 px at q_auto:good on laptops and up (14 Dec 2026, on request "make the face sharper":
// 1280 px at q_auto:eco was visibly soft in faces and leaves), 960 px on phones. Two codecs (15 Dec 2026, measured on
// the 39.6 s EV video): VP9 in WebM where the browser plays it (Chrome, Edge, Firefox, Android), 16.8 MB at 1600 px and
// 7.5 MB at 960 px; else H.264 in MP4 (Safari and the rest), 20.0 MB and 11.2 MB. Both keep their index at the front,
// so playback starts while the rest downloads.
const SIZE = { wide: 'c_limit,w_1600,q_auto:good', narrow: 'c_limit,w_960,q_auto:good' };
export const WEBM = 'video/webm; codecs="vp9, vorbis"';
// `start` (seconds, optional): the copy begins that far in (Cloudinary's so_), so the upload itself stays whole
const copy = (v, t, ext) => cld(v.src, v.start ? `so_${v.start},${t}` : t, ext);
export const webmUrl = (v, narrow) => copy(v, `${narrow ? SIZE.narrow : SIZE.wide},vc_vp9,ac_vorbis`, '.webm');
export const mp4Url = (v, narrow) => copy(v, `${narrow ? SIZE.narrow : SIZE.wide},vc_h264,ac_aac`, '.mp4');

/** The page's share image (link previews): the poster frame at 1200 x 630 */
export const shareImage = (v) => cld(v.src, `so_${v.at},c_fill,w_1200,h_630,q_auto:good`, '.jpg');

/**
 * The video for search engines (schema.org VideoObject, so the page can show as a video result): name, what is said
 * in it (`desc`), its frames, upload time (`date`), length (`dur`, seconds) and the H.264 copy as the file.
 */
export const videoLd = (v, pageUrl) => ({
  '@type': 'VideoObject',
  '@id': `${pageUrl}#video`,
  name: v.title,
  description: v.desc,
  thumbnailUrl: [shareImage(v), poster(v, 1280)],
  uploadDate: v.date,
  duration: `PT${Math.round(v.dur)}S`,
  contentUrl: mp4Url(v, false),
  width: v.w,
  height: v.h,
  inLanguage: 'en-IN',
  isFamilyFriendly: true,
  publisher: ORG,
});
