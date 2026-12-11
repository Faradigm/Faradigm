import { Fragment } from 'react';

/**
 * A headline's words rise one after another out of their own line when the surrounding <Reveal> comes
 * into view (it keys off Reveal's `group/reveal`). Each word is masked, so it slides up from behind
 * its baseline instead of fading. The words are the real text (no hidden copy), so search engines and screen readers
 * read the headline once, as written.
 * `start` offsets the stagger, so a second part of the same headline carries on where the first stopped.
 * `accent` (one word or a list) shows those words in the brand red (11 Dec 2026: "DC" in Our DC Specialists).
 */
export default function SplitWords({ text, start = 0, accent }) {
  if (!text) return null;
  const words = String(text).split(' ');
  const red = new Set([].concat(accent ?? []));
  return (
    <>
      <span>
        {words.map((w, i) => (
          <Fragment key={i}>
            {/* Padding (cancelled by negative margin) leaves room for the italic lean and descenders inside the mask */}
            <span className="-mr-[.12em] -mb-[.14em] inline-block overflow-hidden pr-[.12em] pb-[.14em] align-bottom">
              <span
                className={`inline-block translate-y-[110%] transition-transform duration-[800ms] ease-[cubic-bezier(.2,.8,.2,1)] group-data-[in]/reveal:translate-y-0${red.has(w) ? ' text-accent' : ''}`}
                style={{ transitionDelay: `${120 + (start + i) * 70}ms` }}
              >
                {w}
              </span>
            </span>
            {i < words.length - 1 && ' '}
          </Fragment>
        ))}
      </span>
    </>
  );
}
