import useSeo from '../lib/seo.js';
import Hero from '../components/Hero.jsx';
import Stats from '../components/Stats.jsx';
import Trust from '../components/Trust.jsx';
import Testimonials from '../components/Testimonials.jsx';
import Partner from '../components/Partner.jsx';
import Contact from '../components/Contact.jsx';
import ProductShowcase from '../components/home/ProductShowcase.jsx';
import FeaturedProducts from '../components/home/FeaturedProducts.jsx';
import ExploreGrid from '../components/home/ExploreGrid.jsx';
import WhyUltracapacitors from '../components/home/WhyUltracapacitors.jsx';
import FAQ from '../components/home/FAQ.jsx';
import About from '../components/About.jsx';
import Equation from '../components/Equation.jsx';
import Work from '../components/Work.jsx';
import Process from '../components/Process.jsx';

export default function Home() {
  useSeo({ fullTitle: 'Faradigm® Ultracapacitors | Energy Storage, Made in India' });
  return (
    <>
      <Hero />
      <Stats />
      <Trust />
      <FeaturedProducts />
      <ProductShowcase />
      <WhyUltracapacitors />
      <About />
      <Equation />
      <ExploreGrid />
      <Work index="04" />
      <Process index="05" />
      <FAQ />
      <Testimonials index="07" />
      <Partner />
      {/* Enquiry form on the landing page itself */}
      <Contact index="08" />
    </>
  );
}
