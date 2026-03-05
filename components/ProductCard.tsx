import React, { useState } from 'react';
import { Product } from '../types';
import { Star, Plus, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from './Button';
import { createEscrowOrder } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onProductClick?: (product: Product) => void;
  onBuyNow?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onProductClick, onBuyNow }) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [isBuying, setIsBuying] = useState(false);

  const discountPercentage = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <article className="group bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col h-full cursor-pointer">
      <div className="relative aspect-square overflow-hidden bg-gray-50" onClick={() => onProductClick?.(product)}>
        {/* Skeleton Loader */}
        <AnimatePresence>
          {!isImageLoaded && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-gray-100 animate-pulse"
            >
              <Loader2 className="w-6 h-6 text-gray-300 animate-spin" />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.img
          src={product.image}
          alt={product.title}
          onLoad={() => setIsImageLoaded(true)}
          initial={{ opacity: 0, scale: 1 }}
          animate={{
            opacity: isImageLoaded ? 1 : 0,
            scale: 1
          }}
          whileHover={{ scale: 1.1 }}
          transition={{
            opacity: { duration: 0.4 },
            scale: { duration: 0.6, ease: [0.33, 1, 0.68, 1] }
          }}
          className="w-full h-full object-cover"
          loading="lazy"
        />

        {discountPercentage > 0 && (
          <div
            className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm z-10"
            aria-label={`${discountPercentage}% off`}
          >
            -{discountPercentage}%
          </div>
        )}
      </div>

      <div className="p-2 sm:p-4 flex flex-col flex-1">
        <div className="flex items-center gap-1 mb-1" aria-label={`Rating: ${product.rating} stars out of 5 based on ${product.reviews} reviews`}>
          <Star className="w-3 h-3 sm:w-4 h-4 fill-yellow-400 text-yellow-400" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-medium text-gray-600">{product.rating}</span>
          <span className="text-[10px] sm:text-xs text-gray-400">({product.reviews})</span>
        </div>

        {product.brand && (
          <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-0.5 sm:mb-1">
            {product.brand}
          </span>
        )}

        <h3
          className="text-xs sm:text-sm font-medium text-gray-900 line-clamp-2 mb-1 sm:mb-2 flex-1 group-hover:text-yellow-600 transition-colors cursor-pointer"
          onClick={() => onProductClick?.(product)}
        >
          {product.title}
        </h3>

        <div className="mt-auto">
          <div className="flex items-baseline gap-1 sm:gap-2 mb-2 sm:mb-3">
            <span className="text-sm sm:text-lg font-bold text-gray-900" aria-label={`Price: ₹${product.price.toFixed(2)}`}>₹{product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-[10px] sm:text-sm text-gray-400 line-through" aria-label={`Original Price: ₹${product.originalPrice.toFixed(2)}`}>
                ₹{product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full gap-1 sm:gap-2 hover:bg-yellow-50 hover:text-yellow-600 hover:border-yellow-200 text-[10px] sm:text-sm py-1 sm:py-1.5"
            onClick={() => onAddToCart(product)}
            aria-label={`Add ${product.title} to cart`}
          >
            <Plus size={14} className="sm:w-4 sm:h-4" aria-hidden="true" />
            Add to Cart
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="w-full mt-2 gap-1 sm:gap-2 bg-gray-900 text-white hover:bg-black text-[10px] sm:text-xs py-1 sm:py-1.5"
            onClick={(e) => {
              e.stopPropagation();
              onBuyNow?.(product);
            }}
          >
            <ShieldCheck size={14} className="text-yellow-400" />
            Secure Buy (Escrow)
          </Button>
        </div>
      </div>
    </article>
  );
};