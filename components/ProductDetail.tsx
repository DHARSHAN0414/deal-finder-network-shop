import React, { useState } from 'react';
import { Product } from '../types';
import { Star, Plus, Minus, ShieldCheck, Loader2, ArrowLeft, ShoppingCart, Truck, RotateCcw, Award, Heart, Share2, MapPin } from 'lucide-react';
import { Button } from './Button';
import { createEscrowOrder } from '../services/geminiService';
import { motion } from 'motion/react';

interface ProductDetailProps {
    product: Product;
    onAddToCart: (product: Product) => void;
    onBuyNow: (product: Product, quantity: number) => void;
    onBack: () => void;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({ product, onAddToCart, onBuyNow, onBack }) => {
    const [quantity, setQuantity] = useState(1);
    const [isBuying, setIsBuying] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [addedToCart, setAddedToCart] = useState(false);

    const discountPercentage = product.originalPrice
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;

    const handleSecureBuy = () => {
        onBuyNow(product, quantity);
    };

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            onAddToCart(product);
        }
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2000);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="min-h-screen bg-white"
        >
            {/* Top navigation */}
            <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-sm border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors font-medium"
                    >
                        <ArrowLeft size={20} />
                        <span className="hidden sm:inline">Back to Deals</span>
                    </button>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(window.location.href);
                                alert('Link copied!');
                            }}
                            className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
                            aria-label="Share"
                        >
                            <Share2 size={18} />
                        </button>
                        <button
                            onClick={() => setIsWishlisted(!isWishlisted)}
                            className={`p-2 rounded-full transition-colors ${isWishlisted ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-red-400 hover:bg-gray-100'}`}
                            aria-label="Add to wishlist"
                        >
                            <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                    {/* Left: Product Image */}
                    <div className="space-y-4">
                        <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
                            <img
                                src={product.image}
                                alt={product.title}
                                className="w-full h-full object-cover"
                            />
                            {discountPercentage > 0 && (
                                <div className="absolute top-4 left-4 bg-red-600 text-white text-sm font-bold px-3 py-1.5 rounded-lg shadow-lg">
                                    -{discountPercentage}% OFF
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Product Info */}
                    <div className="space-y-6">
                        {/* Brand & Title */}
                        <div>
                            {product.brand && (
                                <span className="text-xs font-bold uppercase tracking-widest text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full">
                                    {product.brand}
                                </span>
                            )}
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-3 leading-tight">
                                {product.title}
                            </h1>
                        </div>

                        {/* Rating */}
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1 bg-green-50 px-3 py-1.5 rounded-lg">
                                <Star className="w-4 h-4 fill-green-600 text-green-600" />
                                <span className="text-sm font-bold text-green-700">{product.rating}</span>
                            </div>
                            <span className="text-sm text-gray-500">{product.reviews?.toLocaleString()} ratings</span>
                            {product.category && (
                                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-md">{product.category}</span>
                            )}
                        </div>

                        {/* Price */}
                        <div className="bg-gray-50 rounded-2xl p-5 space-y-2">
                            <div className="flex items-baseline gap-3">
                                <span className="text-3xl sm:text-4xl font-bold text-gray-900">
                                    ₹{product.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </span>
                                {product.originalPrice && (
                                    <span className="text-lg text-gray-400 line-through">
                                        ₹{product.originalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                    </span>
                                )}
                            </div>
                            {discountPercentage > 0 && (
                                <p className="text-sm text-green-600 font-medium">
                                    You save ₹{((product.originalPrice! - product.price) * quantity).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                    {quantity > 1 ? ` on ${quantity} items` : ''}
                                </p>
                            )}
                            <p className="text-xs text-gray-400">Inclusive of all taxes</p>
                        </div>

                        {/* Description */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-700 mb-2">About this product</h3>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                {product.description}
                            </p>
                        </div>

                        {/* Quantity Selector */}
                        <div className="flex items-center gap-4">
                            <span className="text-sm font-medium text-gray-700">Quantity:</span>
                            <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                                <button
                                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-600"
                                    aria-label="Decrease quantity"
                                >
                                    <Minus size={16} />
                                </button>
                                <span className="w-12 h-10 flex items-center justify-center font-bold text-gray-900 border-x border-gray-200">
                                    {quantity}
                                </span>
                                <button
                                    onClick={() => setQuantity(q => q + 1)}
                                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-600"
                                    aria-label="Increase quantity"
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                            <span className="text-sm text-gray-400">
                                Total: <span className="font-bold text-gray-900">₹{(product.price * quantity).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            </span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                size="lg"
                                className={`flex-1 py-3.5 text-sm font-bold gap-2 transition-all ${addedToCart ? 'bg-green-50 border-green-300 text-green-700' : 'hover:bg-yellow-50 hover:text-yellow-600 hover:border-yellow-300'}`}
                                onClick={handleAddToCart}
                            >
                                {addedToCart ? (
                                    <>✓ Added to Cart</>
                                ) : (
                                    <>
                                        <ShoppingCart size={18} />
                                        Add to Cart
                                    </>
                                )}
                            </Button>

                            <Button
                                size="lg"
                                className="flex-1 py-3.5 text-sm font-bold gap-2 bg-gray-900 hover:bg-black text-white"
                                onClick={handleSecureBuy}
                            >
                                <ShieldCheck size={18} className="text-yellow-400" />
                                Secure Buy (Escrow)
                            </Button>
                        </div>

                        {/* Trust Badges */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                            {[
                                { icon: ShieldCheck, label: 'Escrow Protected', color: 'text-green-600', bg: 'bg-green-50' },
                                { icon: Truck, label: 'Fast Delivery', color: 'text-blue-600', bg: 'bg-blue-50' },
                                { icon: RotateCcw, label: 'Easy Returns', color: 'text-orange-600', bg: 'bg-orange-50' },
                                { icon: Award, label: 'Genuine Product', color: 'text-purple-600', bg: 'bg-purple-50' },
                            ].map(({ icon: Icon, label, color, bg }) => (
                                <div key={label} className={`flex flex-col items-center gap-1.5 p-3 ${bg} rounded-xl`}>
                                    <Icon size={18} className={color} />
                                    <span className="text-[10px] font-medium text-gray-600 text-center">{label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Seller & Location Info */}
                        <div className="border border-gray-100 rounded-xl p-4 space-y-3">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <MapPin size={14} className="text-gray-400" />
                                <span>Delivery available to your location</span>
                            </div>
                            {product.sellerId && (
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <Award size={14} className="text-gray-400" />
                                    <span>Verified Seller on Deal.Post</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
