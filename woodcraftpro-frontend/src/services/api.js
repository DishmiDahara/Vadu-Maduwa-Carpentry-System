import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  `${window.location.protocol === 'https:' ? 'https' : 'http'}://${window.location.hostname}:8080/api`;

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/api/uploads/')) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

export function resolveAbsoluteMediaUrl(url) {
  if (!url) return '';
  const resolved = resolveMediaUrl(url);
  if (!resolved || resolved.startsWith('blob:') || resolved.startsWith('data:')) {
    return '';
  }
  if (resolved.startsWith('http://') || resolved.startsWith('https://')) {
    return encodeURI(resolved);
  }
  const path = resolved.startsWith('/') ? resolved : `/${resolved}`;
  return encodeURI(`${window.location.origin}${path}`);
}

export function getStoredAdminSession() {
  try {
    const raw = localStorage.getItem('woodcraft_admin');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.token) return null;
    if (parsed.expiresAt && Date.now() >= Number(parsed.expiresAt)) {
      localStorage.removeItem('woodcraft_admin');
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem('woodcraft_admin');
    return null;
  }
}

export function clearAdminSession() {
  localStorage.removeItem('woodcraft_admin');
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 12000,
});

// Attach JWT Bearer token to every request when logged in
apiClient.interceptors.request.use((config) => {
  const session = getStoredAdminSession();
  if (session?.token) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});

// Handle 401 session expiry globally for authenticated admin calls
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const reqUrl = error?.config?.url || '';
    if (status === 401 && !reqUrl.includes('/auth/login')) {
      clearAdminSession();
      window.dispatchEvent(new CustomEvent('wadu:session-expired'));
    }
    return Promise.reject(error);
  }
);

function extractErrorMessage(err, fallback = 'Server request failed') {
  if (!err?.response) {
    return 'Cannot reach the workshop backend server. Please verify the backend is running.';
  }
  const data = err.response.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  return `${fallback} (HTTP ${err.response.status})`;
}

async function run(promise, fallbackMsg) {
  try {
    const res = await promise;
    return res.data;
  } catch (err) {
    const msg = extractErrorMessage(err, fallbackMsg);
    const wrapped = new Error(msg);
    wrapped.status = err?.response?.status || 0;
    wrapped.isNetworkError = !err?.response;
    throw wrapped;
  }
}

// Clean REST API client — NO silent localStorage fallbacks in admin operations, NO pricing fields.
export const api = {
  // Health check
  checkHealth: () => run(apiClient.get('/health', { timeout: 4000 }), 'Backend offline'),

  // Auth
  login: (username, password) =>
    run(apiClient.post('/auth/login', { username, password }), 'Invalid username or password'),
  me: () => run(apiClient.get('/auth/me'), 'Failed to verify session'),
  changePassword: (currentPassword, newPassword) =>
    run(apiClient.post('/auth/change-password', { currentPassword, newPassword }), 'Failed to change password'),

  // File Uploads (Real server-persisted files replacing blob: URLs)
  uploadPublicFile: (file) => {
    const form = new FormData();
    form.append('file', file);
    return run(
      apiClient.post('/uploads/public', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      }),
      'Failed to upload file'
    );
  },

  uploadAdminFile: (file) => {
    const form = new FormData();
    form.append('file', file);
    return run(
      apiClient.post('/uploads', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      }),
      'Failed to upload file'
    );
  },

  // Dashboard Stats, Notifications & Global Search (No pricing/revenue)
  getStats: (range = 'all') =>
    run(apiClient.get('/dashboard/stats', { params: { range } }), 'Failed to load dashboard statistics'),
  getNotifications: () =>
    run(apiClient.get('/dashboard/notifications'), 'Failed to load notifications'),
  globalSearch: (q) =>
    run(apiClient.get('/dashboard/search', { params: { q } }), 'Search failed'),

  // Custom Orders (Server-persisted, sequential order numbers, status history, notes, attachments)
  getCustomOrders: (params = {}) =>
    run(apiClient.get('/custom-orders', { params }), 'Failed to load custom orders'),
  getCustomOrder: (id) =>
    run(apiClient.get(`/custom-orders/${id}`), 'Failed to load order details'),
  createCustomOrder: (orderData) =>
    run(apiClient.post('/custom-orders', orderData), 'Failed to submit custom order'),
  updateCustomOrder: (id, orderData) =>
    run(apiClient.put(`/custom-orders/${id}`, orderData), 'Failed to update custom order'),
  updateCustomOrderStatus: (id, status, reason = '') =>
    run(apiClient.patch(`/custom-orders/${id}/status`, { status, reason }), 'Failed to update order status'),
  bulkUpdateOrderStatus: (ids, status, reason = '') =>
    run(apiClient.patch('/custom-orders/bulk-status', { ids, status, reason }), 'Failed to bulk update orders'),
  addOrderNote: (id, content) =>
    run(apiClient.post(`/custom-orders/${id}/notes`, { content }), 'Failed to add internal note'),
  addOrderAttachment: (id, payload) =>
    run(apiClient.post(`/custom-orders/${id}/attachments`, payload), 'Failed to attach file'),
  deleteOrderAttachment: (id, attachmentId) =>
    run(apiClient.delete(`/custom-orders/${id}/attachments/${attachmentId}`), 'Failed to remove attachment'),
  duplicateOrder: (id) =>
    run(apiClient.post(`/custom-orders/${id}/duplicate`), 'Failed to duplicate order'),
  archiveOrder: (id) =>
    run(apiClient.patch(`/custom-orders/${id}/archive`), 'Failed to archive order'),
  restoreOrder: (id) =>
    run(apiClient.patch(`/custom-orders/${id}/restore`), 'Failed to restore order'),
  deleteCustomOrder: (id) =>
    run(apiClient.delete(`/custom-orders/${id}`), 'Failed to delete order'),

  // Customers (Grouped by normalized Sri Lankan phone)
  getCustomers: (search = '') =>
    run(apiClient.get('/customers', { params: search ? { search } : {} }), 'Failed to load customers'),
  getCustomerDetail: (normalizedPhone) =>
    run(apiClient.get(`/customers/${encodeURIComponent(normalizedPhone)}`), 'Failed to load customer details'),
  updateCustomerProfile: (normalizedPhone, payload) =>
    run(apiClient.put(`/customers/${encodeURIComponent(normalizedPhone)}`, payload), 'Failed to update customer profile'),

  // Inquiries
  getInquiries: (params = {}) =>
    run(apiClient.get('/inquiries', { params }), 'Failed to load inquiries'),
  createInquiry: (inquiry) =>
    run(apiClient.post('/inquiries', inquiry), 'Failed to submit inquiry'),
  updateInquiry: (id, payload) =>
    run(apiClient.put(`/inquiries/${id}`, payload), 'Failed to update inquiry'),
  updateInquiryStatus: (id, status, internalNotes) =>
    run(
      apiClient.patch(`/inquiries/${id}/status`, internalNotes !== undefined ? { status, internalNotes } : { status }),
      'Failed to update inquiry status'
    ),
  convertInquiryToOrder: (id, overrides = {}) =>
    run(apiClient.post(`/inquiries/${id}/convert-to-order`, overrides), 'Failed to convert inquiry to order'),
  deleteInquiry: (id) =>
    run(apiClient.delete(`/inquiries/${id}`), 'Failed to delete inquiry'),

  // Categories CRUD
  getCategories: () => run(apiClient.get('/categories'), 'Failed to load categories'),
  createCategory: (cat) => run(apiClient.post('/categories', cat), 'Failed to create category'),
  updateCategory: (id, cat) => run(apiClient.put(`/categories/${id}`, cat), 'Failed to update category'),
  deleteCategory: (id) => run(apiClient.delete(`/categories/${id}`), 'Failed to delete category'),

  // Products CRUD (No basePrice)
  getProducts: (params = {}) =>
    run(apiClient.get('/products', { params }), 'Failed to load catalog products'),
  createProduct: (product) =>
    run(apiClient.post('/products', product), 'Failed to create product'),
  updateProduct: (id, product) =>
    run(apiClient.put(`/products/${id}`, product), 'Failed to update product'),
  duplicateProduct: (id) =>
    run(apiClient.post(`/products/${id}/duplicate`), 'Failed to duplicate product'),
  deleteProduct: (id) =>
    run(apiClient.delete(`/products/${id}`), 'Failed to delete product'),

  // Gallery CRUD
  getGallery: (category = '') =>
    run(apiClient.get('/gallery', { params: category && category !== 'ALL' ? { category } : {} }), 'Failed to load gallery'),
  createGalleryItem: (item) =>
    run(apiClient.post('/gallery', item), 'Failed to add gallery photo'),
  updateGalleryItem: (id, item) =>
    run(apiClient.put(`/gallery/${id}`, item), 'Failed to update gallery photo'),
  deleteGalleryItem: (id) =>
    run(apiClient.delete(`/gallery/${id}`), 'Failed to delete gallery photo'),

  // Customer Feedback & Moderation
  getPublicFeedback: () =>
    run(apiClient.get('/feedback/public'), 'Failed to load reviews'),
  submitFeedback: (payload) =>
    run(apiClient.post('/feedback', payload), 'Failed to submit review'),
  getAllFeedback: (status = '') =>
    run(apiClient.get('/feedback', { params: status && status !== 'ALL' ? { status } : {} }), 'Failed to load feedback'),
  updateFeedbackStatus: (id, status, verified) =>
    run(apiClient.patch(`/feedback/${id}/status`, { status, ...(verified !== undefined ? { verified } : {}) }), 'Failed to update review status'),
  deleteFeedback: (id) =>
    run(apiClient.delete(`/feedback/${id}`), 'Failed to delete review'),

  // Workshop Settings (Database-backed, drives public website)
  getPublicSettings: () =>
    run(apiClient.get('/settings/public'), 'Failed to load workshop profile'),
  getSettings: () =>
    run(apiClient.get('/settings'), 'Failed to load workshop settings'),
  saveSettings: (settings) =>
    run(apiClient.put('/settings', settings), 'Failed to save workshop settings'),
};
