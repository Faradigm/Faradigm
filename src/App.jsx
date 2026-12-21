import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { startTracking, trackPage } from './lib/track.js';
import { registerAgentTools } from './lib/webmcp.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import ScrollManager from './components/ScrollManager.jsx';
import SmoothScroll from './components/SmoothScroll.jsx';
import PhoneEven from './components/PhoneEven.jsx';
import Intro from './components/Intro.jsx';
import { ScrollMeter, ToTop } from './components/ScrollWidgets.jsx';
import ChatBot from './components/ChatBot.jsx';
// The CEO as a mini (chibi) character who walks in and peeks at the bottom edges; clicking him opens the chat, and
// he is its only opener (3 Dec 2026)
import CeoChibi from './components/CeoChibi.jsx';
// The earlier CEO character (click opens the chat). Switched off since 25 Nov 2026; the 3D look (Mascot3D: lightning
// entrance, bobblehead photo face, gags, 26 Nov 2026) is switched off too since 27 Nov 2026. To bring him back,
// uncomment one import here and its tag below (Mascot3D for the 3D one, Mascot for the old flat one).
// import Mascot3D from './components/Mascot3D.jsx';
// import Mascot from './components/Mascot.jsx';
import Home from './pages/Home.jsx';
import { ADMIN_BASE } from './lib/admin.js';
import { AdminFrameSkel, PageSkeleton } from './components/ui/Skeleton.jsx';

// The home page ships in the main bundle; every other page (and the whole admin) is its own chunk,
// downloaded only when someone opens it.
const named = (load, name) => lazy(() => load().then((m) => ({ default: m[name] })));
const catalog = () => import('./pages/ProductCatalog.jsx');
// The Products page from the content brief (the earlier layout is ProductsPage in ProductCatalog.jsx)
const ProductsPage = named(() => import('./pages/ProductsShowcase.jsx'), 'ProductsShowcasePage');
const ProductCategory = named(catalog, 'ProductCategory');
const ProductDetail = named(catalog, 'ProductDetail');
const ProductFaradigm = lazy(() => import('./pages/ProductFaradigm.jsx'));
const ProductEvTrolley = lazy(() => import('./pages/ProductEvTrolley.jsx'));
const ProductUltracap = lazy(() => import('./pages/ProductUltracap.jsx'));
const ProductOEM = lazy(() => import('./pages/ProductOEM.jsx'));
// Hidden for now: the site shows only Home, Products, Industries, About and Contact.
// The pages below are kept in the codebase; uncomment them (and their routes) to bring them back.
// const SolutionsPage = lazy(() => import('./pages/SolutionsPage.jsx'));
const work = () => import('./pages/WorkPages.jsx');
// Industries: C&I (BESS) and EV (Power Converters), from the high-fidelity wireframe
const IndustriesPage = lazy(() => import('./pages/IndustriesPage.jsx'));
// Defence: a page of its own (25 Nov 2026). Since 15 Dec 2026 every Defence address first shows a request form; the
// pages themselves (DefencePage.jsx) load only after the admin approves the request (DefenceGate.jsx)
const DefenceGate = lazy(() => import('./pages/DefenceGate.jsx'));
const CaseStudy = named(work, 'CaseStudy');
const company = () => import('./pages/CompanyPages.jsx');
const AboutPage = named(company, 'AboutPage');
// const NamePage = named(company, 'NamePage');
// const TrustPage = named(company, 'TrustPage');
// const SupportPage = named(company, 'SupportPage');
// const NewsPage = named(company, 'NewsPage');
const ContactPage = named(company, 'ContactPage');
const NotFound = named(company, 'NotFound');
const legal = () => import('./pages/LegalPages.jsx');
const PrivacyPage = named(legal, 'PrivacyPage');
const TermsPage = named(legal, 'TermsPage');
const shell = () => import('./pages/admin/AdminShell.jsx');
const AdminRoot = named(shell, 'AdminRoot');
const AdminGuard = named(shell, 'AdminGuard');
const AdminLogin = named(shell, 'AdminLogin');
const AdminAccount = named(shell, 'AdminAccount');
const adminProducts = () => import('./pages/admin/AdminProducts.jsx');
const AdminProducts = named(adminProducts, 'AdminProducts');
const AdminProductForm = named(adminProducts, 'AdminProductForm');
const AdminDashboard = named(adminProducts, 'AdminDashboard');
const AdminAnalytics = named(() => import('./pages/admin/AdminAnalytics.jsx'), 'AdminAnalytics');
const AdminTeam = named(() => import('./pages/admin/AdminTeam.jsx'), 'AdminTeam');
const AdminTestimonials = named(() => import('./pages/admin/AdminTestimonials.jsx'), 'AdminTestimonials');
const AdminDefence = named(() => import('./pages/admin/AdminDefence.jsx'), 'AdminDefence');

// While a page's code downloads: a skeleton shaped like that page (it also holds the space, so the footer
// doesn't jump up and back down). The admin gets its own frame skeleton.
const RouteLoading = () => (typeof window !== 'undefined' && window.location.pathname.startsWith(ADMIN_BASE) ? <AdminFrameSkel /> : <PageSkeleton />);

/** Analytics: one page view per public route (lib/track.js). The admin area is never tracked. */
function PageTracker() {
  const { pathname } = useLocation();
  useEffect(() => { startTracking(); }, []);
  useEffect(() => { trackPage(pathname); }, [pathname]);
  return null;
}

/** WebMCP: tools for an AI agent in the visitor's browser (lib/webmcp.js). Public pages only, never the admin. */
function AgentTools() {
  const navigate = useNavigate();
  useEffect(() => registerAgentTools(navigate), [navigate]);
  return null;
}

function Layout() {
  // The Defence page (28 Nov 2026) has its own header and green footer, so the site's are left off there
  const ownShell = useLocation().pathname.startsWith('/industries/defence');
  return (
    <>
      <PageTracker />
      <AgentTools />
      <ScrollManager />
      <SmoothScroll />
      {/* Even body text on phones too (19 Dec 2026) */}
      <PhoneEven />
      {/* First Tab stop: keyboard and screen-reader users jump past the menu. Focuses <main> without touching the URL. */}
      <a
        href="#main"
        onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[1100] focus:bg-surface focus:px-4 focus:py-3 focus:font-semibold focus:text-heading focus:outline-2 focus:outline-brand-cyan"
      >
        Skip to content
      </a>
      {!ownShell && <Header />}
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
      {!ownShell && <Footer />}
      <ScrollMeter />
      <ToTop />
      <ChatBot />
      <CeoChibi />
      {/* look="model": a real 3D figure (three.js); look="drawn": the drawn 3D-style one */}
      {/* <Mascot3D look="model" /> */}
      {/* <Mascot /> */}
      <Intro />
    </>
  );
}

export default function App() {
  return (
    <Suspense fallback={<RouteLoading />}>
    <Routes>
      {/* The hidden admin. Not linked anywhere; it has no site header, footer or menu. */}
      <Route path={ADMIN_BASE.slice(1)} element={<AdminRoot />}>
        <Route path="login" element={<AdminLogin />} />
        <Route element={<AdminGuard />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<AdminProductForm />} />
          <Route path="products/:id" element={<AdminProductForm />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="team" element={<AdminTeam />} />
          <Route path="testimonials" element={<AdminTestimonials />} />
          <Route path="defence-access" element={<AdminDefence />} />
          <Route path="account" element={<AdminAccount />} />
        </Route>
      </Route>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/category/:slug" element={<ProductCategory />} />
        <Route path="products/faradigm-ultracapacitors" element={<ProductFaradigm />} />
        {/* The EV Trolley (21 Nov 2026) has its own page, not from the admin (data/evTrolley.js) */}
        <Route path="products/electric-utility-trolley-v3" element={<ProductEvTrolley />} />
        {/* The six ultracapacitors (21 Nov 2026), not from the admin (data/ultracaps.js) */}
        <Route path="products/ultracapacitors/:slug" element={<ProductUltracap />} />
        <Route path="products/oem-ultracapacitors" element={<ProductOEM />} />
        <Route path="products/:slug" element={<ProductDetail />} />
        {/* Hidden pages (see the note at the top of this file)
        <Route path="solutions" element={<Navigate to="/solutions/proven" replace />} />
        <Route path="solutions/:tab" element={<SolutionsPage />} />
        */}
        {/* The Solutions page (/work) and the Portfolio are removed; old links land on Industries. The two case
            studies keep their pages under /work, linked from the Products menu */}
        <Route path="portfolio" element={<Navigate to="/industries" replace />} />
        <Route path="work" element={<Navigate to="/industries" replace />} />
        <Route path="work/:slug" element={<CaseStudy />} />
        <Route path="industries" element={<IndustriesPage />} />
        {/* Each range's own page (17 Nov 2026): /industries/c-and-i, /industries/ev, /industries/data-centers, /industries/mobility */}
        {/* Defence and its own views: solutions, each solution, Our Engineer Sahab, contact (28 Nov 2026) */}
        <Route path="industries/defence/*" element={<DefenceGate />} />
        <Route path="industries/:range" element={<IndustriesPage />} />
        <Route path="about" element={<AboutPage />} />
        {/* Hidden pages; their content is folded into About (#name, #trusted, #testimonials)
        <Route path="about/name" element={<NamePage />} />
        <Route path="about/testimonials" element={<TrustPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="news" element={<NewsPage />} />
        */}
        <Route path="contact" element={<ContactPage />} />
        <Route path="privacy-policy" element={<PrivacyPage />} />
        <Route path="terms-of-service" element={<TermsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
