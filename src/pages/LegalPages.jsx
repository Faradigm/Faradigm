import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import { Section, Wrap } from '../components/ui/Layout.jsx';
import { filmScenes, site } from '../data/content.js';

// Keep in step with what the site actually does: the contact form (server/src/routes/contact.js), the website
// analytics (lib/track.js, server/src/routes/track.js, 30-day expiry in models/Analytics.js), the admin cookie,
// the catalogue cache in localStorage (lib/catalog.js) and the hosting providers.
const UPDATED = '3 November 2026';
const COMPANY = 'Faradigm® Ultracapacitors Pvt. Ltd.';

const Mail = () => <a href={`mailto:${site.email}`} className="text-link underline underline-offset-[3px]">{site.email}</a>;

/** A legal document: a dated summary box, then numbered sections in one readable column. */
function LegalDoc({ summary, sections }) {
  return (
    <Section>
      <Wrap>
        <div className="max-w-[820px]">
        <p className="mb-8 font-mono text-xs tracking-[.16em] text-muted uppercase">Last updated {UPDATED}</p>
        <div className="mb-12 border border-l-4 border-l-brand-cyan bg-surface-alt p-7">
          <h2 className="mb-3 text-[1.3rem]">In short</h2>
          <ul className="m-0 grid list-disc gap-2 pl-5 text-muted">{summary.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        {sections.map(([title, body], i) => (
          <section key={title} className="mb-10 last:mb-0" aria-labelledby={`s${i + 1}`}>
            <h2 id={`s${i + 1}`} className="mb-3 text-[clamp(1.25rem,2.2vw,1.5rem)]">
              <span className="mr-3 font-mono text-base font-medium text-brand-cyan not-italic">{String(i + 1).padStart(2, '0')}</span>
              {title}
            </h2>
            <div className="grid gap-3 leading-[1.7] text-muted [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink [&_ul]:grid [&_ul]:gap-2">{body}</div>
          </section>
        ))}
        </div>
      </Wrap>
    </Section>
  );
}

/** /privacy-policy */
export function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy" bold="policy." seoTitle="Privacy Policy: How We Use Your Data">
        What this website collects when you use it, why, who handles it, and how to have it corrected or deleted.
      </PageHero>
      <LegalDoc
        summary={[
          'We collect what you type into the contact form (name, email, message), plus your IP address and browser type.',
          'Our own website analytics record the pages you visit, how long you spend on them, the products you look at, and your approximate location (from your IP address). Nothing goes to advertisers or analytics companies.',
          'No advertising and no tracking cookies. Visitors get no cookies at all.',
          'Your enquiry is stored encrypted and used only to reply to you. We never sell it.',
          `Write to ${site.email} to see, correct or delete what we hold about you.`,
        ]}
        sections={[
          ['Who we are', <>
            <p>This website is run by {COMPANY}, Plot No. P-15, Mohasa-Babai Industrial Area, Village Mohasa, Tehsil Makhan Nagar, District Narmadapuram, Madhya Pradesh, India (“FaraDigm”, “we”, “us”). We decide how the personal data described here is used.</p>
            <p>Questions about this policy or your data: <Mail />, or {site.phoneDisplay}.</p>
          </>],
          ['What we collect', <>
            <p><strong>When you send the contact form:</strong> your name, email address and message. With each enquiry the server also records your IP address and your browser’s user-agent string, so we can block spam and repeated abuse of the form.</p>
            <p><strong>When you choose WhatsApp:</strong> after sending the form, or from the WhatsApp links, your message is passed to WhatsApp, which is run by Meta. What happens there is covered by WhatsApp’s own privacy policy.</p>
            <p><strong>When you email or call us:</strong> we receive whatever you choose to send, through our normal email and phone providers.</p>
            <p><strong>When you browse the website:</strong> our own analytics, run on our own server, record the pages you open and how long each one is on your screen, the products you view, and actions such as asking for a quote, adding a product to your shortlist, opening a catalogue or video, or tapping a WhatsApp, phone or email link. With these we record your IP address, your approximate location worked out from it (city, region and country), your browser, operating system and type of device, and the website that sent you here. They are linked to a random identifier stored in your browser (see “Cookies and browser storage”), not to your name.</p>
            <p>If you then send the contact form, your enquiry is linked to that browsing record, so we can see which products you looked at before writing to us. We never try to find out who an anonymous visitor is, and we do not use advertising networks, social-media pixels or third-party analytics tools.</p>
            <p>If your browser sends a “Do Not Track” or Global Privacy Control signal, none of this browsing information is recorded.</p>
          </>],
          ['Why we use it', <>
            <ul>
              <li>To reply to your enquiry and send quotations, datasheets or other information you asked for.</li>
              <li>To keep a record of the enquiry and any business that follows from it.</li>
              <li>To protect the website and the contact form from spam, fraud and abuse.</li>
              <li>To understand how the website is used (which pages and products interest visitors, and where they are) so we can improve it and answer enquiries better.</li>
            </ul>
            <p>We process this data because you gave it to us to get a reply (your consent under India’s Digital Personal Data Protection Act, 2023), and to keep the service secure. We do not send marketing email unless you ask for it, and we never sell or rent personal data.</p>
          </>],
          ['Cookies and browser storage', <>
            <p>Visitors to the public website get <strong>no cookies</strong>.</p>
            <p>For our analytics, the site stores a random visitor identifier in your browser’s local storage, plus a visit identifier that lasts while the tab is open. They contain nothing about you and are sent only to our own server. You can clear them at any time from your browser settings, or turn on “Do Not Track” / Global Privacy Control to stop the recording.</p>
            <p>The site keeps a copy of the product list in your browser’s local storage, so product pages open faster on your next visit. It contains only public product information, never anything about you, and you can clear it at any time from your browser settings.</p>
            <p>Our staff admin area sets one strictly necessary sign-in cookie for staff accounts only. It is not used for tracking.</p>
          </>],
          ['Who handles the data for us', <>
            <p>We use these service providers to run the website. They process data only on our instructions and only to provide their service:</p>
            <ul>
              <li><strong>Vercel</strong>: hosts the website pages.</li>
              <li><strong>Railway</strong>: runs the server that receives the contact form.</li>
              <li><strong>MongoDB Atlas</strong>: the database where enquiries (encrypted) and the website analytics are stored.</li>
              <li><strong>Cloudinary</strong>: stores and delivers product photos and videos. It holds no visitor data.</li>
            </ul>
            <p>Some of these providers run servers outside India, so your data may be processed abroad, under their security and data-protection terms. Links to Google Drive (the product catalogue PDF), Google Maps and WhatsApp take you to those services, and their own privacy policies apply there.</p>
            <p>We may disclose personal data if the law requires it, for example to a court or a government authority with a lawful request.</p>
          </>],
          ['How long we keep it', <>
            <p>Website analytics records are deleted automatically after 30 days.</p>
            <p>The Defence access form asks for your name, location, email, mobile number and the purpose of your request and, only if you allow it, your device’s location. We use these only to decide on your request and keep them until we no longer need them; you can ask us to delete them sooner (see below).</p>
            <p>We keep an enquiry for as long as we need it to answer you and to keep records of any business that follows, or as long as the law requires. When we no longer need it, we delete it. You can ask us to delete it sooner (see below).</p>
          </>],
          ['How we protect it', <>
            <p>The whole site is served over HTTPS. Your name, email address and message are encrypted before they are stored in the database. Only authorised FaraDigm staff can read enquiries. The contact form is rate-limited to stop automated abuse.</p>
            <p>No system is perfectly secure. If a breach ever affects your personal data, we will tell you and the authorities as the law requires.</p>
          </>],
          ['Your rights', <>
            <p>You can ask us to:</p>
            <ul>
              <li>tell you what personal data we hold about you and how we use it;</li>
              <li>correct or complete it;</li>
              <li>delete it, or withdraw the consent you gave (this does not affect anything we did before you withdrew it);</li>
              <li>deal with a complaint about how we handled your data.</li>
            </ul>
            <p>Email <Mail /> with the subject “Privacy request”. We may need to confirm your identity before acting, and we will reply within 30 days. If you are not satisfied with our answer, you can complain to the Data Protection Board of India.</p>
          </>],
          ['Children', <>
            <p>This website is for businesses and professionals. It is not meant for children, and we do not knowingly collect data from anyone under 18. If you believe a child has sent us personal data, contact us and we will delete it.</p>
          </>],
          ['Changes to this policy', <>
            <p>If the way the website handles data changes, we will update this page and the date at the top. We will not use data we already hold in a new way without telling you first.</p>
            <p>See also our <Link to="/terms-of-service" className="text-link underline underline-offset-[3px]">Terms of Service</Link>.</p>
          </>],
        ]}
      />
    </>
  );
}

/** /terms-of-service */
export function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms of" bold="service." seoTitle="Terms of Service: Using This Website" description="Terms for using the FaraDigm® website: product information, quotations and orders, intellectual property, liability, governing law and how to contact us.">
        The terms that apply when you use this website and the information on it.
      </PageHero>
      <LegalDoc
        summary={[
          'Product information on this site is for general guidance. The datasheet or quotation we send you is what counts.',
          'Orders and supply are covered by a separate written agreement, not by these terms.',
          'The FaraDigm® name, logo, text and images belong to us or our parent company. Please do not copy them without permission.',
          'These terms follow Indian law.',
        ]}
        sections={[
          ['About these terms', <>
            <p>This website is run by {COMPANY}, Plot No. P-15, Mohasa-Babai Industrial Area, Village Mohasa, Tehsil Makhan Nagar, District Narmadapuram, Madhya Pradesh, India (“FaraDigm”, “we”, “us”). By using the site you agree to these terms. If you do not agree, please do not use the site.</p>
          </>],
          ['Product information', <>
            <p>Specifications, figures, curves, photos and descriptions on this site are given in good faith for general information. Products are developed continuously, so details can change without notice, and photos may show variants or optional parts.</p>
            <p>Before you design in, buy or rely on a product, confirm the details with us. The current datasheet, our written quotation or the signed agreement takes priority over anything shown on this website.</p>
          </>],
          ['Quotations and orders', <>
            <p>Sending the contact form or asking for a quotation does not create a contract. Prices, supply, delivery, warranty and support are agreed separately, in writing, for each order.</p>
          </>],
          ['Using the website', <>
            <p>You may browse the site, and download or print pages and the product catalogue for your own business use. You agree not to:</p>
            <ul>
              <li>use the site for anything unlawful, or send false, abusive or harmful content through the contact form;</li>
              <li>try to break into, overload, disrupt or test the security of the site, its server or the staff admin area without our written permission;</li>
              <li>copy the site’s content in bulk with automated tools, or present our content as your own.</li>
            </ul>
          </>],
          ['Intellectual property', <>
            <p>The FaraDigm® name and logo are registered trademarks of Aartech Solonics Limited, our parent company. The text, photos, graphics, product data and design of this site belong to us or our licensors and are protected by copyright and other laws.</p>
            <p>Nothing on the site gives you a licence to use them beyond what is allowed above. For any other use, ask us first at <Mail />.</p>
          </>],
          // The home page's background photos credit their photographers here instead of on the pictures, as
          // their Creative Commons licences require (taken from filmScenes, so a new credited photo is listed too)
          ['Photo credits', <>
            <p>Some background photos on the home page are used under Creative Commons licences. With thanks to:</p>
            <ul>
              {filmScenes.filter((s) => s.credit).map((s) => (
                <li key={s.id}>
                  {s.label}: <a href={s.credit.href} target="_blank" rel="noopener" className="text-link underline underline-offset-[3px]">{s.credit.by}</a>, {s.credit.licence}
                </li>
              ))}
            </ul>
          </>],
          ['Links to other websites', <>
            <p>The site links to services we do not run, such as Google Drive, Google Maps, WhatsApp and the Aartech Solonics website. We are not responsible for their content or their privacy practices.</p>
          </>],
          ['No warranty', <>
            <p>We work to keep the site accurate and available, but it is provided “as is”. We do not promise that it will always be available, free of errors or free of harmful code, or that its content is complete and up to date.</p>
          </>],
          ['Limitation of liability', <>
            <p>As far as the law allows, FaraDigm is not liable for any indirect or consequential loss, or for loss of profit, data or business, that comes from using this website or relying on its content. Nothing in these terms limits liability that cannot be limited under Indian law.</p>
          </>],
          ['Privacy', <>
            <p>How we handle personal data is explained in our <Link to="/privacy-policy" className="text-link underline underline-offset-[3px]">Privacy Policy</Link>.</p>
          </>],
          ['Governing law', <>
            <p>These terms are governed by the laws of India. The courts at Bhopal, Madhya Pradesh, have exclusive jurisdiction over any dispute arising from them or from your use of the site.</p>
          </>],
          ['Changes and contact', <>
            <p>We may update these terms. If we do, we will change this page and the date at the top. Using the site after a change means you accept the updated terms.</p>
            <p>Questions: <Mail />, or {site.phoneDisplay}.</p>
          </>],
        ]}
      />
    </>
  );
}
