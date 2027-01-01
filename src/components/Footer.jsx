import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { aartech, footerColumns, site, social } from '../data/content.js';
import { fillAll } from '../lib/evenLines.js';
import { cn } from '../lib/env.js';
import Logo from './ui/Logo.jsx';
import { WideWrap } from './ui/Layout.jsx';

// Every column starts with one of these labels on the same top line, then its items (5 Nov 2026: aligned)
const label = 'mb-3 block font-mono text-[10.5px] font-medium tracking-[.14em] text-white/55 uppercase';
const item = 'mb-2.5 leading-[1.45] last:mb-0';
const link = 'hover:text-ink';

// The works on a map, always shown: a picture of OpenStreetMap saved with the site (public/map/office-map.webp,
// centred on the Mohasa-Babai Industrial Area at 22.7669 N, 77.8325 E), so nothing loads from a map service and no
// cookies are set (the Privacy Policy promises visitors none). The pin marks the centre; a click opens Google Maps.
// Its name for screen readers is the map's alt text plus the credit line, so the visible text is part of it
export function OfficeMap() {
  return (
    <a
      href={site.mapsHref}
      target="_blank"
      rel="noopener"
      className="group relative block h-[160px] overflow-hidden border border-white/15 bg-[#f2efe9]"
    >
      <img src="/map/office-map.webp" alt="Open the FaraDigm works at Mohasa-Babai Industrial Area, Narmadapuram, in Google Maps." width="520" height="380" loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
      <svg viewBox="0 0 24 32" aria-hidden="true" className="absolute top-1/2 left-1/2 h-9 w-7 -translate-x-1/2 -translate-y-full drop-shadow-[0_3px_4px_rgba(3,2,47,.35)]">
        <path d="M12 0C5.4 0 0 5.3 0 11.9 0 20.8 12 32 12 32s12-11.2 12-20.1C24 5.3 18.6 0 12 0z" fill="#B9060B" />
        <circle cx="12" cy="12" r="4.5" fill="#fff" />
      </svg>
      <span className="absolute right-0 bottom-0 bg-white/85 px-1.5 py-0.5 text-[10px] leading-tight text-[#333]">© OpenStreetMap contributors</span>
    </a>
  );
}

// Social icons (only the ones with a link set in content.js are shown)
const socialIcons = {
  linkedin: <path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.5c0-1.3-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9V21H9z" />,
  instagram: <g fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" /></g>,
};

export default function Footer() {
  const socials = social.filter((s) => s.href);
  const addresses = useRef(null);
  useEffect(() => (addresses.current ? fillAll(addresses.current, { min: 0.86 }) : undefined), []);
  return (
    <footer data-theme="dark" className="bg-surface pt-12 pb-6 text-[15px] text-muted max-sm:pt-10 max-sm:pb-7">
      {/* The full-screen column, as the header */}
      <WideWrap>
        {/* On wide screens each column is as wide as its text, the spare width shared between them, and the address
            column keeps one width, so the addresses wrap the same on every monitor. Where all five don't fit in a row,
            the map and addresses drop to their own row instead of being squeezed.
            31 Dec 2026 ("remove the empty space"): tablets have the same row of four, the map row filling the width under
            it; phones pair them two by two, the logos beside Contact, then Explore beside Company, so no cell is empty. */}
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-10 lg:pr-14 max-sm:grid max-sm:grid-cols-2 max-sm:gap-y-8 *:min-w-0">
          {/* Stacked and centred: the logo, "100 % subsidiary of" under it, then the Aartech logo (opens the Aartech website) */}
          <div className="flex flex-col items-start self-start text-left max-sm:-order-2">
            <Logo plate className="inline-flex max-sm:w-full max-sm:max-w-[166px] max-sm:shrink max-sm:[&_img]:h-auto max-sm:[&_img]:w-full" />
            <p className="mt-4 mb-2 font-mono text-[11px] font-medium tracking-[.14em] whitespace-nowrap uppercase max-sm:text-[10.5px] max-sm:tracking-[.06em]">100 % subsidiary of</p>
            {/* Aartech Solonics' own reversed logo (white and red, with SOLONICS), made for dark backgrounds */}
            <a href={site.aartech} target="_blank" rel="noopener" className="inline-flex transition-opacity hover:opacity-85">
              <img src="/brand/aartech-logo-reversed.webp" alt="Aartech Solonics Ltd." width="105" height="61" loading="lazy" decoding="async" className="block h-[52px] w-auto" />
            </a>
          </div>

          {/* Explore, Contact (before About Us, 5 Nov 2026) and Company: each a label, then its items, spaced alike */}
          {footerColumns.map((col, i) => [
            i === 1 && (
              <div key="contact" className="max-sm:-order-1">
                <span className={label}>Contact</span>
                <ul className="m-0 list-none p-0">
                  <li className={item}><a href={site.phoneHref} className={link}>{site.phonePlain}</a></li>
                  {/* Always one line (31 Dec 2026): the column is exactly as wide as this address, so on some screens and
                      zoom levels a fraction of a pixel dropped its last letter to a second line */}
                  <li className={item}><a href={`mailto:${site.email}`} className={`${link} whitespace-nowrap`}>{site.email}</a></li>
                  {/* Social links (5 Dec 2026, team review of the outlined icon under the logos: "not good, try something
                      else"): with the contact details, as B2B sites list them, each a text link like the two above it
                      with the network's own logo before its name (LinkedIn's blue "in" square). Opens in a new tab. */}
                  {socials.map((s) => (
                    <li key={s.id} className={item}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`FaraDigm on ${s.name} (opens in a new tab)`} className={`${link} inline-flex items-center gap-2`}>
                        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[18px] shrink-0">
                          <rect width="24" height="24" rx="4" fill={s.color || 'transparent'} />
                          <g transform="translate(3.5 3.5) scale(.7)" className={s.color ? 'text-white' : undefined}>{socialIcons[s.id]}</g>
                        </svg>
                        {s.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ),
            <nav key={i} aria-label={i ? 'Company' : 'Explore'}>
              <span className={label}>{i ? 'Company' : 'Explore'}</span>
              <ul className="m-0 list-none p-0">
                {col.map((l) => (
                  <li key={l.label} className={item}>
                    <Link to={l.to} className={link}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>,
          ])}

          {/* Where to find us: map, the two addresses and social links (Contact has its own column, before About Us) */}
          <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-5 lg:grid-cols-[clamp(190px,16vw,230px)_280px] max-lg:w-full max-sm:col-span-2 max-sm:grid-cols-1">
            <OfficeMap />
            {/* 10 Dec 2026, on request ("left and right equal"): both addresses run edge to edge, their last lines too,
                as Home "Why Faradigm?" (lib/evenLines.js: the column may narrow a little and the letter spacing shifts
                very slightly; words stay whole). These are short, with long words, so no width fills a last line 90 %:
                86 % counts here, and the spare room is spread between the letters (text-justify: inter-character), not
                left as holes between the few words of a last line. Each label sits outside its paragraph so it isn't
                stretched. Phones (19 Dec 2026, "make this text even properly and professionally"): each link is a block
                fitted line by line (data-phone-even, components/PhoneEven.jsx). At most 320px wide: on tablets the addresses get a wide row
                of their own, where they ran to one or two short lines and could never come out even. */}
            <div ref={addresses} className="even-lines text-sm leading-[1.6] sm:max-w-[320px]">
              <span className={label}>Manufacturing office</span>
              <p data-fill="tracking" className="mt-0 mb-5 hyphens-none [text-justify:inter-character]">
                <a href={site.mapsHref} target="_blank" rel="noopener" data-phone-even="addresses" className={cn(link, 'max-sm:block')}>{site.addressLine}</a>
              </p>
              {/* The parent company's registered office in Bhopal (5 Nov 2026) */}
              <span className={label}>Registered office</span>
              <p data-fill="tracking" className="m-0 hyphens-none [text-justify:inter-character]">
                <a href={site.registeredMapsHref} target="_blank" rel="noopener" data-phone-even="addresses" className={cn(link, 'max-sm:block')}>{aartech.office}</a>
              </p>
            </div>
          </div>
        </div>
        {/* The © row: a hairline across the footer, then the legal links (left), the parent line and © (right). Both rows
            keep clear of the floating scroll gauge and chat button at the right edge (lg:pr-14) */}
        {/* Phones and tablets (31 Dec 2026): between the CEO character's spot at the left and Back to top at the right, so
            neither lies over it and phones need no empty band under it */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/10 pt-5 text-sm sm:max-lg:pr-14 sm:max-lg:pl-[92px] lg:pr-14 max-sm:flex-col max-sm:px-14 max-sm:text-center">
          {/* The legal links sit on the left and the © line on the right (5 Nov 2026), clear of the chat button */}
          {/* Privacy Policy and Cookie Policy are shown but not links for now (5 Nov 2026). The links were:
              <Link to="/privacy-policy" className={link}>Privacy Policy</Link>
              <Link to="/privacy-policy#s4" className={link}>Cookie Policy</Link>  (the cookie rules are a section of it) */}
          <p className="m-0 flex gap-6">
            <span aria-disabled="true" className="cursor-default">Privacy Policy</span>
            <span aria-disabled="true" className="cursor-default">Cookie Policy</span>
          </p>
          {/* "FUPL. 100% Subsidiary of Aartech Solonics Ltd." was taken off this row (27 Nov 2026): the parent line already
              sits under the logo above. The legal links stay left and the © line right, so the row has no gap in it. */}
          <span>© {new Date().getFullYear()} FUPL. All Rights Reserved.</span>
        </div>
      </WideWrap>
    </footer>
  );
}
