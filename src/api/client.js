const BASE = '/api';
const TOKEN_KEY = 'maybadal_token';

function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

async function request(path, options = {}, useJwt = false) {
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = useJwt && getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, { headers, ...options });
  if (!res.ok) {
    if (res.status === 401 && useJwt) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('maybadal_client');
      window.location.href = '/login';
    }
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) return res.json();
  return res.text();
}

function basicAuthHeader(email, password) {
  const encoded = btoa(unescape(encodeURIComponent(`${email}:${password}`)));
  return { Authorization: `Basic ${encoded}` };
}

async function requestWithAuth(path, options, email, password, redirectOn401 = true) {
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...basicAuthHeader(email, password),
      ...options?.headers,
    },
    ...options,
  });
  if (!res.ok) {
    if (res.status === 401 && redirectOn401) {
      try {
        sessionStorage.removeItem('maybadal_admin');
      } catch (_) {}
      window.location.href = '/admin/login';
      throw new Error('Session admin invalide. Reconnectez-vous.');
    }
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) return res.json();
  return res.text();
}

export const api = {
  // Categories
  categories: {
    getActive: () => request('/categories/active'),
    getInactive: () => request('/categories/inactive'),
    getById: (id) => request(`/categories/${id}`),
    add: (body) => request('/categories', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    updateArchive: (id, etat) => request(`/categories/${id}/archive?etat=${etat}`, { method: 'PUT' }),
  },
  // Plats
  plats: {
    getActive: () => request('/plats/active'),
    getInactive: () => request('/plats/inactive'),
    getByCategorie: (idCat) => request(`/plats/categorie/${idCat}`),
    getById: (id) => request(`/plats/${id}`),
    add: (body) => request('/plats', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/plats/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    updateArchive: (id, etat) => request(`/plats/${id}/archive?etat=${etat}`, { method: 'PUT' }),
  },
  // Supplements
  supplements: {
    getActive: () => request('/supplements/active'),
    getInactive: () => request('/supplements/inactive'),
    getById: (id) => request(`/supplements/${id}`),
    add: (body) => request('/supplements', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/supplements/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    updateArchive: (id, etat) => request(`/supplements/${id}/archive?etat=${etat}`, { method: 'PUT' }),
  },
  // Clients — login/register return { client, token }; other calls need JWT
  clients: {
    register: (body) => request('/clients', { method: 'POST', body: JSON.stringify(body) }),
    login: (email, password) => request(`/clients/login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`),
    getById: (id) => request(`/clients/${id}`, {}, true),
    getActive: () => request('/clients/active', {}, true),
    getInactive: () => request('/clients/inactive', {}, true),
    update: (id, body) => request(`/clients/${id}`, { method: 'PUT', body: JSON.stringify(body) }, true),
    updateArchive: (id, etat) => request(`/clients/${id}/archive?etat=${etat}`, { method: 'PUT' }, true),
  },
  // Commandes (require JWT)
  commandes: {
    create: (body) => request('/commandes', { method: 'POST', body: JSON.stringify(body) }, true),
    getAll: () => request('/commandes', {}, true),
    getById: (id) => request(`/commandes/${id}`, {}, true),
    updateEtat: (id, etat) => request(`/commandes/${id}/etat?etat=${etat}`, { method: 'PUT' }, true),
  },
  // Contact — backend: POST, GET, GET /:id, PUT /etat/:id
  contact: {
    send: (body) => request('/contact', { method: 'POST', body: JSON.stringify(body) }),
    list: () => request('/contact'),
    getById: (id) => request(`/contact/${id}`),
    updateEtat: (id) => request(`/contact/etat/${id}`, { method: 'PUT' }),
  },
  // Avis (reviews) — backend: GET, POST, PUT /archive/:id (body: { archive })
  avis: {
    list: () => request('/avis'),
    add: (body) => request('/avis', { method: 'POST', body: JSON.stringify(body) }),
    updateArchive: (id, archive) =>
      request(`/avis/archive/${id}`, { method: 'PUT', body: JSON.stringify({ archive }) }),
  },
  // Supplements-plats — which supplements apply to which plat
  supplementsPlats: {
    getByPlat: (idPlat) => request(`/supplements-plats/plat/${idPlat}`),
    getActiveByPlat: (idPlat) => request(`/supplements-plats/plats_supplements/${idPlat}/active`),
    add: (body) => request('/supplements-plats', { method: 'POST', body: JSON.stringify(body) }),
    updateArchive: (id, etat) =>
      request(`/supplements-plats/${id}/archive?etat=${etat}`, { method: 'PUT' }),
  },
  // Admin (Parametrage + optional Commandes; credentials: { email, password })
  admin: (email, password) => {
    const auth = (path, opts = {}, redirect = true) =>
      requestWithAuth(path, opts, email, password, redirect);
    return {
      caisses: {
        list: () => auth('/caisses'),
        add: (body) => auth('/caisses', { method: 'POST', body: JSON.stringify(body) }),
        update: (id, body) => auth(`/caisses/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
      },
      parameters: {
        list: () => auth('/parameters'),
        add: (body) => auth('/parameters', { method: 'POST', body: JSON.stringify(body) }),
        update: (id, body) => auth(`/parameters/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
      },
      nonDisponibilites: {
        list: () => auth('/non-disponibilites'),
        add: (body) => auth('/non-disponibilites', { method: 'POST', body: JSON.stringify(body) }),
        update: (id, body) => auth(`/non-disponibilites/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
      },
      // Commandes: backend requires JWT; may 401 until admin endpoint exists
      commandes: {
        list: () => auth('/commandes', {}, false),
        getById: (id) => auth(`/commandes/${id}`, {}, false),
        updateEtat: (id, etat) => auth(`/commandes/${id}/etat?etat=${etat}`, { method: 'PUT' }, false),
      },
      // Clients: backend requires JWT; may 401 until admin endpoint exists
      clients: {
        list: () => auth('/clients/active', {}, false).then((r) => (Array.isArray(r) ? r : [])),
        listInactive: () => auth('/clients/inactive', {}, false).then((r) => (Array.isArray(r) ? r : [])).catch(() => []),
      },
    };
  },
};
