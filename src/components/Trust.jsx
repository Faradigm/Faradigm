import { trusted } from '../data/content.js';

export default function Trust() {
  return (
    <section id="trusted" aria-label="Customers and collaborators" className="border-b bg-surface py-10">
      <div className="mb-8 text-center font-mono text-xs leading-4 font-medium tracking-[.16em] text-muted uppercase">Trusted by</div>
      <div className="group/marquee overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <ul className="m-0 flex w-max list-none animate-marquee gap-16 p-0 will-change-transform group-hover/marquee:[animation-play-state:paused] max-sm:gap-10">
          {/* The list is repeated once so the -50% loop is seamless; the copy is hidden from assistive tech.
              Each partner is its logo with the name under it; a cyan diamond follows each one. */}
          {[false, true].map((copy) =>
            trusted.map((t) => (
              <li
                key={`${copy}-${t.logo}`}
                aria-hidden={copy || undefined}
                className="group/p flex items-center gap-16 after:size-2 after:rotate-45 after:bg-brand-cyan max-sm:gap-10"
              >
                <figure className="m-0 flex flex-col items-center gap-3">
                  <img
                    src={`/trusted/${t.logo}.webp`}
                    alt=""
                    width={t.w}
                    height={t.h}
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-auto max-w-[190px] object-contain max-sm:h-11"
                  />
                  <figcaption className="font-display text-[clamp(.95rem,1.6vw,1.1rem)] font-semibold whitespace-nowrap text-muted transition-colors duration-200 group-hover/p:text-heading">
                    {t.name}
                  </figcaption>
                </figure>
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
