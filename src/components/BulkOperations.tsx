import React, { useState } from 'react';
import { Upload, Download, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import { Product } from '../types/types';
import { useStore } from '../store/useStore';

interface BulkOperationsProps {
  onClose: () => void;
}

export const BulkOperations: React.FC<BulkOperationsProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'import' | 'export'>('import');
  const [importData, setImportData] = useState('');
  const [importResults, setImportResults] = useState<{ success: number; errors: string[] } | null>(null);
  const { products, addProduct, updateProduct, settings } = useStore();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setImportData(content);
      };
      reader.readAsText(file);
    }
  };

  const processImport = () => {
    const lines = importData.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const errors: string[] = [];
    let successCount = 0;

    for (let i = 1; i < lines.length; i++) {
      try {
        const values = lines[i].split(',').map(v => v.trim());
        const productData: any = {};
        
        headers.forEach((header, index) => {
          productData[header] = values[index];
        });

        // Validate required fields
        if (!productData.name || !productData.code || !productData.price) {
          errors.push(`Row ${i + 1}: Missing required fields (name, code, price)`);
          continue;
        }

        // Check if product exists
        const existingProduct = products.find(p => p.code === productData.code);
        
        const product = {
          name: productData.name,
          code: productData.code,
          category: productData.category || 'General',
          batchNumber: productData.batchNumber || '',
          expiryDate: productData.expiryDate || '',
          stockQuantity: Number(productData.stockQuantity) || 0,
          price: Number(productData.price) || 0,
          discount: Number(productData.discount) || 0,
          tax: Number(productData.tax) || settings.defaultTax
        };

        if (existingProduct) {
          updateProduct(existingProduct.id, product);
        } else {
          addProduct(product);
        }
        
        successCount++;
      } catch (error) {
        errors.push(`Row ${i + 1}: ${error}`);
      }
    }

    setImportResults({ success: successCount, errors });
  };

  const exportToCSV = () => {
    const headers = ['name', 'code', 'category', 'batchNumber', 'expiryDate', 'stockQuantity', 'price', 'discount', 'tax'];
    const csvContent = [
      headers.join(','),
      ...products.map(product => 
        headers.map(header => product[header as keyof Product]).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `products-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportTemplate = () => {
    const headers = ['name', 'code', 'category', 'batchNumber', 'expiryDate', 'stockQuantity', 'price', 'discount', 'tax'];
    const sampleData = [
      'Sample Medicine,MED001,Medicine,BATCH001,2025-12-31,100,25.50,0,12',
      'Sample Supply,SUP001,Supplies,BATCH002,2026-06-30,50,150.00,5,18'
    ];
    
    const csvContent = [headers.join(','), ...sampleData].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'product-import-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Bulk Operations
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            ×
          </button>
        </div>

        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('import')}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === 'import'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            <Upload className="h-4 w-4 inline mr-2" />
            Import Products
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === 'export'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            <Download className="h-4 w-4 inline mr-2" />
            Export Products
          </button>
        </div>

        {activeTab === 'import' && (
          <div className="space-y-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Import Instructions</h3>
              <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                <li>• Upload a CSV file with product data</li>
                <li>• Required columns: name, code, price</li>
                <li>• Optional columns: category, batchNumber, expiryDate, stockQuantity, discount, tax</li>
                <li>• Existing products (same code) will be updated</li>
              </ul>
              <button
                onClick={exportTemplate}
                className="mt-3 text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
              >
                <FileText className="h-4 w-4 inline mr-1" />
                Download Template
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Upload CSV File
              </label>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>

            {importData && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  CSV Data Preview
                </label>
                <textarea
                  value={importData}
                  onChange={(e) => setImportData(e.target.value)}
                  className="w-full h-40 p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white font-mono text-sm"
                  placeholder="Paste CSV data here or upload a file..."
                />
                <button
                  onClick={processImport}
                  className="mt-3 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  Process Import
                </button>
              </div>
            )}

            {importResults && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-medium">
                    Successfully processed {importResults.success} products
                  </span>
                </div>
                
                {importResults.errors.length > 0 && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <div className="flex items-center space-x-2 text-red-600 mb-2">
                      <AlertTriangle className="h-5 w-5" />
                      <span className="font-medium">Errors ({importResults.errors.length})</span>
                    </div>
                    <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                      {importResults.errors.map((error, index) => (
                        <li key={index}>• {error}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'export' && (
          <div className="space-y-6">
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h3 className="font-semibold text-green-800 dark:text-green-200 mb-2">Export Options</h3>
              <p className="text-sm text-green-700 dark:text-green-300 mb-4">
                Export all products to CSV format for backup or external use.
              </p>
              <button
                onClick={exportToCSV}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Export All Products ({products.length} items)</span>
              </button>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Export Preview</h4>
              <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <p>• Total products: {products.length}</p>
                <p>• Categories: {[...new Set(products.map(p => p.category))].length}</p>
                <p>• Low stock items: {products.filter(p => p.stockQuantity <= 10).length}</p>
                <p>• File format: CSV (Comma Separated Values)</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};