import React, { useState } from 'react';
import { ShoppingCart, Search, Menu, Sparkles, User, PlusCircle, LogOut, MapPin, LayoutDashboard, ChevronDown, Package } from 'lucide-react';
import { User as UserType } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  cartCount: number;
  user: UserType | null;
  location: string;
  onCartClick: () => void;
  onSearch: (query: string) => void;
  onHomeClick: () => void;
  onAiClick: () => void;
  onLoginClick: () => void;
  onPostDealClick: () => void;
  onLogoutClick: () => void;
  onAdminClick: () => void;
  onAccountClick?: () => void;
  onLocationClick: () => void;
  showSearch?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  user,
  location,
  onCartClick,
  onSearch,
  onHomeClick,
  onAiClick,
  onLoginClick,
  onPostDealClick,
  onLogoutClick,
  onAdminClick,
  onAccountClick,
  onLocationClick,
  showSearch = true
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm" role="banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div
            className="flex items-center cursor-pointer"
            onClick={onHomeClick}
            role="link"
            tabIndex={0}
            aria-label="Deal.Post Home"
            onKeyDown={(e) => e.key === 'Enter' && onHomeClick()}
          >
            <div className="flex-shrink-0 flex items-center gap-2">
              <div className="bg-yellow-400 p-1.5 rounded-lg shadow-sm" aria-hidden="true">
                <MapPin size={20} className="text-gray-900" fill="currentColor" strokeWidth={2.5} />
              </div>
              <span className="font-bold text-xl md:text-2xl tracking-tight text-gray-900">
                Deal<span className="text-yellow-500">.</span>Post
              </span>
            </div>
          </div>

          {/* Location Selector (Desktop) */}
          <button
            onClick={onLocationClick}
            className="hidden md:flex items-center gap-1.5 ml-6 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-sm max-w-[200px]"
            title="Change Location"
          >
            <MapPin size={16} className="text-gray-500" />
            <div className="flex flex-col items-start">
              <span className="text-xs text-gray-500 leading-none">Location</span>
              <span className="font-medium text-gray-900 truncate w-full max-w-[140px] text-left">
                {location || 'Select Location'}
              </span>
            </div>
            <ChevronDown size={14} className="text-gray-400 ml-1" />
          </button>

          {/* Search Bar - Hidden on mobile, shown on md+ */}
          {showSearch && (
            <div className="hidden md:flex flex-1 max-w-lg mx-6 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                type="search"
                aria-label="Search for deals"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 sm:text-sm"
                placeholder="Search for deals..."
                onChange={(e) => onSearch(e.target.value)}
              />
            </div>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-4 ml-auto">
            <button
              onClick={onAiClick}
              aria-label="Ask AI Assistant"
              className="hidden lg:flex items-center gap-2 text-sm font-medium text-yellow-700 bg-yellow-50 px-3 py-1.5 rounded-full hover:bg-yellow-100 transition-colors"
            >
              <Sparkles size={16} aria-hidden="true" />
              Ask AI
            </button>

            {user ? (
              <>
                <button
                  onClick={onPostDealClick}
                  aria-label="Post a new deal"
                  className="hidden sm:flex items-center gap-2 bg-yellow-500 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-yellow-600 transition-all shadow-sm"
                >
                  <PlusCircle size={18} aria-hidden="true" />
                  Post Deal
                </button>

                <div
                  className="relative"
                  onMouseEnter={() => setIsUserMenuOpen(true)}
                  onMouseLeave={() => setIsUserMenuOpen(false)}
                >
                  <button
                    className="flex items-center gap-2 focus:outline-none"
                    aria-label={`User menu for ${user.name}`}
                    aria-haspopup="true"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  >
                    <div className="hidden lg:flex flex-col items-end mr-2">
                      <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider leading-none">Wallet Balance</span>
                      <span className="text-sm font-bold text-green-600 leading-none mt-1">₹{user.balance?.toFixed(2) || '0.00'}</span>
                    </div>
                    <img
                      src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}&background=EAB308&color=fff`}
                      alt=""
                      className="w-8 h-8 rounded-full border border-gray-200"
                    />
                  </button>
                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {isUserMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50 origin-top-right"
                        role="menu"
                      >
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                          <div className="mt-2 p-2 bg-green-50 rounded-lg flex justify-between items-center lg:hidden">
                            <span className="text-[10px] font-bold text-green-700 uppercase">Balance</span>
                            <span className="text-xs font-bold text-green-700">₹{user.balance?.toFixed(2) || '0.00'}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => { onAccountClick?.(); setIsUserMenuOpen(false); }}
                          role="menuitem"
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                          <Package size={16} /> My Orders
                        </button>
                        <button
                          onClick={onAdminClick}
                          role="menuitem"
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                          <LayoutDashboard size={16} /> Admin Dashboard
                        </button>
                        <button
                          onClick={onPostDealClick}
                          role="menuitem"
                          className="sm:hidden w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                          <PlusCircle size={16} /> Post Deal
                        </button>
                        <button
                          onClick={onLogoutClick}
                          role="menuitem"
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <LogOut size={16} /> Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <button
                onClick={onLoginClick}
                aria-label="Login to your account"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-yellow-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <User size={20} aria-hidden="true" />
                <span className="hidden sm:inline">Login</span>
              </button>
            )}

            <button
              onClick={onCartClick}
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative p-2 text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <ShoppingCart size={24} aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar & Location */}
        <div className="md:hidden pb-3 space-y-3">
          {showSearch && (
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-500" aria-hidden="true" />
              </div>
              <input
                type="search"
                aria-label="Search products"
                className="block w-full pl-10 pr-3 py-2 border border-gray-800 rounded-lg leading-5 bg-black placeholder-gray-500 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 text-sm text-white"
                placeholder="Search products..."
                onChange={(e) => onSearch(e.target.value)}
              />
            </div>
          )}
          <button
            onClick={onLocationClick}
            className="flex w-full items-center justify-between px-3 py-2 bg-white rounded-lg text-sm border border-gray-200 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-yellow-500" />
              <span className="text-gray-900 font-medium truncate">{location || 'Select Location'}</span>
            </div>
            <span className="text-xs text-yellow-600 font-medium">Change</span>
          </button>
        </div>
      </div>
    </header>
  );
};
