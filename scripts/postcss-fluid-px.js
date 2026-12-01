// One layout on every desktop screen (1 Dec 2026). The site is drawn for the laptop (1536px wide, root size 15px).
// This turns every px length in the CSS (Tailwind's text-[13px], w-[300px]… included) into rem, and index.css sizes
// the root from the screen above 1240px, so text, boxes and gaps grow and shrink together. Up to 1240px the root
// stays at its usual 15px, so every value is exactly the px written. Media queries are not touched.

const ROOT = 15; // px: the root font size the px values were written against (html { font-size: 93.75% })
const HAIRLINE = 2; // px: borders and rules this thin stay as written
const SMALL = 11; // px: scaling never takes text below this (text written smaller keeps its own size)
const SKIP_FILES = /mascot/i; // the mascot is placed by its script in px
const PX = /(url\([^)]*\)|"[^"]*"|'[^']*')|(-?(?:\d*\.)?\d+)px\b/g;

const rem = (n) => `${+(n / ROOT).toFixed(5)}rem`;

export default function fluidPx() {
  return {
    postcssPlugin: 'faradigm-fluid-px',
    OnceExit(root) {
      root.walkDecls((decl) => {
        if (SKIP_FILES.test(decl.source?.input.file || '')) return;
        const { parent, prop } = decl;
        // @property needs absolute values; the root's own size is what everything else is measured from
        if (parent.type === 'atrule' && parent.name === 'property') return;
        if (prop === 'font-size' && /^(html|:root)$/.test(parent.selector || '')) return;
        // Tailwind's smallest step (text-xs) is already in rem: give it the same floor
        if (prop === '--text-xs') {
          if (!decl.value.startsWith('max(')) decl.value = `max(${decl.value}, ${SMALL}px)`;
          return;
        }
        if (!decl.value.includes('px')) return;
        // Already floored (the plugin may see the same CSS twice)
        if (prop === 'font-size' && decl.value.startsWith('max(')) return;
        decl.value = decl.value.replace(PX, (match, kept, number) => {
          const n = Number(number);
          if (kept || Math.abs(n) <= HAIRLINE) return match;
          if (prop === 'font-size' && n > 0 && n < 14) return `max(${Math.min(n, SMALL)}px, ${rem(n)})`;
          return rem(n);
        });
      });
    },
  };
}
