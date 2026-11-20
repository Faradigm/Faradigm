import useSeo from '../lib/seo.js';
import { WidePage } from '../components/ui/Layout.jsx';
import NextHero from '../components/next/NextHero.jsx';
import Why from '../components/home/Why.jsx';
import WhyDc from '../components/home/WhyDc.jsx';
import Contact from '../components/Contact.jsx';
import StickyEnquiry from '../components/StickyEnquiry.jsx';

// The home page, as the Home wireframe (docs/page-wireframes/home.html): the hero (C&I and EV), the Why FaraDigm® band
// with its three reasons, the enquiry form, then the footer; on phones a sticky enquiry bar. Trusted by, Where it goes
// to work, What we do, Process, Testimonials and Our name are off the home page (kept in the codebase).
export default function Home() {
  useSeo({ fullTitle: 'Faradigm® | DC Specialist: Energy Storage & Power Converters' });
  return (
    // Laid out across the full screen, lined up with the header and the footer
    <WidePage>
      <NextHero />
      {/* Why DC? (20 Nov 2026): AC won the grid, why FaraDigm chose DC */}
      <WhyDc />
      {/* Why FaraDigm®: the line and the three reasons (without the "Where it goes to work" rows) */}
      <Why rows={false} />
      {/* The enquiry form on the landing page itself */}
      <Contact />
      <StickyEnquiry />
    </WidePage>
  );
}
