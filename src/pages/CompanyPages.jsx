import { useEffect } from 'react';
import PageHero from '../components/PageHero.jsx';
// import About from '../components/About.jsx'; // the About page before the redesign
import { Team } from '../components/AartechParent.jsx';
import { AboutHero, TrustedGrid } from '../components/AboutSections.jsx'; // LeadershipMotion: off, see below
// Values and Journey (components/AboutSections.jsx) and the FAQ are kept in the codebase but left off About (About wireframe)
import Equation from '../components/Equation.jsx';
import Trust from '../components/Trust.jsx';
import Testimonials from '../components/Testimonials.jsx';
import Process from '../components/Process.jsx';
import Contact from '../components/Contact.jsx';
import ContactHero from '../components/ContactHero.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import Button from '../components/ui/Button.jsx';
import Rail from '../components/ui/Rail.jsx';
import { Section, WidePage, Wrap, titleClass } from '../components/ui/Layout.jsx';
import { site } from '../data/content.js';

// Laid out as the About wireframe (docs/page-wireframes/about.html), updated 4 Nov 2026: hero (who we are, our promise),
// our name (Farad + Paradigm), Our Specialists, then Trusted Brands We Carry. The ticker and the closing band are off it.
// The menus link into it at #trademark, #name, #leadership (Our Specialists) and #trusted.

/** A navy band that ends a page on one button (About and Contact wireframes). */
export function ClosingBand({ eyebrow, title, text, to = '/contact', button = 'Contact us' }) {
  return (
    <Section data-theme="dark" className="bg-surface-panel text-white">
      <Wrap className="flex flex-wrap items-center justify-between gap-8">
        <div>
          <span className="font-mono text-[11.5px] tracking-[.16em] text-[#5CC4F4] uppercase">{eyebrow}</span>
          <h2 className={`${titleClass} mt-2 max-w-[800px] text-white`}>{title}</h2>
          <Rail short />
          {text && <p className="mt-5 mb-0 max-w-[600px] text-[clamp(1rem,1.3vw,1.1rem)] leading-[1.6] text-white/75">{text}</p>}
        </div>
        <Button to={to} variant="accent" arrow lean>{button}</Button>
      </Wrap>
    </Section>
  );
}
export function AboutPage() {
  // Marks the page so index.css can justify its paragraphs (.page-about) without touching the shared sections
  // (Testimonials, FAQ, Our Name) where they appear on the home page
  useEffect(() => {
    document.documentElement.classList.add('page-about');
    return () => document.documentElement.classList.remove('page-about');
  }, []);
  return (
    // Laid out across the full screen, lined up with the header and the footer
    <WidePage>
      <AboutHero />
      {/* The red ticker is off the About page (4 Nov 2026); Ticker stays in components/AboutSections.jsx */}
      {/* 8 Dec 2026 (on request): Our DC Specialists second, Our name third (before, Our name came second) */}
      {/* Our DC Specialists (was Our Specialists, 16 Nov 2026; before that Our Leadership); #leadership stays the anchor */}
      {/* 4 Dec 2026: a clear light-cyan band (it was #F4F4F9, which read as the page's white). 7 Dec 2026: the page
          alternates navy hero, brand-navy Our Name, light-cyan Specialists, white Trusted Brands, navy footer */}
      {/* 7 Dec 2026 ("highlight the bg more"): a stronger light cyan, #C2E6F7: brand cyan at 24 % on white, the same recipe
          as the theme's cyan-100 (#E2F4FC, about 11 %). Only the background changed. */}
      {/* 7 Dec 2026 ("too much white space"): its space above the heading and below the cards cut from up to 80 px to 44 px */}
      {/* 8 Dec 2026 (on request): white (bg-surface), now that it sits between the navy hero and the navy Our name */}
      {/* 11 Dec 2026, on request: "DC" in the brand red */}
      <Team index={null} eyebrow="The people behind it" title="Our" bold="DC Specialists" accent="DC" center bg="bg-surface py-[clamp(28px,2.9vw,44px)]" />
      {/* The specialists' cards' tilt under the pointer (LeadershipMotion) is off since 27 Nov 2026: no hover effects
          on the cards. To bring it back: <LeadershipMotion /> */}
      {/* Our name: Farad + Paradigm (the Our Name page is hidden, so it lives here) */}
      <Equation />
      <TrustedGrid />
      {/* The "Work with us" closing band is off the About page (4 Nov 2026) */}
      {/* Before the redesign; kept for reference:
      <PageHero eyebrow="About Us" title="A decade of energy storage," bold="one clear focus." />
      <About headless />
      <AartechParent />  (the parent's overview, history, film, partners and registered office)
      <Trust />
      */}
    </WidePage>
  );
}

export function NamePage() {
  return (
    <>
      <PageHero eyebrow="Our Name" title="How Faradigm®" bold="was coined.">
        Capacitance is measured in Farads. Nanotechnology took ultracapacitors to hundreds and thousands of Farads.
      </PageHero>
      <Equation />
    </>
  );
}

export function TrustPage() {
  return (
    <>
      <PageHero eyebrow="Testimonials" title="Trusted where it" bold="matters most." />
      <Trust />
      <Testimonials headless />
    </>
  );
}

export function SupportPage() {
  return (
    <>
      <PageHero eyebrow="How might we address your pain point?" title="We love solving" bold="difficult problems.">
        Share your energy storage pain points with us. Our team dives deep into your application and builds the right solution from technology options across the board.
      </PageHero>
      <Process headless />
      <Section className="bg-surface-alt">
        <Wrap>
          <Reveal id="oem-support" className="max-w-[760px]">
            <h2 className="mb-4 text-[clamp(1.6rem,3vw,2.2rem)]">OEM application support</h2>
            <p className="text-muted">Our application development team will be happy to support your OEM application requirements.</p>
            <div className="mt-6 flex flex-wrap gap-4">
              {/* <Button to="/solutions/oem" arrow>OEM applications</Button> */}
              <Button to="/contact" arrow>Tell us your requirement</Button>
              <Button to="/products/oem-ultracapacitors" variant="secondary">Other Ultracapacitor OEMs</Button>
            </div>
          </Reveal>
        </Wrap>
      </Section>
    </>
  );
}

// Only facts already published on the site: no dates beyond the 2017 incorporation.
const milestones = [
  { id: 'incorporated', label: '2017', title: 'Incorporated', text: 'Faradigm® Ultracapacitors Pvt. Ltd. was incorporated after almost a decade of work in energy storage, to develop state-of-the-art energy storage technologies and their applications.' },
  { id: 'mil-grade', label: 'JS55555', title: 'MIL grade qualified', text: 'Faradigm® ultracapacitors meet MIL grade JS55555 type tests and are qualified by the Indian Army as a jump-start device for Class A vehicles, field tested from the Himalayas (−30 °C) to Rajasthan (+50 °C).' },
  { id: 'uplift', label: 'UPLIFT', title: 'Project UPLIFT', text: 'Ultracapacitor Powered Lift, built with IIT Bombay and M/s Johnson Lifts, Chennai: more than 25% energy savings in high-rise elevators, funded under the Clean Energy Research Initiative, Department of Science & Technology, Govt. of India.' },
];

export function NewsPage() {
  return (
    <>
      <PageHero eyebrow="News" title="Milestones" bold="& updates.">
        Where Faradigm® has been, and where announcements will appear.
      </PageHero>
      <Section>
        <Wrap>
          <h2 className="sr-only">Milestones</h2>
          <ol className="grid gap-6">
            {milestones.map((m, i) => (
              <Reveal as="li" key={m.id} id={m.id} delay={i} className="grid grid-cols-[160px_1fr] gap-8 border bg-surface-raised p-8 max-sm:grid-cols-1 max-sm:gap-3">
                <span className="font-mono text-[1.6rem] leading-none font-medium text-brand-cyan">{m.label}</span>
                <div>
                  <h3 className="mb-2 text-[1.35rem]">{m.title}</h3>
                  <p className="m-0 text-muted">{m.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          <Reveal id="updates" className="mt-12 border border-l-4 border-l-brand-cyan bg-surface-alt p-8">
            <h2 className="mb-2 text-[1.4rem]">Company announcements</h2>
            <p className="m-0 text-muted">
              There are no announcements to show yet. For press or partnership enquiries, write to <a className="text-link underline underline-offset-[3px]" href={`mailto:${site.email}`}>{site.email}</a>.
            </p>
          </Reveal>
        </Wrap>
      </Section>
    </>
  );
}

// The Contact page, animated in the About page's style (components/ContactHero.jsx, and the `animated` card)
export function ContactPage() {
  return (
    // Laid out across the full screen, lined up with the header and the footer
    <WidePage>
      <ContactHero />
      <Contact headless animated />
    </WidePage>
  );
}

export function NotFound() {
  return (
    <>
      <PageHero eyebrow="Error 404" title="Page not found." noindex />
      <Section>
        <Wrap>
          <p className="mb-6 text-muted">That page doesn't exist, or it has moved.</p>
          <Button to="/" arrow>Back to home</Button>
        </Wrap>
      </Section>
    </>
  );
}
