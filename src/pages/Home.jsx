import useSeo from '../lib/seo.js';
import Hero from '../components/Hero.jsx';
import Trust from '../components/Trust.jsx';
import Testimonials from '../components/Testimonials.jsx';
import Contact from '../components/Contact.jsx';
import Areas from '../components/home/Areas.jsx';
import DCChain from '../components/home/DCChain.jsx';
import Why from '../components/home/Why.jsx';
import Equation from '../components/Equation.jsx';
import Process from '../components/Process.jsx';

export default function Home() {
  useSeo({ fullTitle: 'Faradigm® | Direct Current Specialist: Energy Storage & Power Converters' });
  return (
    <>
      <Hero />
      <Trust />
      {/* How the range fits together (the DC chain), then why FaraDigm, then what we do */}
      <DCChain />
      <Why />
      <Areas />
      {/* How we work with a customer, straight after what we make */}
      <Process index="01" />
      <Testimonials index="02" />
      {/* Where the name comes from, just before the enquiry form */}
      <Equation />
      {/* Enquiry form on the landing page itself */}
      <Contact index="03" />
    </>
  );
}
