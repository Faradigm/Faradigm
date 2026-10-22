import useSeo from '../lib/seo.js';
import Hero from '../components/Hero.jsx';
import Trust from '../components/Trust.jsx';
import Testimonials from '../components/Testimonials.jsx';
import Contact from '../components/Contact.jsx';
import Areas from '../components/home/Areas.jsx';
import Why from '../components/home/Why.jsx';
import Equation from '../components/Equation.jsx';
import Process from '../components/Process.jsx';

export default function Home() {
  useSeo({ fullTitle: 'Faradigm® | Direct Current Specialist: Energy Storage & Power Converters' });
  return (
    <>
      <Hero />
      <Trust />
      {/* Why FaraDigm, then what we do */}
      <Why />
      <Areas />
      {/* How we work with a customer, straight after what we make */}
      <Process />
      <Testimonials />
      {/* Where the name comes from, just before the enquiry form */}
      <Equation />
      {/* Enquiry form on the landing page itself */}
      <Contact />
    </>
  );
}
