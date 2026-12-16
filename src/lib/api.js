// Always same-origin: in dev Vite proxies /api and /uploads to the Express server, and in production
// vercel.json rewrites them to the deployed API. Keep it that way: the admin session cookie is
// SameSite=Strict, so a cross-site VITE_API_URL would break admin sign-in.
const BASE = import.meta.env.VITE_API_URL || '';

export class ApiError extends Error {
  constructor(message, { status, fields } = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { credentials: 'same-origin', ...options });
  } catch {
    throw new ApiError('Could not reach the server.'); // offline, or the API is down
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || 'Something went wrong.', { status: res.status, fields: data.fields });
  return data;
}

const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'faradigm-admin' },
  body: body === undefined ? undefined : JSON.stringify(body),
});

export const submitEnquiry = (payload) => request('/api/contact', json('POST', payload));

// ---- Defence access: the request form in front of the Defence pages (pages/DefenceGate.jsx) ----------------------
export const requestDefenceAccess = (payload) => request('/api/defence-access', json('POST', payload));
export const defencePlace = (lat, lng) => request(`/api/defence-access/place?lat=${lat}&lng=${lng}`);
export const defenceAccessStatus = (token) =>
  request('/api/defence-access/status', { cache: 'no-store', headers: { 'X-Defence-Token': token } }).then((d) => d.status);

// ---- public catalogue ----------------------------------------------------------------------
export const fetchProducts = () => request('/api/products', { cache: 'no-store' }).then((d) => d.items);
export const fetchTeam = () => request('/api/team', { cache: 'no-store' }).then((d) => d.items);
export const fetchTestimonials = () => request('/api/testimonials', { cache: 'no-store' }).then((d) => d.items);

// ---- admin (needs the session cookie; state-changing calls send X-Requested-With) -----------------
export const admin = {
  login: (creds) => request('/api/admin/login', json('POST', creds)).then((d) => d.admin),
  logout: () => request('/api/admin/logout', json('POST')),
  me: () => request('/api/admin/me').then((d) => d.admin),
  updateAccount: (body) => request('/api/admin/account', json('PUT', body)).then((d) => d.admin),
  list: () => request('/api/admin/products').then((d) => d.items),
  get: (id) => request(`/api/admin/products/${id}`).then((d) => d.item),
  create: (p) => request('/api/admin/products', json('POST', p)).then((d) => d.item),
  update: (id, p) => request(`/api/admin/products/${id}`, json('PUT', p)).then((d) => d.item),
  setStatus: (id, status) => request(`/api/admin/products/${id}/status`, json('PATCH', { status })).then((d) => d.item),
  remove: (id) => request(`/api/admin/products/${id}`, json('DELETE')),
  analytics: {
    summary: (days) => request(`/api/admin/analytics/summary?days=${days}`),
    visitors: ({ days, page = 1, q = '', identified = false }) =>
      request(`/api/admin/analytics/visitors?${new URLSearchParams({ days, page, q, ...(identified ? { identified: '1' } : {}) })}`),
    visitor: (vid) => request(`/api/admin/analytics/visitors/${encodeURIComponent(vid)}`),
    removeVisitor: (vid) => request(`/api/admin/analytics/visitors/${encodeURIComponent(vid)}`, json('DELETE')),
  },
  defenceAccess: {
    list: (status) => request(`/api/admin/defence-access${status ? `?status=${status}` : ''}`),
    counts: () => request('/api/admin/defence-access/counts').then((d) => d.counts),
    decide: (id, status) => request(`/api/admin/defence-access/${id}`, json('PATCH', { status })),
    remove: (id) => request(`/api/admin/defence-access/${id}`, json('DELETE')),
  },
  team: {
    list: () => request('/api/admin/team').then((d) => d.items),
    create: (m) => request('/api/admin/team', json('POST', m)).then((d) => d.item),
    update: (id, m) => request(`/api/admin/team/${id}`, json('PUT', m)).then((d) => d.item),
    remove: (id) => request(`/api/admin/team/${id}`, json('DELETE')),
    reorder: (ids) => request('/api/admin/team/order', json('PUT', { ids })).then((d) => d.items),
  },
  testimonials: {
    list: () => request('/api/admin/testimonials').then((d) => d.items),
    create: (t) => request('/api/admin/testimonials', json('POST', t)).then((d) => d.item),
    update: (id, t) => request(`/api/admin/testimonials/${id}`, json('PUT', t)).then((d) => d.item),
    remove: (id) => request(`/api/admin/testimonials/${id}`, json('DELETE')),
    reorder: (ids) => request('/api/admin/testimonials/order', json('PUT', { ids })).then((d) => d.items),
  },
  /** kind 'team' or 'testimonials' stores the image in that folder on Cloudinary; anything else goes with the products. */
  upload: (file, kind) => {
    const form = new FormData();
    form.append('file', file);
    return request(`/api/admin/upload${kind === 'team' || kind === 'testimonials' ? `?kind=${kind}` : ''}`, { method: 'POST', headers: { 'X-Requested-With': 'faradigm-admin' }, body: form }).then((d) => d.url);
  },
  /** A product's catalogue PDF; resolves to the URL to save on the product. */
  uploadPdf: (file) => {
    const form = new FormData();
    form.append('file', file);
    return request('/api/admin/upload-pdf', { method: 'POST', headers: { 'X-Requested-With': 'faradigm-admin' }, body: form }).then((d) => d.url);
  },
  /** Uploads a video straight to Cloudinary with a one-time signature from our API. onProgress gets 0-100. */
  uploadVideo: async (file, onProgress) => {
    const { signature, apiKey, cloudName, maxBytes, ...params } = await request('/api/admin/video-signature', json('POST'));
    if (file.size > maxBytes) throw new ApiError(`The video is over ${Math.round(maxBytes / 1048576)} MB. Please trim or export it smaller.`);
    const form = new FormData();
    Object.entries({ ...params, signature, api_key: apiKey }).forEach(([k, v]) => form.append(k, v));
    form.append('file', file);
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest(); // fetch() can't report upload progress
      xhr.open('POST', `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/video/upload`);
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
      xhr.onerror = () => reject(new ApiError('The upload failed. Check your connection and try again.'));
      xhr.onload = () => {
        let data = {};
        try { data = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
        if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) resolve(data.secure_url);
        else reject(new ApiError(data.error?.message || 'The video could not be uploaded.'));
      };
      xhr.send(form);
    });
  },
};
