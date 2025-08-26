import React, { useState, useEffect } from 'react';
import { Calendar, Download, Filter, FileText, TrendingUp } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useLocation } from 'react-router-dom';

export const Reports: React.FC = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { sales, customers, fetchSales, fetchCustomers, currentUser, settings } = useStore();
  const location = useLocation();
  const filter = new URLSearchParams(location.search).get('filter') || 'all';

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        await Promise.all([fetchSales(), fetchCustomers()]);
      } catch (err) {
        setError('Failed to load sales or customers. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [fetchSales, fetchCustomers]);

  const filteredSales = sales.filter((sale) => {
    const saleDate = new Date(sale.createdAt);
    const start = startDate ? new Date(startDate) : new Date('2020-01-01');
    const end = endDate ? new Date(endDate) : new Date();

    const dateMatch = saleDate >= start && saleDate <= end;
    const customerMatch = !selectedCustomer || sale.customerId === selectedCustomer;
    const minAmountMatch = !minAmount || sale.totalAmount >= Number(minAmount);
    const maxAmountMatch = !maxAmount || sale.totalAmount <= Number(maxAmount);
    const paymentStatusMatch = filter === 'failed' ? sale.paymentStatus === 'failed' : true;
    const cashierMatch = currentUser?.role === 'cashier' ? sale.cashierId === currentUser.id : true;

    return dateMatch && customerMatch && minAmountMatch && maxAmountMatch && paymentStatusMatch && cashierMatch;
  });

  const paidSales = filteredSales.filter((sale) => sale.paymentStatus === 'paid');
  const totalSales = paidSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const averageOrder = paidSales.length > 0 ? totalSales / paidSales.length : 0;

  const exportToCSV = () => {
    const headers = ['Invoice ID', 'Date', 'Customer', 'Items', 'Total', 'Payment Status', 'Cashier', 'Status'];
    const rows = filteredSales.map((sale) => [
      sale.invoiceId,
      new Date(sale.createdAt).toLocaleDateString(),
      sale.customerName || 'Walk-in Customer',
      sale.items.map((item) => `${item.name} (Qty: ${item.quantity})`).join('; '),
      sale.totalAmount.toFixed(2),
      sale.paymentStatus,
      sale.cashierName,
      sale.status,
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setStartDate('');
    setEndDate('');
    setSelectedCustomer('');
    setMinAmount('');
    setMaxAmount('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Sales Reports</h1>
        <div className="flex space-x-3">
          <button
            onClick={exportToCSV}
            disabled={isLoading || filteredSales.length === 0}
            className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-green-700 transition-colors text-sm sm:text-base disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Download className="h-5 w-5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={resetFilters}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-gray-700 transition-colors text-sm sm:text-base"
          >
            <Filter className="h-5 w-5" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400">Loading...</p>
        </div>
      )}

      {!isLoading && (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-4">Filters</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Customer</label>
                <select
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                  className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm sm:text-base"
                >
                  <option value="">All Customers</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} - {customer.mobile}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Min Amount</label>
                <input
                  type="number"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                  className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm sm:text-base"
                  placeholder="Min amount"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Max Amount</label>
                <input
                  type="number"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm sm:text-base"
                  placeholder="Max amount"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Sales</p>
                  <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                    {settings.currency}{totalSales.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Orders</p>
                  <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">{paidSales.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Average Order</p>
                  <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                    {settings.currency}{averageOrder.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-4">Sales Details</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="text-left p-3 sm:p-4 font-semibold text-gray-900 dark:text-white text-sm sm:text-base">Invoice ID</th>
                    <th className="text-left p-3 sm:p-4 font-semibold text-gray-900 dark:text-white text-sm sm:text-base">Date</th>
                    <th className="text-left p-3 sm:p-4 font-semibold text-gray-900 dark:text-white text-sm sm:text-base">Customer</th>
                    <th className="text-left p-3 sm:p-4 font-semibold text-gray-900 dark:text-white text-sm sm:text-base">Items</th>
                    <th className="text-left p-3 sm:p-4 font-semibold text-gray-900 dark:text-white text-sm sm:text-base">Total</th>
                    <th className="text-left p-3 sm:p-4 font-semibold text-gray-900 dark:text-white text-sm sm:text-base">Payment Status</th>
                    <th className="text-left p-3 sm:p-4 font-semibold text-gray-900 dark:text-white text-sm sm:text-base">Cashier</th>
                    <th className="text-left p-3 sm:p-4 font-semibold text-gray-900 dark:text-white text-sm sm:text-base">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredSales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="p-3 sm:p-4 text-gray-900 dark:text-white text-sm sm:text-base">{sale.invoiceId}</td>
                      <td className="p-3 sm:p-4 text-gray-900 dark:text-white text-sm sm:text-base">{new Date(sale.createdAt).toLocaleDateString()}</td>
                      <td className="p-3 sm:p-4 text-gray-900 dark:text-white text-sm sm:text-base">{sale.customerName || 'Walk-in Customer'}</td>
                      <td className="p-3 sm:p-4 text-gray-900 dark:text-white text-sm sm:text-base">{sale.items.map((item) => `${item.name} (Qty: ${item.quantity})`).join(', ')}</td>
                      <td className="p-3 sm:p-4 text-gray-900 dark:text-white text-sm sm:text-base">{settings.currency}{sale.totalAmount.toFixed(2)}</td>
                      <td className="p-3 sm:p-4 text-gray-900 dark:text-white text-sm sm:text-base">{sale.paymentStatus}</td>
                      <td className="p-3 sm:p-4 text-gray-900 dark:text-white text-sm sm:text-base">{sale.cashierName}</td>
                      <td className="p-3 sm:p-4 text-gray-900 dark:text-white text-sm sm:text-base">{sale.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredSales.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">No sales found</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};