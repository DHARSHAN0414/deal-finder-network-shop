import React from 'react';
import { Product } from '../types';
import { Button } from './Button';
import { Edit2, Trash2, Plus, ArrowLeft } from 'lucide-react';

interface AdminDashboardProps {
  products: Product[];
  onBack: () => void;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  products, 
  onBack, 
  onEdit, 
  onDelete,
  onCreate 
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <button 
            onClick={onBack}
            className="flex items-center text-gray-500 hover:text-gray-900 mb-2 transition-colors"
          >
            <ArrowLeft size={20} className="mr-1" />
            Back to Marketplace
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your products and deals.</p>
        </div>
        <Button onClick={onCreate} className="flex items-center gap-2">
          <Plus size={20} />
          Add New Product
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.length === 0 ? (
                 <tr>
                   <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                     No products found. Add some products to get started.
                   </td>
                 </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <img 
                          src={product.image} 
                          alt="" 
                          className="w-12 h-12 rounded-lg object-cover bg-gray-100 border border-gray-200" 
                        />
                        <div className="max-w-xs">
                          <p className="font-medium text-gray-900 truncate" title={product.title}>{product.title}</p>
                          <p className="text-sm text-gray-500 truncate" title={product.description}>{product.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      ₹{product.price.toFixed(2)}
                      {product.originalPrice && (
                        <span className="block text-xs text-gray-400 line-through font-normal">
                          ₹{product.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => onEdit(product)}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          aria-label={`Edit ${product.title}`}
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => onDelete(product.id)}
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          aria-label={`Delete ${product.title}`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
