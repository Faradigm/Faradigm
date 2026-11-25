import Button from '../components/ui/Button.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Rail from '../components/ui/Rail.jsx';
import { WidePage, Wrap, titleClass } from '../components/ui/Layout.jsx';
import useSeo from '../lib/seo.js';
import { cn } from '../lib/env.js';

// Industries · Defence (25 Nov 2026): the "Defence" tab on the Industries page opens this page of its own. It only says
// the content is coming; the team's content replaces the "coming soon" block below when it arrives.
export default function DefencePage() {
  useSeo({
    title: 'Defence: Power for Defence Applications',
    description: 'FaraDigm power solutions for defence applications: energy storage and power conversion built for mission-critical use.',
    crumb: 'Defence',
    image: '/og/industries.jpg',
    schema: { pageType: 'CollectionPage' },
  });
  return (
    <WidePage>
      <section data-theme="dark" className="relative isolate overflow-hidden bg-brand-navy-deep pt-[128px] pb-[clamp(40px,5vw,56px)] text-white max-sm:pt-[108px]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(45%_70%_at_90%_30%,rgba(0,152,222,.2),transparent_70%),linear-gradient(rgba(92,196,244,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,244,.05)_1px,transparent_1px)] bg-[length:auto,32px_32px,32px_32px]" />
        <Wrap>
          <BackLink className="mb-5 max-sm:mb-4" />
          <h1 className={cn(titleClass, 'text-white')}>DEFENCE</h1>
          <Rail short />
        </Wrap>
      </section>

      <section className="bg-surface py-[clamp(64px,10vw,140px)]">
        <Wrap>
          <div className="mx-auto max-w-[640px] text-center">
            <p className="m-0 font-mono text-[11.5px] tracking-[.14em] text-brand-cyan uppercase">Industries · Defence</p>
            <h2 className="mt-3 mb-0 font-display text-[clamp(2rem,3.9vw,3.1rem)] leading-[1.08] font-extrabold tracking-[-.02em] text-heading italic">Content coming soon.</h2>
            <p className="mt-5 mb-0 text-[clamp(1rem,1.3vw,1.0625rem)] leading-[1.7] text-muted">We are putting this page together. In the meantime, our team is happy to talk about your defence requirement.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button to="/contact" variant="primary" arrow className="max-sm:w-full">Talk to a specialist</Button>
              <Button to="/industries" variant="secondary" className="max-sm:w-full">Back to Industries</Button>
            </div>
          </div>
        </Wrap>
      </section>
    </WidePage>
  );
}
