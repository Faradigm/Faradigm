// Vercel Routing Middleware: markdown for AI agents.
// A page request that prefers markdown (`Accept: text/markdown`) gets the page's markdown copy, which the build writes to
// /markdown/<route>.md (scripts/prerender.mjs). Every other request, every browser included, carries on to the HTML
// untouched. Pages with no markdown copy (the admin, unknown addresses) also get the HTML.

export const config = {
  // Page addresses only: not the API, uploads, built files, the markdown copies themselves, or anything with a file extension
  matcher: ['/((?!api/|uploads/|assets/|markdown/|.*\\.).*)'],
};

/** The q value the Accept header gives a type (0 if it is not listed). Only exact types count, not wildcards. */
function quality(accept, type) {
  for (const part of accept.split(',')) {
    const [name, ...params] = part.trim().toLowerCase().split(';');
    if (name.trim() !== type) continue;
    const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
    const value = q ? Number(q.slice(2)) : 1;
    return Number.isFinite(value) ? value : 0;
  }
  return 0;
}

/** Markdown asked for, and liked at least as much as HTML. Browsers never list text/markdown. */
export function wantsMarkdown(accept) {
  if (!accept) return false;
  const md = quality(accept, 'text/markdown');
  return md > 0 && md >= quality(accept, 'text/html');
}

/** The markdown copy's path for a page path: / -> /markdown/index.md, /about -> /markdown/about.md */
export function markdownPath(pathname) {
  const p = pathname.replace(/\/+$/, '') || '/';
  return p === '/' ? '/markdown/index.md' : `/markdown${p}.md`;
}

export default async function middleware(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return undefined;
  if (!wantsMarkdown(request.headers.get('accept'))) return undefined;

  const url = new URL(request.url);
  let res;
  try {
    res = await fetch(new URL(markdownPath(url.pathname), url));
  } catch {
    return undefined;
  }
  if (!res.ok) return undefined;

  const body = await res.text();
  const page = `${url.origin}${url.pathname.replace(/\/+$/, '') || '/'}`;
  return new Response(request.method === 'HEAD' ? null : body, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      'Cache-Control': 'public, max-age=3600',
      // A rough token count (about 4 bytes a token), as Cloudflare's markdown for agents sends
      'X-Markdown-Tokens': String(Math.ceil(new TextEncoder().encode(body).length / 4)),
      'Content-Signal': 'search=yes, ai-input=yes, ai-train=yes',
      Link: `<${page}>; rel="canonical"; type="text/html"`,
      'X-Content-Type-Options': 'nosniff',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
