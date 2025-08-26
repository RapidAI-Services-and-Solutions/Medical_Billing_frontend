import React, { useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Package,
  Users,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  FileText,
  Settings,
  BarChart2,
  File,
} from "lucide-react";
import { useStore } from "../store/useStore";
import { AdvancedSearch } from "../components/AdvancedSearch";
import { BulkOperations } from "../components/BulkOperations";

export const Dashboard: React.FC = () => {
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [showBulkOperations, setShowBulkOperations] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);

  const {
    products,
    customers,
    sales,
    getTodaysSales,
    getTotalCustomers,
    getLowStockProducts,
    getExpiringProducts,
    getSalesData,
    currentUser,
    settings,
  } = useStore();

  const todaysSales = getTodaysSales();
  const totalCustomers = getTotalCustomers();
  const lowStockCount = getLowStockProducts().length;
  const expiringCount = getExpiringProducts().length;
  const salesData = getSalesData("daily");
  const todaysInvoices = sales.filter(
    (sale) =>
      new Date(sale.createdAt).toDateString() === new Date().toDateString()
  ).length;

  // const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Welcome, {currentUser?.name}
        </h1>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowAdvancedSearch(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700 transition-colors"
          >
            <BarChart2 className="h-5 w-5" />
            <span>Advanced Search</span>
          </button>
          {currentUser?.role === "admin" && (
            <button
              onClick={() => setShowBulkOperations(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-green-700 transition-colors"
            >
              <FileText className="h-5 w-5" />
              <span>Bulk Operations</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Today's Sales
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {settings.currency}
                {todaysSales.toFixed(2)}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Customers
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {totalCustomers}
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Low Stock Items
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {lowStockCount}
              </p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-900 rounded-lg">
              <Package className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Expiring Soon
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {expiringCount}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
              <ShoppingCart className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Today's Invoices
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {todaysInvoices}
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <File className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Sales Trend (Last 7 Days)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#3B82F6"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>


      </div>

      {/* Quick Actions */}
      {currentUser?.role === "admin" && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button className="p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors flex items-center space-x-2">
              <Package className="h-5 w-5" />
              <span>Add New Product</span>
            </button>
            <button className="p-4 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-300 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Add New Customer</span>
            </button>
            <button className="p-4 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-300 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/40 transition-colors flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Generate Report</span>
            </button>
            <button className="p-4 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-300 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>Update Settings</span>
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showAdvancedSearch && (
        <AdvancedSearch
          products={products}
          onResults={setFilteredProducts}
          onClose={() => setShowAdvancedSearch(false)}
        />
      )}
      {showBulkOperations && (
        <BulkOperations onClose={() => setShowBulkOperations(false)} />
      )}
    </div>
  );
};
