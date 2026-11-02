import useSeo from '../lib/seo.js';
import NextHero from '../components/next/NextHero.jsx';
import NextTrust from '../components/next/NextTrust.jsx';
import Why from '../components/home/Why.jsx';
import NextWork from '../components/next/NextWork.jsx';
import NextAreas from '../components/next/NextAreas.jsx';
import Process from '../components/Process.jsx';
import Testimonials from '../components/Testimonials.jsx';
import Contact from '../components/Contact.jsx';
import Equation from '../components/Equation.jsx';

// The home page, redesigned as a motion piece (components/next). Same content as before; the earlier sections
// (Hero, Trust, home/Why, home/Areas) are kept in the codebase and still used elsewhere.
export default function Home() {
  useSeo({ fullTitle: 'Faradigm® | DC Specialist: Energy Storage & Power Converters' });
  return (
    <>
      <NextHero />
      <NextTrust />
      {/* Why FaraDigm, where it goes to work, then what we do */}
      {/* The original Why FaraDigm® band (its own rows are left out: NextWork follows) */}
      <Why rows={false} />
      <NextWork />
      <NextAreas />
      {/* How we work with a customer, straight after what we make (the original charging-line design) */}
      <Process />
      <Testimonials />
      {/* Where the name comes from, just before the enquiry form */}
      <Equation />
      {/* Enquiry form on the landing page itself */}
      <Contact />
    </>
  );
}
