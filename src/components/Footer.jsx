import { useState } from 'react';
import { Link } from 'react-router-dom';
import { footerColumns, site, social } from '../data/content.js';
import Logo from './ui/Logo.jsx';
import { Wrap } from './ui/Layout.jsx';

const label = 'mb-1 block font-mono text-[10.5px] font-medium tracking-[.14em] text-muted uppercase';
const link = 'hover:text-ink';

// A Google map of the office, shown only once the visitor asks for it: until then nothing loads from Google
// and no cookies are set (the Privacy Policy promises visitors none).
const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(site.addressLine)}&output=embed`;

function OfficeMap() {
  const [show, setShow] = useState(false);
  return (
    <div className="relative h-[150px] overflow-hidden border border-white/15 bg-[linear-gradient(rgba(92,196,244,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.08)_1px,transparent_1px)] bg-[length:16px_16px]">
      {show ? (
        <iframe src={mapSrc} title="FUPL office on Google Maps" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block size-full border-0" />
      ) : (
        <button type="button" onClick={() => setShow(true)} className="group grid size-full place-content-center justify-items-center gap-2 text-white/75 transition-colors hover:text-white">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-7 text-brand-cyan">
            <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
          </svg>
          <span className="font-mono text-[11px] tracking-[.12em] uppercase">Show map</span>
        </button>
      )}
    </div>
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
    <footer data-theme="dark" className="bg-surface pt-[72px] text-[15px] text-muted">
      <Wrap>
        <div className="grid grid-cols-[1.3fr_.8fr_.8fr_2.2fr] gap-10 pb-14 max-lg:grid-cols-3 max-sm:grid-cols-2 max-sm:gap-8 *:min-w-0">
          {/* The logo, then "100 % subsidiary of" the Aartech logo, which opens the Aartech website */}
          <div className="max-lg:col-span-3 max-sm:col-span-2">
            <Logo plate className="inline-flex" />
            <p className="mt-6 mb-2.5 font-mono text-[11px] font-medium tracking-[.14em] uppercase">100 % subsidiary of</p>
            <a href={site.aartech} target="_blank" rel="noopener" className="inline-flex bg-white px-3 py-2 transition-opacity hover:opacity-90">
              <img src="/brand/aartech-logo.webp" alt="Aartech Solonics Ltd." width="292" height="120" loading="lazy" decoding="async" className="block h-[34px] w-auto" />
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
          <div className="grid grid-cols-[200px_1fr] gap-5 max-lg:col-span-3 max-sm:col-span-2 max-sm:grid-cols-1">
            <OfficeMap />
            <div className="text-sm leading-[1.55]">
              <p className="mt-0 mb-3.5">
                <span className={label}>Office address</span>
                <a href={site.mapsHref} target="_blank" rel="noopener" className={link}>{site.addressLine}</a>
              </p>
              <p className="mt-0 mb-3.5">
                <span className={label}>Contact</span>
                <a href={site.phoneHref} className={link}>{site.phonePlain}</a><br />
                <a href={`mailto:${site.email}`} className={link}>{site.email}</a>
              </p>
              {socials.length > 0 && (
                <ul className="flex gap-2.5">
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
        <div className="flex flex-wrap justify-between gap-4 border-t py-6 text-sm">
          <span>© {new Date().getFullYear()} FUPL. All Rights Reserved.</span>
          <span>FUPL. 100% Subsidiary of Aartech Solonics Ltd.</span>
          <nav aria-label="Legal" className="flex gap-6">
            <Link to="/privacy-policy" className={link}>Privacy Policy</Link>
            {/* The cookie rules are a section of the Privacy Policy */}
            <Link to="/privacy-policy#s4" className={link}>Cookie Policy</Link>
          </nav>
        </div>
      </Wrap>
    </footer>
  );
}
