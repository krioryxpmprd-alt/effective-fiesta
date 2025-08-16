import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// API service functions
export const apiService = {
  // Products
  async getProducts(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.category && filters.category !== 'all') {
      params.append('category', filters.category);
    }
    if (filters.search) {
      params.append('search', filters.search);
    }
    if (filters.minPrice !== undefined) {
      params.append('min_price', filters.minPrice);
    }
    if (filters.maxPrice !== undefined) {
      params.append('max_price', filters.maxPrice);
    }
    if (filters.inStock !== undefined) {
      params.append('in_stock', filters.inStock);
    }
    if (filters.sortBy) {
      params.append('sort_by', filters.sortBy);
    }

    const response = await apiClient.get(`/products?${params}`);
    return response.data;
  },

  async getProduct(productId) {
    const response = await apiClient.get(`/products/${productId}`);
    return response.data;
  },

  // Categories
  async getCategories() {
    const response = await apiClient.get('/categories');
    return response.data;
  },

  // Orders
  async createOrder(orderData) {
    const response = await apiClient.post('/orders', orderData);
    return response.data;
  },

  async getOrder(orderId) {
    const response = await apiClient.get(`/orders/${orderId}`);
    return response.data;
  },

  // File Upload
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Payment
  async createCheckoutSession(checkoutData) {
    const response = await apiClient.post('/payment/create-checkout', checkoutData);
    return response.data;
  },

  async getPaymentStatus(sessionId) {
    const response = await apiClient.get(`/payment/status/${sessionId}`);
    return response.data;
  },

  // Admin endpoints
  async createProduct(productData) {
    const response = await apiClient.post('/admin/products', productData);
    return response.data;
  },

  async updateProduct(productId, productData) {
    const response = await apiClient.put(`/admin/products/${productId}`, productData);
    return response.data;
  },

  async deleteProduct(productId) {
    const response = await apiClient.delete(`/admin/products/${productId}`);
    return response.data;
  },

  // Generic HTTP methods for direct API calls
  get: apiClient.get.bind(apiClient),
  post: apiClient.post.bind(apiClient),
  put: apiClient.put.bind(apiClient),
  delete: apiClient.delete.bind(apiClient),
};

// Error interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default apiService;