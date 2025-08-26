import React, { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { TrendingUp, DollarSign, ShoppingCart, File } from 'lucide-react';
import { useStore } from '../store/useStore';

// Align with backend Sale model and types.ts
interface ISale {
  id: string;
  invoiceId: string;
  customerId: string | null;
  customerName: string;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
    total: number;
    discount?: number;
    tax?: number;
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

export const Analytics: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('week');
  const [dataType, setDataType] = useState<'sales' | 'customers' | 'invoices' | 'paymentStatus'>('sales');

  const {
    sales,
    customers,
    settings,
    getSalesData,
    fetchCustomers,
  } = useStore();

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const salesData = getSalesData(
    timeRange === 'week' ? 'daily' : timeRange === 'month' ? 'weekly' : 'monthly'
  );

  // Category analytics not implemented

  // Filter sales by paymentStatus: 'paid' for revenue metrics
  const paidSales = sales.filter((sale: ISale) => sale.paymentStatus === 'paid');
  const totalRevenue = paidSales.reduce((sum: number, sale: ISale) => sum + sale.totalAmount, 0);
  const totalOrders = paidSales.length;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const invoiceStatusData = [
    {
      name: 'Completed',
      value: sales.filter((sale: ISale) => sale.status === 'completed').length,
    },
    {
      name: 'Pending',
      value: sales.filter((sale: ISale) => sale.status === 'pending').length,
    },
    {
      name: 'Cancelled',
      value: sales.filter((sale: ISale) => sale.status === 'cancelled').length,
    },
  ].filter((item) => item.value > 0);

  const paymentStatusData = [
    {
      name: 'Paid',
      value: sales.filter((sale: ISale) => sale.paymentStatus === 'paid').length,
    },
    {
      name: 'Pending',
      value: sales.filter((sale: ISale) => sale.paymentStatus === 'pending').length,
    },
    {
      name: 'Failed',
      value: sales.filter((sale: ISale) => sale.paymentStatus === 'failed').length,
    },
  ].filter((item) => item.value > 0);

  const COLORS = ['#00C49F', '#FFBB28', '#FF8042'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics</h1>
        <div className="flex space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as 'week' | 'month' | 'year')}
            className="border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:ring focus:ring-blue-500 focus:ring-opacity-50"
          >
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
            <option value="year">Last Year</option>
          </select>
          <select
            value={dataType}
            onChange={(e) => setDataType(e.target.value as 'sales' | 'customers' | 'invoices' | 'paymentStatus')}
            className="border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:ring focus:ring-blue-500 focus:ring-opacity-50"
          >
            <option value="sales">Sales</option>
            <option value="customers">Customers</option>
            <option value="invoices">Invoices</option>
            <option value="paymentStatus">Payment Status</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {settings.currency}
                {totalRevenue.toFixed(2)}
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalOrders}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <ShoppingCart className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Average Order Value</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {settings.currency}
                {averageOrderValue.toFixed(2)}
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            {dataType === 'sales' && 'Sales Trend'}
            {dataType === 'customers' && 'Customer Growth'}
            {dataType === 'invoices' && 'Invoice Trend'}
            {dataType === 'paymentStatus' && 'Payment Status Trend'}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey={dataType === 'sales' ? 'sales' : 'count'}
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <ShoppingCart className="h-5 w-5 mr-2" />
            {dataType === 'sales' && 'Sales'}
            {dataType === 'customers' && 'Customer Segments'}
            {dataType === 'invoices' && 'Invoice Status'}
            {dataType === 'paymentStatus' && 'Payment Status Distribution'}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            {dataType === 'invoices' ? (
              <PieChart>
                <Pie data={invoiceStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {invoiceStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            ) : dataType === 'paymentStatus' ? (
              <PieChart>
                <Pie data={paymentStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {paymentStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            ) : null}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};