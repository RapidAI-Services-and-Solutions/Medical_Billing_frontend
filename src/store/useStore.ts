import { create } from 'zustand';
import axios from 'axios';
import { Product, Customer, CartItem, Sale, User, BusinessSettings, HeldSale } from '../types';

interface StoreState {
  products: Product[];
  customers: Customer[];
  cart: CartItem[];
  sales: Sale[];
  heldSales: HeldSale[];
  currentUser: User | null;
  settings: BusinessSettings;
  isAuthenticated: boolean;
  fetchProducts: () => Promise<void>;
  fetchCustomers: () => Promise<void>;
  fetchSales: () => Promise<void>;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addCustomer: (customer: Omit<Customer, 'id' | 'loyaltyPoints'>) => Promise<Customer>;
  updateCustomer: (id: string, customer: Partial<Customer>) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  addToCart: (item: CartItem) => void;
  updateCartItem: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  createSale: (saleData: Omit<Sale, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  login: (username: string, password: string, role: 'admin' | 'cashier') => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  updateSettings: (settings: Partial<BusinessSettings>) => Promise<void>;
  updateUserProfile: (profile: Partial<User>) => Promise<void>;
  getTodaysSales: () => number;
  getTotalCustomers: () => number;
  getLowStockProducts: () => Product[];
  getExpiringProducts: () => Product[];
  getSalesData: (range: 'daily' | 'weekly' | 'monthly') => any[];
  getSalesByDateRange: (startDate: string, endDate: string) => Sale[];
  getSalesByCustomer: (customerId: string) => Sale[];
  holdSale: (sale: Omit<HeldSale, 'id'>) => void;
  retrieveHeldSale: (id: string) => void;
  deleteHeldSale: (id: string) => void;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const useStore = create<StoreState>((set, get) => ({
  products: [],
  customers: [],
  cart: [],
  sales: [],
  heldSales: [],
  currentUser: null,
  settings: {
    businessName: 'MedCare Pharmacy',
    gstin: '1234567890',
    contact: '+1-555-555-5555',
    address: '123 Main St, City, Country',
    taxRate: 10,
    currency: '₹',
    theme: 'light',
    language: 'en',
  },
  isAuthenticated: false,

  fetchProducts: async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set({ products: response.data });
    } catch (error) {
      console.error('Failed to fetch products:', error);
      throw error;
    }
  },

  fetchCustomers: async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/customers`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set({ customers: response.data });
    } catch (error) {
      console.error('Failed to fetch customers:', error);
      throw error;
    }
  },

  fetchSales: async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/sales`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set({ sales: response.data });
    } catch (error) {
      console.error('Failed to fetch sales:', error);
      throw error;
    }
  },

  addProduct: async (product) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/products`, product, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set((state) => ({ products: [...state.products, response.data] }));
    } catch (error) {
      console.error('Failed to add product:', error);
      throw error;
    }
  },

  updateProduct: async (id, product) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.patch(`${API_BASE_URL}/products/${id}`, product, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set((state) => ({
        products: state.products.map((p) => (p.id === id ? response.data : p)),
      }));
    } catch (error) {
      console.error('Failed to update product:', error);
      throw error;
    }
  },

  deleteProduct: async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set((state) => ({
        products: state.products.filter((p) => p.id !== id),
      }));
    } catch (error) {
      console.error('Failed to delete product:', error);
      throw error;
    }
  },

  addCustomer: async (customer) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/customers`, customer, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set((state) => ({ customers: [...state.customers, response.data] }));
      return response.data;
    } catch (error) {
      console.error('Failed to add customer:', error);
      throw error;
    }
  },

  updateCustomer: async (id, customer) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.patch(`${API_BASE_URL}/customers/${id}`, customer, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set((state) => ({
        customers: state.customers.map((c) => (c.id === id ? response.data : c)),
      }));
    } catch (error) {
      console.error('Failed to update customer:', error);
      throw error;
    }
  },

  deleteCustomer: async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/customers/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set((state) => ({
        customers: state.customers.filter((c) => c.id !== id),
      }));
    } catch (error) {
      console.error('Failed to delete customer:', error);
      throw error;
    }
  },

  addToCart: (item) => {
    set((state) => ({ cart: [...state.cart, item] }));
  },

  updateCartItem: (productId, quantity) => {
    set((state) => ({
      cart: state.cart.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      ),
    }));
  },

  removeFromCart: (productId) => {
    set((state) => ({
      cart: state.cart.filter((item) => item.product.id !== productId),
    }));
  },

  clearCart: () => {
    set({ cart: [] });
  },

  createSale: async (saleData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/sales`, saleData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set((state) => ({
        sales: [...state.sales, response.data.sale],
      }));
    } catch (error) {
      console.error('Failed to create sale:', error);
      throw error;
    }
  },

  login: async (username: string, password: string, role: 'admin' | 'cashier') => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        username,
        password,
        role,
      });
      localStorage.setItem('token', response.data.token);
      set({ currentUser: response.data.user, isAuthenticated: true });
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({
      currentUser: null,
      isAuthenticated: false,
      cart: [],
      sales: [],
      products: [],
      customers: [],
    });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      set({ currentUser: null, isAuthenticated: false });
      return;
    }
    try {
      const response = await axios.get(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set({ currentUser: response.data.user, isAuthenticated: true });
    } catch (error) {
      localStorage.removeItem('token');
      set({ currentUser: null, isAuthenticated: false });
      console.error('Auth check failed:', error);
    }
  },

  updateSettings: async (newSettings) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`${API_BASE_URL}/settings`, newSettings, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set((state) => ({
        settings: { ...state.settings, ...response.data },
      }));
    } catch (error) {
      console.error('Failed to update settings:', error);
      throw error;
    }
  },

  updateUserProfile: async (profile) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.patch(`${API_BASE_URL}/auth/profile`, profile, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set((state) => ({
        currentUser: { ...state.currentUser!, ...response.data },
      }));
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  },

  getTodaysSales: () => {
    const today = new Date().toDateString();
    return get().sales.reduce((sum, sale) => {
      if (new Date(sale.createdAt).toDateString() === today && sale.paymentStatus === 'paid') {
        return sum + sale.totalAmount;
      }
      return sum;
    }, 0);
  },

  getTotalCustomers: () => get().customers.length,

  getLowStockProducts: () => {
    return get().products.filter((product) => product.stock < 10);
  },

  getExpiringProducts: () => {
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
    return get().products.filter(
      (product) =>
        product.expiryDate &&
        new Date(product.expiryDate) <= nextMonth &&
        new Date(product.expiryDate) >= today
    );
  },

  getSalesData: (range) => {
    const sales = get().sales.filter((sale) => sale.paymentStatus === 'paid');
    if (range === 'daily') {
      return Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toDateString();
        const dailySales = sales
          .filter((sale) => new Date(sale.createdAt).toDateString() === dateString)
          .reduce((sum, sale) => sum + sale.totalAmount, 0);
        return { name: date.toLocaleDateString(), sales: dailySales };
      }).reverse();
    }
    return [];
  },

  getSalesByDateRange: (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return get().sales.filter(
      (sale) => sale.paymentStatus === 'paid' && new Date(sale.createdAt) >= start && new Date(sale.createdAt) <= end
    );
  },

  getSalesByCustomer: (customerId) => {
    return get().sales.filter((sale) => sale.paymentStatus === 'paid' && sale.customerId === customerId);
  },

  holdSale: (sale) => {
    const id = Math.random().toString(36).substr(2, 9);
    set((state) => ({
      heldSales: [...state.heldSales, { ...sale, id }],
    }));
  },

  retrieveHeldSale: (id) => {
    const heldSale = get().heldSales.find((sale) => sale.id === id);
    if (heldSale) {
      set((state) => ({
        cart: heldSale.items,
        heldSales: state.heldSales.filter((sale) => sale.id !== id),
      }));
    }
  },

  deleteHeldSale: (id) => {
    set((state) => ({
      heldSales: state.heldSales.filter((sale) => sale.id !== id),
    }));
  },
}));

export { useStore };