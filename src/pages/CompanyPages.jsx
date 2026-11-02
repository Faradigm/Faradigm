import { useEffect } from 'react';
import PageHero from '../components/PageHero.jsx';
// import About from '../components/About.jsx'; // the About page before the redesign
import { Team } from '../components/AartechParent.jsx';
import { AboutHero, Ticker, LeadershipMotion, TrustedGrid } from '../components/AboutSections.jsx';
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
import { Section, Wrap, titleClass } from '../components/ui/Layout.jsx';
import { site } from '../data/content.js';

// Laid out as the About wireframe (docs/page-wireframes/about.html): hero (who we are, team photo), the ticker on its red
// belt, our name (Farad + Paradigm), Our Specialists, Partnered with, then a closing band to Contact.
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
    <>
      <AboutHero />
      <Ticker />
      {/* Our name: Farad + Paradigm (the Our Name page is hidden, so it lives here) */}
      <Equation />
      {/* Our Specialists (was Our Leadership); #leadership stays the anchor */}
      <Team index={null} eyebrow="The people behind it" title="Our" bold="Specialists" />
      <LeadershipMotion />
      <TrustedGrid />
      <ClosingBand
        eyebrow="Work with us"
        title="Tell us about your application."
        text="Share your energy storage pain point. Our team dives deep into your application and builds the right solution."
      />
      {/* Before the redesign; kept for reference:
      <PageHero eyebrow="About Us" title="A decade of energy storage," bold="one clear focus." />
      <About headless />
      <AartechParent />  (the parent's overview, history, film, partners and registered office)
      <Trust />
      */}
    </>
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

// After you send: three steps, so people know what to expect (Contact wireframe; wording to be confirmed by the team)
const NEXT_STEPS = [
  { title: 'We read your requirement', text: 'The application, the load and the conditions it runs in.' },
  { title: 'An engineer gets in touch', text: 'By phone or email, to fill in what the form could not ask.' },
  { title: 'You receive a proposal', text: 'A configuration from storage devices, applications and converters, sized to the need.' },
];

function WhatNext() {
  return (
    <Section aria-labelledby="next-title" className="bg-surface">
      <Wrap>
        <span className="font-mono text-[11.5px] tracking-[.16em] text-link uppercase">After you send</span>
        <h2 id="next-title" className={`${titleClass} mt-2`}>What happens next</h2>
        <Rail short />
        <ol className="m-0 mt-10 grid list-none grid-cols-3 gap-6 p-0 max-md:grid-cols-1">
          {NEXT_STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i} className="relative border bg-surface-raised p-7 before:absolute before:top-0 before:left-0 before:h-1 before:w-12 before:bg-brand-cyan">
              <b className="font-mono text-sm font-medium tracking-[.12em] text-link">0{i + 1}</b>
              <h3 className="mt-3 mb-2 text-[1.3rem] leading-tight italic">{s.title}</h3>
              <p className="m-0 text-[15px] leading-[1.6] text-muted">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </Wrap>
    </Section>
  );
}

// The Contact page, animated in the About page's style (components/ContactHero.jsx, and the `animated` card)
export function ContactPage() {
  return (
    <>
      <ContactHero />
      <Contact headless animated />
      <WhatNext />
    </>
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
