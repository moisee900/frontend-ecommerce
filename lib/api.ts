import { getApiBaseUrl } from '@/lib/apiBase';

const API_URL = getApiBaseUrl();
let authRedirectInProgress = false;

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers = new Headers({
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  });

  if (options.body instanceof FormData) {
    headers.delete('Content-Type');
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    let text = await response.text();

    if (text.charCodeAt(0) === 0xFEFF) {
      text = text.slice(1);
    }

    if (!text || text.trim() === '') {
      throw new Error('Réponse vide du serveur');
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error('Réponse non-JSON:', text.substring(0, 200));
      throw new Error('Réponse serveur invalide');
    }

    if (response.status === 401) {
      if (
        typeof window !== 'undefined' &&
        !authRedirectInProgress &&
        !['/connexion', '/inscription'].some((path) => window.location.pathname.startsWith(path))
      ) {
        authRedirectInProgress = true;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.replace('/connexion?reason=expired');
      }
      throw new Error('Session expirée');
    }

    if (!response.ok) {
      // Affiche les champs invalides renvoyés par Laravel au lieu d’un message vague.
      const validationErrors = data.errors && typeof data.errors === 'object'
        ? Object.values(data.errors).flat().join(' ')
        : '';
      throw new Error(validationErrors || data.message || `Erreur ${response.status}`);
    }

    return data;
  } catch (error: any) {
    // Une erreur réseau ne doit jamais être confondue avec une session expirée.
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Backend Laravel inaccessible. Lancez le serveur backend sur http://127.0.0.1:8000.');
    }
    throw error;
  }
}

// ============================================
// AUTH
// ============================================
export const authAPI = {
  register: (data: any) => apiRequest('/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: any) => apiRequest('/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => apiRequest('/logout', { method: 'POST' }),
  profile: () => apiRequest('/profile'),
  checkSession: () => apiRequest('/check-session'),
  refresh: () => apiRequest('/refresh', { method: 'POST' }),
  verify2FA: (code: string) => apiRequest('/2fa/verify', { method: 'POST', body: JSON.stringify({ code }) }),
  resend2FA: () => apiRequest('/2fa/resend', { method: 'POST' }),
};

// ============================================
// PRODUITS PUBLICS
// ============================================
export const productsAPI = {
  getAll: (params?: any) => {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.search) query.append('search', params.search);
    if (params?.per_page) query.append('per_page', params.per_page.toString());
    return apiRequest(`/products?${query.toString()}`);
  },
  getBySlug: (slug: string) => apiRequest(`/products/${slug}`),
};

// Compatibilite avec les anciens services qui utilisaient une API de type Axios.
export default {
  get: async (endpoint: string) => {
    const data = await apiRequest(endpoint);
    return { data };
  },
};

export const categoriesAPI = {
  getAll: () => apiRequest('/categories'),
};

export const brandsAPI = {
  getAll: () => apiRequest('/brands'),
};

// ============================================
// PANIER
// ============================================
export const cartAPI = {
  get: () => apiRequest('/cart'),
  add: (data: { produit_id: number; quantite: number }) =>
    apiRequest('/cart/add', { method: 'POST', body: JSON.stringify(data) }),
  update: (articleId: number, quantite: number) =>
    apiRequest(`/cart/update/${articleId}`, { method: 'PUT', body: JSON.stringify({ quantite }) }),
  remove: (articleId: number) =>
    apiRequest(`/cart/remove/${articleId}`, { method: 'DELETE' }),
  clear: () => apiRequest('/cart/clear', { method: 'DELETE' }),
};

// ============================================
// ADRESSES
// ============================================
export const addressesAPI = {
  getAll: () => apiRequest('/addresses'),
  create: (data: any) => apiRequest('/addresses', { method: 'POST', body: JSON.stringify(data) }),
  setDefault: (id: number) => apiRequest(`/addresses/${id}/set-default`, { method: 'POST' }),
  update: (id: number, data: any) => apiRequest(`/addresses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => apiRequest(`/addresses/${id}`, { method: 'DELETE' }),
};

// ============================================
// COMMANDES UTILISATEUR
// ============================================
export const ordersAPI = {
  getAll: () => apiRequest('/orders'),
  getByNumero: (numero: string) => apiRequest<{
    success: boolean;
    data: {
      numero_commande: string;
      total_final: number;
      statut_paiement: string;
      montant_paye?: number;
      montant_restant?: number;
      date_creation: string;
      date_paiement: string | null;
    };
  }>(`/orders/${numero}`),
  create: (data: any) => apiRequest('/orders', { method: 'POST', body: JSON.stringify(data) }),
  cancel: (numero: string) => apiRequest(`/orders/${numero}/cancel`, { method: 'POST' }),
};

// ============================================
// UPLOAD IMAGE
// ============================================
export const uploadAPI = {
  uploadImage: async (file: File): Promise<any> => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(`${API_URL}/admin/products/upload`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      body: formData,
    });

    let text = await response.text();
    if (text.charCodeAt(0) === 0xFEFF) {
      text = text.slice(1);
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error('Réponse serveur invalide');
    }

    if (!response.ok) throw new Error(data.message || 'Erreur upload');
    return data;
  },
};

// ============================================
// STOCK
// ============================================
export const stockAPI = {
  ajouter: (data: FormData) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    return fetch(`${API_URL}/admin/stock/ajouter`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      body: data,
    }).then(r => r.json());
  },
  ajuster: (produitId: number, quantite: number, note?: string) =>
    apiRequest(`/admin/stock/ajuster/${produitId}`, { method: 'POST', body: JSON.stringify({ quantite, note }) }),
  historique: (produitId: number) => apiRequest(`/admin/stock/historique/${produitId}`),
  statistiques: () => apiRequest('/admin/stock/statistiques'),
  mouvements: (params?: any) => {
    const query = new URLSearchParams();
    if (params?.type) query.append('type', params.type);
    if (params?.page) query.append('page', params.page.toString());
    return apiRequest(`/admin/stock/mouvements?${query.toString()}`);
  },
};

// ============================================
// MAISHAPAY
// ============================================
export const maishapayAPI = {
  initier: (numeroCommande: string, data: { provider: string; walletID: string }) =>
    apiRequest<{
      success: boolean;
      message: string;
      data: { statut: 'paye' | 'partiel' | 'echoue' | 'en_attente'; tranche: 'acompte' | 'solde'; montant: number; montant_restant: number; commande: { numero_commande: string } };
    }>(`/payment/maishapay/initier/${numeroCommande}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  verifier: (numeroCommande: string) =>
    apiRequest<{
      success: boolean;
      message: string;
      data: { statut: 'paye' | 'partiel' | 'echoue' | 'en_attente'; montant_paye: number; montant_restant: number; tranche: 'acompte' | 'solde' };
    }>(`/payment/maishapay/verifier/${numeroCommande}`),
};

// ============================================
// ADMIN - AVEC TOUTES LES MÉTHODES
// ============================================
export const adminAPI = {
  dashboard: () => apiRequest('/admin/dashboard'),

  statistics: {
    get: () => apiRequest('/admin/statistics'),
  },

  products: {
    getAll: () => apiRequest('/admin/products'),
  create: (data: FormData | Record<string, unknown>) => apiRequest('/admin/products', { method: 'POST', body: data instanceof FormData ? data : JSON.stringify(data) }),
    update: (id: number, data: any) => apiRequest(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => apiRequest(`/admin/products/${id}`, { method: 'DELETE' }),
    uploadImage: (file: File) => uploadAPI.uploadImage(file),
  },

  categories: {
    getAll: () => apiRequest('/admin/categories'),
    create: (data: any) => apiRequest('/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => apiRequest(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => apiRequest(`/admin/categories/${id}`, { method: 'DELETE' }),
  },

  brands: {
    getAll: () => apiRequest('/admin/brands'),
    create: (data: any) => apiRequest('/admin/brands', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => apiRequest(`/admin/brands/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => apiRequest(`/admin/brands/${id}`, { method: 'DELETE' }),
  },

  orders: {
    getAll: (params?: any) => {
      const query = new URLSearchParams();
      if (params?.statut) query.append('statut', params.statut);
      if (params?.statut_paiement) query.append('statut_paiement', params.statut_paiement);
      if (params?.search) query.append('search', params.search);
      return apiRequest(`/admin/orders?${query.toString()}`);
    },
    get: (numero: string) => apiRequest(`/admin/orders/${numero}`),
    changeStatus: (id: number, statut: string) =>
      apiRequest(`/admin/orders/${id}/change-status`, { method: 'POST', body: JSON.stringify({ statut }) }),
    addNote: (id: number, note: string) =>
      apiRequest(`/admin/orders/${id}/add-note`, { method: 'POST', body: JSON.stringify({ note }) }),
  },

  users: {
    getAll: () => apiRequest('/admin/users'),
    delete: (id: number) => apiRequest(`/admin/users/${id}`, { method: 'DELETE' }),
    toggleStatus: (id: number) => apiRequest(`/admin/users/${id}/toggle-status`, { method: 'POST' }),
    changeRole: (id: number, role: string) =>
      apiRequest(`/admin/users/${id}/change-role`, { method: 'POST', body: JSON.stringify({ role }) }),
  },

  settings: {
    get: () => apiRequest('/admin/settings'),
    update: (data: any) => apiRequest('/admin/settings', { method: 'PUT', body: JSON.stringify(data) }),
  },

  tauxChange: {
    getActif: () => apiRequest('/admin/taux-change/actif'),
    getAll: () => apiRequest('/admin/taux-change'),
    update: (taux: number, note?: string) =>
      apiRequest('/admin/taux-change', { method: 'POST', body: JSON.stringify({ taux, note }) }),
    history: () => apiRequest('/admin/taux-change/history'),
  },

  security: {
    dashboard: () => apiRequest('/admin/security/dashboard'),
    blockIP: (ip: string, reason: string, duration: number) =>
      apiRequest('/admin/security/block-ip', { method: 'POST', body: JSON.stringify({ ip, reason, duration }) }),
    unblockIP: (ip: string) => apiRequest(`/admin/security/unblock-ip/${ip}`, { method: 'DELETE' }),
    cleanLogs: () => apiRequest('/admin/security/clean-logs', { method: 'POST' }),
  },

  // ============================================
  // REVIEWS - AVEC TOUTES LES MÉTHODES (CORRECTION ICI)
  // ============================================
  reviews: {
    getAll: (params?: any) => {
      const query = new URLSearchParams();
      if (params?.produit_id) query.append('produit_id', params.produit_id);
      if (params?.sort) query.append('sort', params.sort);
      if (params?.page) query.append('page', params.page.toString());
      return apiRequest(`/admin/reviews?${query.toString()}`);
    },
    approuver: (id: number) => apiRequest(`/admin/reviews/${id}/approuver`, { method: 'POST' }),
    desapprouver: (id: number) => apiRequest(`/admin/reviews/${id}/desapprouver`, { method: 'POST' }),
    delete: (id: number) => apiRequest(`/admin/reviews/${id}`, { method: 'DELETE' }),
    // MÉTHODES MANQUANTES AJOUTÉES :
    getSignalements: () => apiRequest('/admin/reviews/signalements'),
    traiterSignalement: (id: number) => apiRequest(`/admin/reviews/signalements/${id}/traiter`, { method: 'POST' }),
    repondre: (avisId: number, contenu: string) =>
      apiRequest(`/admin/reviews/${avisId}/repondre`, { method: 'POST', body: JSON.stringify({ contenu }) }),
  },
};

// ============================================
// ADMIN REGISTRATION
// ============================================
export const adminRegistrationAPI = {
  check: (() => {
    let cached: { available: boolean } | null = null;
    let request: Promise<{ available: boolean }> | null = null;

    return () => {
      if (cached) return Promise.resolve(cached);
      if (request) return request;

      request = apiRequest<{ available: boolean }>('/admin-registration/check')
        .then((response) => {
          cached = response;
          return response;
        })
        .finally(() => {
          request = null;
        });

      return request;
    };
  })(),
  register: (data: any) => apiRequest('/admin-registration/register', { method: 'POST', body: JSON.stringify(data) }),
};

// ============================================
// NOTIFICATIONS UTILISATEUR
// ============================================
export type UserNotification = {
  id: number;
  titre: string;
  message: string;
  type: string;
  est_lu: boolean;
  lien: string | null;
  date: string;
};

export const notificationsAPI = {
  getAll: (params: { non_lues?: boolean; per_page?: number } = {}) => {
    const query = new URLSearchParams();
    if (params.non_lues) query.set('non_lues', 'true');
    if (params.per_page) query.set('per_page', String(params.per_page));
    return apiRequest<{
      success: boolean;
      data: UserNotification[];
      non_lues_count: number;
    }>(`/notifications?${query.toString()}`);
  },
  markAsRead: (id: number) => apiRequest(`/notifications/${id}/read`, { method: 'POST' }),
  markAllAsRead: () => apiRequest('/notifications/read-all', { method: 'POST' }),
};
