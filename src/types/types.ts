export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  expiryDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Sale {
  id: string;
  invoiceId: string;
  customerId?: string | null;
  customerName: string;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  totalAmount: number;
  cashierId: string;
  cashierName: string;
  status: 'pending' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  loyaltyPoints?: number;
}

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'cashier';
}

export interface BusinessSettings {
  businessName: string;
  gstin: string;
  contact: string;
  address: string;
  taxRate: number;
  currency: string;
  theme: string;
  language: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface HeldSale {
  id: string;
  customerId?: string | null;
  customerName: string;
  items: CartItem[];
}