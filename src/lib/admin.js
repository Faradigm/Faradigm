// The admin lives at its own path. Nothing on the public site links to it (the footer link was taken off 2 Dec 2026); it is not in the
// menu or in search, every admin page sends noindex, and everything behind the sign-in needs a staff account.
export const ADMIN_BASE = '/admin/faradigm/aar';
