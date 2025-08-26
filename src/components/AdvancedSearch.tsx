import React, { useState, useEffect } from 'react';
import { Search, Filter, X, SortAsc, SortDesc } from 'lucide-react';
import { Product } from '../types/types';

interface AdvancedSearchProps {
  products: Product[];
  onResults: (results: Product[]) => void;
  onClose: () => void;
}

export const AdvancedSearch: React.FC<AdvancedSearchProps> = ({ products, onResults, onClose }) => {
  const [filters, setFilters] = useState({
    name: '',
    code: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    minStock: '',
    maxStock: '',
    expiryDays: '',
    sortBy: 'name',
    sortOrder: 'asc' as 'asc' | 'desc'
  });

  const categories = [...new Set(products.map(p => p.category))];

  useEffect(() => {
    let filtered = products.filter(product => {
      const nameMatch = !filters.name || product.name.toLowerCase().includes(filters.name.toLowerCase());
      const codeMatch = !filters.code || product.code.toLowerCase().includes(filters.code.toLowerCase());
      const categoryMatch = !filters.category || product.category === filters.category;
      const priceMatch = (!filters.minPrice || product.price >= Number(filters.minPrice)) &&
                        (!filters.maxPrice || product.price <= Number(filters.maxPrice));
      const stockMatch = (!filters.minStock || product.stockQuantity >= Number(filters.minStock)) &&
                        (!filters.maxStock || product.stockQuantity <= Number(filters.maxStock));
      
      let expiryMatch = true;
      if (filters.expiryDays) {
        const expiryDate = new Date(product.expiryDate);
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + Number(filters.expiryDays));
        expiryMatch = expiryDate <= targetDate;
      }

      return nameMatch && codeMatch && categoryMatch && priceMatch && stockMatch && expiryMatch;
    });

    // Sort results
    filtered.sort((a, b) => {
      let aValue: any = a[filters.sortBy as keyof Product];
      let bValue: any = b[filters.sortBy as keyof Product];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (filters.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    onResults(filtered);
  }, [filters, products, onResults]);

  const resetFilters = () => {
    setFilters({
      name: '',
      code: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      minStock: '',
      maxStock: '',
      expiryDays: '',
      sortBy: 'name',
      sortOrder: 'asc'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <Filter className="h-5 w-5 sm:h-6 sm:w-6 mr-2" />
            Advanced Search & Filter
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Product Name
            </label>
            <input
              type="text"
              value={filters.name}
              onChange={(e) => setFilters(prev => ({ ...prev, name: e.target.value }))}
              className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
              placeholder="Search by name..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Product Code
            </label>
            <input
              type="text"
              value={filters.code}
              onChange={(e) => setFilters(prev => ({ ...prev, code: e.target.value }))}
              className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
              placeholder="Search by code..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Category
            </label>
            <select
              value={filters.category}
              onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
              className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Min Price
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={filters.minPrice}
              onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
              className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Max Price
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={filters.maxPrice}
              onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
              className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Expiring in Days
            </label>
            <input
              type="number"
              min="0"
              value={filters.expiryDays}
              onChange={(e) => setFilters(prev => ({ ...prev, expiryDays: e.target.value }))}
              className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
              placeholder="Days until expiry"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sort By
            </label>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
              className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
            >
              <option value="name">Name</option>
              <option value="price">Price</option>
              <option value="stockQuantity">Stock</option>
              <option value="expiryDate">Expiry Date</option>
              <option value="category">Category</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sort Order
            </label>
            <button
              onClick={() => setFilters(prev => ({ 
                ...prev, 
                sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc' 
              }))}
              className="w-full p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white flex items-center justify-center text-sm sm:text-base"
            >
              {filters.sortOrder === 'asc' ? (
                <>
                  <SortAsc className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  Ascending
                </>
              ) : (
                <>
                  <SortDesc className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  Descending
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4">
          <button
            onClick={resetFilters}
            className="px-4 sm:px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm sm:text-base"
          >
            Reset Filters
          </button>
          <button
            onClick={onClose}
            className="px-4 sm:px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm sm:text-base"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};