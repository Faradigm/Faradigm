import { useLocation, useNavigate } from 'react-router-dom';

/** One level up, for a visitor who landed straight on this page (search result, shared link, refresh). */
const parentOf = (pathname) => {
  const path = pathname.replace(/\/+$/, '');
  if (/^\/products\/.+/.test(path)) return '/products'; // a product, a family or an ultracapacitor page
  if (/^\/work\/.+/.test(path)) return '/work';
  if (/^\/about\/.+/.test(path)) return '/about';
  return '/';
};

/**
 * "← Back" on every inner page: returns to the page the visitor came from on this site, or, with no
 * earlier page in this visit, goes one level up (product -> Products, case study -> Our work, else Home).
 */
export default function BackLink({ className = '' }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // React Router numbers each entry of this visit; 0 means this page opened the visit
  const canStepBack = (window.history.state?.idx ?? 0) > 0;
  const go = () => {
    if (canStepBack) navigate(-1);
    else navigate(parentOf(pathname), { replace: true }); // replace, so the next Back keeps going up instead of returning here
  };
  return (
    <button
      type="button"
      onClick={go}
      className={`group inline-flex cursor-pointer items-center gap-2 py-1 max-sm:-my-2 max-sm:py-3 font-mono text-xs font-medium tracking-[.14em] text-link uppercase hover:text-heading ${className}`}
    >
      <span aria-hidden="true" className="text-base leading-none transition-transform duration-200 group-hover:-translate-x-1">←</span>
      Back
    </button>
  );
}
