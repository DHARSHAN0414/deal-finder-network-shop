import React, { useState, useRef, useEffect } from 'react';
import { X, Upload, IndianRupee, Tag, FileText, Image as ImageIcon } from 'lucide-react';
import { Button } from './Button';
import { Product } from '../types';
import { CATEGORIES } from '../constants';

interface PostDealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (productData: Partial<Product>) => void;
  initialData?: Product; // New prop for edit mode
}

export const PostDealModal: React.FC<PostDealModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Populate form when initialData changes or modal opens
  useEffect(() => {
    if (isOpen && initialData) {
      setTitle(initialData.title);
      setDescription(initialData.description);
      setPrice(initialData.price.toString());
      setOriginalPrice(initialData.originalPrice?.toString() || '');
      setCategory(initialData.category);
      setImagePreview(initialData.image);
    } else if (isOpen && !initialData) {
      // Reset if opening in create mode
      setTitle('');
      setDescription('');
      setPrice('');
      setOriginalPrice('');
      setCategory(CATEGORIES[1]);
      setImagePreview(null);
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !category || !imagePreview) return;

    onSubmit({
      id: initialData?.id, // Pass ID back if editing
      title,
      description,
      price: parseFloat(price),
      originalPrice: originalPrice ? parseFloat(originalPrice) : undefined,
      category,
      image: imagePreview,
      rating: initialData?.rating || 0, 
      reviews: initialData?.reviews || 0,
      sellerId: initialData?.sellerId,
      postedAt: initialData?.postedAt
    });
    
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      role="presentation"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="post-deal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h2 id="post-deal-title" className="text-xl font-bold text-gray-900">
            {initialData ? 'Edit Deal' : 'Post a Deal'}
          </h2>
          <button 
            onClick={onClose} 
            className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-200"
            aria-label="Close modal"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Image Upload */}
          <div className="space-y-2">
            <label htmlFor="deal-image-input" className="block text-sm font-medium text-gray-700">Product Image</label>
            <div 
              className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                imagePreview ? 'border-yellow-500 bg-yellow-50' : 'border-gray-300 hover:border-yellow-500 hover:bg-gray-50'
              }`}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              aria-label="Upload product image"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <div className="relative w-full h-48">
                  <img src={imagePreview} alt="Product image preview" className="w-full h-full object-contain rounded-lg" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 hover:opacity-100 transition-opacity rounded-lg">
                    <span className="text-white font-medium bg-black/50 px-3 py-1 rounded-full">Change Image</span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="p-4 bg-yellow-100 rounded-full text-yellow-600 mb-3" aria-hidden="true">
                    <Upload size={24} />
                  </div>
                  <p className="text-sm font-medium text-gray-900">Click to upload image</p>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                </>
              )}
              <input 
                id="deal-image-input"
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleImageChange}
                required={!imagePreview}
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="deal-title" className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FileText className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                id="deal-title"
                type="text"
                required
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm"
                placeholder="What are you selling?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label htmlFor="deal-category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Tag className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <select
                id="deal-category"
                required
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm bg-white"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.filter(c => c !== 'All').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Price */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="deal-price" className="block text-sm font-medium text-gray-700 mb-1">Price</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IndianRupee className="h-4 w-4 text-gray-400" aria-hidden="true" />
                </div>
                <input
                  id="deal-price"
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label htmlFor="deal-original-price" className="block text-sm font-medium text-gray-700 mb-1">Original Price (Optional)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IndianRupee className="h-4 w-4 text-gray-400" aria-hidden="true" />
                </div>
                <input
                  id="deal-original-price"
                  type="number"
                  min="0"
                  step="0.01"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm"
                  placeholder="0.00"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="deal-description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              id="deal-description"
              required
              rows={4}
              className="block w-full p-3 border border-gray-300 rounded-lg focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm resize-none"
              placeholder="Describe your item..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="pt-2">
            <Button type="submit" className="w-full" size="lg">
              {initialData ? 'Update Deal' : 'Post Deal Now'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
