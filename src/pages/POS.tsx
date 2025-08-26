import React, { useState, useEffect } from 'react';

import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  User,
  FileText,
  Printer,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { Product, Customer, CartItem } from '../types/types';
import { loadRazorpaySDK } from '../utils/razorpay';

// Removed stray 'ind' line
declare global {
  interface Window {
    Razorpay: any;
    _razorpayOptions?: any;
  }
}

export const POS: React.FC = () => {
  const {
  products,
  customers,
  cart,
  fetchProducts,
  fetchCustomers,
  addCustomer,
  addToCart,
  updateCartItem,
  removeFromCart,
  createSale,
  clearCart,
  settings,
  } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    mobile: '',
    email: '',
    address: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState<
    'idle' | 'processing' | 'success' | 'failed'
  >('idle');


  useEffect(() => {
    const loadData = async () => {
      setLoadingProducts(true);
      setLoadingCustomers(true);
      try {
        await Promise.all([fetchProducts(), fetchCustomers()]);
        setError(null);
      } catch (err: any) {
        setError(
          err.response?.data?.error ||
            'Failed to load products or customers. Please check your connection or login status.'
        );
      } finally {
        setLoadingProducts(false);
        setLoadingCustomers(false);
      }
    };
    loadData();
  }, [fetchProducts, fetchCustomers]);

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingCustomers(true);
    try {
      const customer = await addCustomer(newCustomer);
      setSelectedCustomer(customer);
      setNewCustomer({ name: '', mobile: '', email: '', address: '' });
      setError(null);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          'Failed to add customer. Please check the details and try again.'
      );
    } finally {
      setLoadingCustomers(false);
    }
  };

  const handleAddToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.product.id === product.id);
    if (existingItem) {
      updateCartItem(product.id, existingItem.quantity + 1);
    } else {
      addToCart({ product, quantity: 1, discount: 0, tax: 0 });
    }
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    const item = cart.find((item) => item.product.id === productId);
    if (item) {
      const newQuantity = item.quantity + delta;
      if (newQuantity > 0) {
        updateCartItem(productId, newQuantity);
      } else {
        removeFromCart(productId);
      }
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setError('Cart is empty. Add products before checking out.');
      return;
    }
    setPaymentStatus('processing');
    setError(null);
    try {
      const grandTotal = cart.reduce((sum, item) => {
        const price = Number(item.product.price) || 0;
        const quantity = Number(item.quantity) || 0;
        return sum + price * quantity * (1 + (settings.taxRate || 10) / 100);
      }, 0);

  // Create invoice with Razorpay order
  const response = await fetch(`${import.meta.env.VITE_API_URL}/invoices`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`, // Adjust based on your auth
        },
        body: JSON.stringify({
          customerId: selectedCustomer?.id || null,
          customerName: selectedCustomer?.name || newCustomer.name || '',
          items: cart.map((item) => ({
            productId: item.product.id,
            name: item.product.name,
            quantity: item.quantity,
            price: item.product.price,
            total: Number(item.product.price) * Number(item.quantity),
          })),
          totalAmount: grandTotal,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create invoice');
      }

      if (!data.razorpayOrderId) {
        throw new Error('No Razorpay order created');
      }

      // Load Razorpay SDK and open modal immediately for payment (with QR, UPI, card, etc.)
      await loadRazorpaySDK();
      const options = {
        key: data.razorpayKey,
        amount: data.amount,
        currency: data.currency,
        name: settings.businessName || 'MedCare',
        description: `Payment for Invoice ${data.invoiceId}`,
        order_id: data.razorpayOrderId,
        handler: async (response: any) => {
          try {
            const verifyResponse = await fetch(`${import.meta.env.VITE_API_URL}/invoices/verify-payment`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('token')}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                invoiceId: data.invoiceId,
              }),
            });

            const verifyData = await verifyResponse.json();
            if (verifyData.success) {
              await createSale({
                customerId: selectedCustomer?.id || null,
                customerName: selectedCustomer?.name || newCustomer.name || '',
                cart,
                total: grandTotal,
                paymentMethod: 'Razorpay',
                status: 'completed',
              });
              setPaymentStatus('success');
              setError(null);
              clearCart();
            } else {
              setPaymentStatus('failed');
              setError('Payment verification failed');
            }
          } catch (err: any) {
            setPaymentStatus('failed');
            setError(err.response?.data?.error || 'Payment verification failed');
          }
        },
        prefill: {
          name: selectedCustomer?.name || newCustomer.name || 'Guest',
          email: selectedCustomer?.email || newCustomer.email || '',
          contact: selectedCustomer?.mobile || newCustomer.mobile || '',
        },
        theme: {
          color: settings.theme === 'dark' ? '#1F2937' : '#3B82F6',
        },
      };
      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', () => {
        setPaymentStatus('failed');
        setError('Payment failed. Please try again.');
      });
      razorpay.open();
    } catch (err: any) {
      setPaymentStatus('failed');
      setError(err.message || 'Failed to initiate payment');
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        Point of Sale
      </h1>




      {error && <p className="text-red-500 text-sm">{error}</p>}

      {/* Loading States */}
      {loadingProducts && (
        <p className="text-gray-600 dark:text-gray-300">Loading products...</p>
      )}
      {loadingCustomers && (
        <p className="text-gray-600 dark:text-gray-300">Loading customers...</p>
      )}

      {/* Customer Selection/Add */}
      {!loadingCustomers && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Customer Information
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Select Customer
              </label>
              <select
                value={selectedCustomer?.id || ''}
                onChange={(e) => {
                  const customer = customers.find((c) => c.id === e.target.value);
                  setSelectedCustomer(customer || null);
                }}
                className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-500 focus:ring-opacity-50"
              >
                <option value="">Select a customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} ({customer.mobile})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Add New Customer
              </h3>
              <form onSubmit={handleAddCustomer} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Name
                    </label>
                    <input
                      type="text"
                      value={newCustomer.name}
                      onChange={(e) =>
                        setNewCustomer({ ...newCustomer, name: e.target.value })
                      }
                      className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-500 focus:ring-opacity-50"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Mobile
                    </label>
                    <input
                      type="text"
                      value={newCustomer.mobile}
                      onChange={(e) =>
                        setNewCustomer({ ...newCustomer, mobile: e.target.value })
                      }
                      className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-500 focus:ring-opacity-50"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Email
                    </label>
                    <input
                      type="email"
                      value={newCustomer.email}
                      onChange={(e) =>
                        setNewCustomer({ ...newCustomer, email: e.target.value })
                      }
                      className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-500 focus:ring-opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Address
                    </label>
                    <input
                      type="text"
                      value={newCustomer.address}
                      onChange={(e) =>
                        setNewCustomer({ ...newCustomer, address: e.target.value })
                      }
                      className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-500 focus:ring-opacity-50"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loadingCustomers}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                >
                  Add Customer
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Product Selection */}
      {!loadingProducts && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Products
          </h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Search Products
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-500 focus:ring-opacity-50"
                placeholder="Search products..."
              />
            </div>
          </div>
          {filteredProducts.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-300">No products found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 flex justify-between items-center"
                >
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {product.category}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Price: {settings.currency}
                      {Number(product.price).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Stock: {product.stock}
                    </p>
                  </div>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors"
                    disabled={product.stock === 0}
                  >
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Cart */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Cart
        </h2>
        {cart.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-300">Cart is empty.</p>
        ) : (
          <div>
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {cart.map((item) => (
                  <tr key={item.product.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {item.product.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleUpdateQuantity(item.product.id, -1)}
                          className="text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
                        >
                          <Minus className="h-5 w-5" />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(item.product.id, 1)}
                          className="text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
                          disabled={item.quantity >= item.product.stock}
                        >
                          <Plus className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {settings.currency}
                      {Number(item.product.price).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {settings.currency}
                      {(
                        Number(item.product.price) *
                        Number(item.quantity) *
                        (1 + (settings.taxRate || 10) / 100)
                      ).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4">
              <div className="flex justify-between items-center mb-4">
                <p className="text-lg font-medium text-gray-900 dark:text-white">
                  Subtotal: {settings.currency}
                  {cart
                    .reduce((sum, item) => {
                      const price = Number(item.product.price) || 0;
                      const quantity = Number(item.quantity) || 0;
                      return sum + price * quantity;
                    }, 0)
                    .toFixed(2)}
                </p>
              </div>
              <div className="flex justify-between items-center mb-4">
                <p className="text-lg font-medium text-gray-900 dark:text-white">
                  Tax ({settings.taxRate || 10}%): {settings.currency}
                  {cart
                    .reduce((sum, item) => {
                      const price = Number(item.product.price) || 0;
                      const quantity = Number(item.quantity) || 0;
                      return sum + price * quantity * ((settings.taxRate || 10) / 100);
                    }, 0)
                    .toFixed(2)}
                </p>
              </div>
              <div className="flex justify-between items-center mb-4">
                <p className="text-lg font-medium text-gray-900 dark:text-white">
                  Total: {settings.currency}
                  {cart
                    .reduce((sum, item) => {
                      const price = Number(item.product.price) || 0;
                      const quantity = Number(item.quantity) || 0;
                      return sum + price * quantity * (1 + (settings.taxRate || 10) / 100);
                    }, 0)
                    .toFixed(2)}
                </p>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={clearCart}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Clear Cart
                </button>
                <button
                  onClick={handleCheckout}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400"
                  disabled={cart.length === 0 || paymentStatus === 'processing'}
                >
                  {paymentStatus === 'processing' ? (
                    'Processing...'
                  ) : (
                    <>
                      <FileText className="h-5 w-5 inline mr-2" />
                      Checkout with Razorpay
                    </>
                  )}
                </button>
                {paymentStatus === 'success' && (
                  <button
                    onClick={handlePrintInvoice}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Printer className="h-5 w-5 inline mr-2" />
                    Print Invoice
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};