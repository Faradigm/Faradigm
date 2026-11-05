import { Link } from 'react-router-dom';
import { aartech, footerColumns, site, social } from '../data/content.js';
import Logo from './ui/Logo.jsx';
import { WideWrap } from './ui/Layout.jsx';

// Opens the registered office (Aartech Solonics Ltd., Arera Colony, Bhopal) in Google Maps
const REGISTERED_MAPS = 'https://www.google.com/maps/search/?api=1&query=Ashirwad%2C+E-2%2F57%2C+Arera+Colony%2C+Bhopal+462016';
const label = 'mb-1 block font-mono text-[10.5px] font-medium tracking-[.14em] text-muted uppercase';
const link = 'hover:text-ink';

// The works on a map, always shown: a picture of OpenStreetMap saved with the site (public/map/office-map.webp,
// centred on the Mohasa-Babai Industrial Area at 22.7669 N, 77.8325 E), so nothing loads from a map service and no
// cookies are set (the Privacy Policy promises visitors none). The pin marks the centre; a click opens Google Maps.
// Also used beside the contact details on the Contact page (components/Contact.jsx)
export function OfficeMap() {
  return (
    <a
      href={site.mapsHref}
      target="_blank"
      rel="noopener"
      aria-label="Open the works at Mohasa-Babai Industrial Area in Google Maps"
      className="group relative block h-[160px] overflow-hidden border border-white/15 bg-[#f2efe9]"
    >
      <img src="/map/office-map.webp" alt="Map of the FaraDigm works at Mohasa-Babai Industrial Area, Narmadapuram" width="520" height="380" loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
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
  return (
    <footer data-theme="dark" className="bg-surface pt-8 pb-5 text-[15px] text-muted">
      {/* The full-screen column, as the header */}
      <WideWrap>
        <div className="grid grid-cols-[1.3fr_.8fr_.8fr_2.2fr] gap-10 max-lg:grid-cols-3 max-sm:grid-cols-2 max-sm:gap-8 *:min-w-0">
          {/* Stacked and centred: the logo, "100 % subsidiary of" under it, then the Aartech logo (opens the Aartech website) */}
          <div className="flex flex-col items-center self-start text-center max-lg:col-span-3 max-sm:col-span-2">
            <Logo plate className="inline-flex" />
            <p className="mt-4 mb-2 font-mono text-[11px] font-medium tracking-[.14em] uppercase">100 % subsidiary of</p>
            {/* Aartech Solonics' own reversed logo (white and red, with SOLONICS), made for dark backgrounds */}
            <a href={site.aartech} target="_blank" rel="noopener" className="inline-flex transition-opacity hover:opacity-85">
              <img src="/brand/aartech-logo-reversed.webp" alt="Aartech Solonics Ltd." width="105" height="61" loading="lazy" decoding="async" className="block h-[52px] w-auto" />
            </a>
          </div>

          {/* Two plain link columns, no headings */}
          {footerColumns.map((col, i) => (
            <ul key={i} aria-label={`Footer links ${i + 1}`}>
              {col.map((l) => (
                <li key={l.label} className="mb-2.5">
                  <Link to={l.to} className={link}>{l.label}</Link>
                </li>
              ))}
            </ul>
          ))}

          {/* Where to find us: map, address, contact details and social links */}
          <div className="grid grid-cols-[260px_1fr] gap-5 max-lg:col-span-3 max-sm:col-span-2 max-sm:grid-cols-1">
            <OfficeMap />
            <div className="text-sm leading-[1.55]">
              <p className="mt-0 mb-3.5">
                <span className={label}>Office address</span>
                <a href={site.mapsHref} target="_blank" rel="noopener" className={link}>{site.addressLine}</a>
              </p>
              {/* The parent company's registered office in Bhopal (5 Nov 2026) */}
              <p className="mt-0 mb-3.5">
                <span className={label}>Registered office</span>
                <a href={REGISTERED_MAPS} target="_blank" rel="noopener" className={link}>{aartech.office}</a>
              </p>
              <p className="m-0">
                <span className={label}>Contact</span>
                {/* Block links with a little height, so each is an easy tap target on phones */}
                <a href={site.phoneHref} className={`${link} block py-1`}>{site.phonePlain}</a>
                <a href={`mailto:${site.email}`} className={`${link} block py-1`}>{site.email}</a>
              </p>
              {socials.length > 0 && (
                <ul className="m-0 mt-3.5 flex gap-2.5">
                  {socials.map((s) => (
                    <li key={s.id}>
                      <a href={s.href} target="_blank" rel="noopener" aria-label={`FUPL on ${s.name}`} className="grid size-[34px] place-items-center border border-white/30 text-white transition-colors hover:border-brand-cyan hover:bg-brand-cyan">
                        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">{socialIcons[s.id]}</svg>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
        {/* The © row, part of the same footer: no dividing line, just a little space above it (tightened 5 Nov 2026) */}
        <div className="mt-1 flex flex-wrap justify-between gap-4 text-sm max-sm:mt-5">
          {/* The legal links sit on the left and the © line on the right (5 Nov 2026), clear of the chat button */}
          <nav aria-label="Legal" className="flex gap-6">
            <Link to="/privacy-policy" className={link}>Privacy Policy</Link>
            {/* The cookie rules are a section of the Privacy Policy */}
            <Link to="/privacy-policy#s4" className={link}>Cookie Policy</Link>
          </nav>
          <span>FUPL. 100% Subsidiary of Aartech Solonics Ltd.</span>
          <span>© {new Date().getFullYear()} FUPL. All Rights Reserved.</span>
        </div>
      </WideWrap>
    </footer>
  );
}
