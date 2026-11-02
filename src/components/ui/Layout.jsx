import { createContext, createElement, useContext } from 'react';
import { cn } from '../../lib/env.js';

const COLUMN = 'mx-auto w-full max-w-page px-6 max-sm:px-[18px]';
// The full-screen column: wider than the 1200px one, with a gutter that grows with the screen, so large monitors
// show more instead of white space at the sides. The header and the footer always use it.
const WIDE = 'mx-auto w-full max-w-[1760px] px-[clamp(24px,3.5vw,64px)] max-sm:px-[18px]';

// True inside a page wrapped in <WidePage>: every Wrap on it uses the full-screen column
const WideContext = createContext(false);

/** A page laid out across the full screen (Offering, Industries, About, Contact): its Wraps line up with the header. */
export const WidePage = ({ children }) => createElement(WideContext.Provider, { value: true }, children);

/** Whether this part of the page is in the full-screen column (for the few blocks that size themselves). */
export const useWide = () => useContext(WideContext);

/** Centres content in the page column with the page gutter: 1200px, or the full-screen column on a <WidePage>. */
export function Wrap({ className, ...props }) {
  const wide = useContext(WideContext);
  return <div className={cn(wide ? WIDE : COLUMN, className)} {...props} />;
}

/** The full-screen column on any page (the header and the footer). */
export function WideWrap({ className, ...props }) {
  return <div className={cn(WIDE, className)} {...props} />;
}

/** A page section with the standard fluid vertical padding (two sections meet with at most 160px between them). */
export function Section({ className, ...props }) {
  return <section className={cn('py-[clamp(48px,6vw,80px)]', className)} {...props} />;
}

/** Big italic headline style shared by section titles. */
export const titleClass = 'text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.04] font-extrabold tracking-[-.025em] italic';
