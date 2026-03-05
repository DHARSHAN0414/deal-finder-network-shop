import React, { useState, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { AIChat } from './components/AIChat';
import { LoginModal } from './components/LoginModal';
import { PostDealModal } from './components/PostDealModal';
import { AdminDashboard } from './components/AdminDashboard';
import { LocationModal } from './components/LocationModal';
import { BottomNav, Tab } from './components/BottomNav';
import { MenuTab } from './components/MenuTab';
import { FlashDeals } from './components/FlashDeals';
import { CategoryGrid } from './components/CategoryGrid';
import { MOCK_PRODUCTS, CATEGORIES } from './constants';
import { Product, CartItem, User } from './types';
import { ShoppingCart, X, Trash2, ArrowRight, Sparkles, MapPin, Star, Filter, Search, PlusCircle, Map, Loader2, RefreshCw, IndianRupee } from 'lucide-react';
import { Button } from './components/Button';
import { searchProducts, fetchUserDeals, postNewDeal, getCityFromCoords } from './services/geminiService';
import { AuthPage } from './components/AuthPage';
import { ProductDetail } from './components/ProductDetail';
import { AccountPage } from './components/AccountPage';

import { motion, AnimatePresence } from 'motion/react';

const App: React.FC = () => {
  // Data State
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS); // Start with mock data for instant load
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter State
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [activeBrand, setActiveBrand] = useState<string>('All');
  const [radius, setRadius] = useState<number>(25);

  // App State
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [view, setView] = useState<'HOME' | 'ADMIN' | 'AUTH' | 'PRODUCT_DETAIL' | 'ACCOUNT'>('HOME');
  const [activeTab, setActiveTab] = useState<Tab>('HOME');
  const [error, setError] = useState<string | null>(null);

  // User & Auth State
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Location State
  const [location, setLocation] = useState<string>('');
  const [locationCoords, setLocationCoords] = useState<{ lat: number, lng: number } | undefined>(undefined);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(true);

  // UI State
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isPostDealOpen, setIsPostDealOpen] = useState(false);
  const [initialAiInput, setInitialAiInput] = useState('');
  const [heroInput, setHeroInput] = useState('');

  // Edit State for Admin
  const [productToEdit, setProductToEdit] = useState<Product | undefined>(undefined);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Check for existing session
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Auto-fetch location when user logs in
  useEffect(() => {
    if (user && !location) {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            const city = await getCityFromCoords(latitude, longitude);
            setLocation(city);
            setLocationCoords({ lat: latitude, lng: longitude });
            setIsLocationModalOpen(false);
          },
          (error) => {
            console.warn("Auto-location failed or denied:", error.message);
          },
          { timeout: 10000 }
        );
      }
    }
  }, [user, location]);

  useEffect(() => {
    const loadDeals = async () => {
      try {
        const userDeals = await fetchUserDeals();
        if (userDeals.length > 0) {
          setProducts(prev => [...userDeals, ...prev]);
        }
      } catch (err) {
        console.error("Failed to load user deals");
      }
    };
    loadDeals();
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isCartOpen) setIsCartOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isCartOpen]);

  const handleLocationSelect = (loc: string, coords?: { lat: number; lng: number }) => {
    setLocation(loc);
    if (coords) setLocationCoords(coords);
    setIsLocationModalOpen(false);

    // Trigger initial search after location is set
    // Optimized: Don't trigger a blocking search on load if we have mock data.
    // Only search if the user explicitly asks or if we want to refresh "Trending" in background.
    // handleSearch('Trending deals', loc); 
  };

  const handleTabChange = (tab: Tab) => {
    if (tab === 'POST') {
      openPostDeal();
      return;
    }
    // For now, map new tabs to existing functionality or placeholders
    if (tab === 'CHATS') {
      // Placeholder for Chats
      console.log('Chats clicked');
      setActiveTab(tab);
      return;
    }
    if (tab === 'MY_ADS') {
      // Map to Cart for now, or create new view
      setIsCartOpen(true);
      return;
    }
    if (tab === 'ACCOUNT') {
      if (!user) setView('AUTH');
      else setView('ACCOUNT');
      return;
    }

    setActiveTab(tab);
    if (tab === 'HOME') {
      setView('HOME');
    }
  };

  // Filter products based on category, price and brand
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
      const matchesBrand = activeBrand === 'All' || product.brand === activeBrand;

      const price = product.price;
      const min = minPrice !== '' ? parseFloat(minPrice) : 0;
      const max = maxPrice !== '' ? parseFloat(maxPrice) : Infinity;
      const matchesPrice = price >= min && price <= max;

      return matchesCategory && matchesBrand && matchesPrice;
    });
  }, [activeCategory, activeBrand, products, minPrice, maxPrice]);

  // Extract unique brands from current products
  const brands = useMemo(() => {
    const uniqueBrands = new Set(products.map(p => p.brand).filter(Boolean));
    return ['All', ...Array.from(uniqueBrands as Set<string>)];
  }, [products]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleLogin = (user: User, token: string) => {
    setUser(user);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setView('HOME');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setView('AUTH');
  };

  const handlePostDeal = async (productData: Partial<Product>) => {
    if (!user) return;

    if (productData.id) {
      // Edit mode (Backend update can be added here)
      setProducts(prev => prev.map(p => p.id === productData.id ? { ...p, ...productData } as Product : p));
    } else {
      // Create mode
      const newProductData = {
        ...productData,
        sellerId: user.id,
      };

      const savedProduct = await postNewDeal(newProductData);
      if (savedProduct) {
        setProducts(prev => [savedProduct, ...prev]);
      }
    }

    setIsPostDealOpen(false);
    setProductToEdit(undefined);
  };

  const handleDeleteProduct = (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleEditProduct = (product: Product) => {
    setProductToEdit(product);
    setIsPostDealOpen(true);
  };

  const handleSearch = async (query: string, locationOverride?: string) => {
    if (!query.trim()) return;

    const searchLocation = locationOverride || location;

    setIsLoading(true);
    setError(null);
    setSearchQuery(query);
    setHasSearched(true);
    // Reset filters on new search
    setMinPrice('');
    setMaxPrice('');
    setActiveBrand('All');

    try {
      // Pass the location to the search service
      const results = await searchProducts(query, searchLocation);
      if (results.length === 0) {
        setError(`We couldn't find any deals for "${query}" ${searchLocation ? `in ${searchLocation}` : ''}.`);
      } else {
        setProducts(results);
      }
    } catch (error) {
      console.error("Search failed", error);
      setError("Failed to load products. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleBuyNow = (product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
    setIsCartOpen(true);
  };

  const openPostDeal = () => {
    if (user) {
      setProductToEdit(undefined);
      setIsPostDealOpen(true);
    } else {
      setView('AUTH');
    }
  };

  if (view === 'AUTH') {
    return <AuthPage onLogin={handleLogin} onBack={() => setView('HOME')} />;
  }

  if (view === 'PRODUCT_DETAIL' && selectedProduct) {
    return (
      <ProductDetail
        product={selectedProduct}
        onAddToCart={addToCart}
        onBuyNow={(p, q) => handleBuyNow(p, q)}
        onBack={() => {
          setSelectedProduct(null);
          setView('HOME');
        }}
      />
    );
  }

  if (view === 'ACCOUNT' && user) {
    return (
      <AccountPage
        user={user}
        onLogout={handleLogout}
        onBack={() => setView('HOME')}
      />
    );
  }

  if (view === 'ADMIN' && user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header
          cartCount={cartCount}
          user={user}
          location={location}
          onCartClick={() => setIsCartOpen(true)}
          onSearch={(q) => handleSearch(q)}
          onHomeClick={() => setView('HOME')}
          onAiClick={() => setIsChatOpen(!isChatOpen)}
          onLoginClick={() => setIsLoginOpen(true)}
          onPostDealClick={openPostDeal}
          onLogoutClick={handleLogout}
          onAdminClick={() => setView('ADMIN')}
          onLocationClick={() => setIsLocationModalOpen(true)}
        />
        <AdminDashboard
          products={products}
          onBack={() => setView('HOME')}
          onEdit={handleEditProduct}
          onDelete={handleDeleteProduct}
          onCreate={openPostDeal}
        />
        <PostDealModal
          isOpen={isPostDealOpen}
          onClose={() => { setIsPostDealOpen(false); setProductToEdit(undefined); }}
          onSubmit={handlePostDeal}
          initialData={productToEdit}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col selection:bg-yellow-200 pb-16 md:pb-0">
      <Header
        cartCount={cartCount}
        user={user}
        location={location}
        onCartClick={() => setIsCartOpen(true)}
        onSearch={(q) => handleSearch(q)}
        onHomeClick={() => {
          setActiveCategory('All');
          handleSearch('Trending deals');
          setActiveTab('HOME');
        }}
        onAiClick={() => setIsChatOpen(!isChatOpen)}
        onLoginClick={() => setIsLoginOpen(true)}
        onPostDealClick={openPostDeal}
        onLogoutClick={handleLogout}
        onAdminClick={() => setView('ADMIN')}
        onAccountClick={() => {
          if (user) setView('ACCOUNT');
          else setView('AUTH');
        }}
        onLocationClick={() => setIsLocationModalOpen(true)}
        showSearch={activeTab !== 'HOME'}
      />

      {activeTab === 'MENU' ? (
        <MenuTab />
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8" role="main">

          {/* Flash Deals Section */}
          <FlashDeals />

          {/* Category Grid (Replaces Search & Scroll) */}
          <CategoryGrid onCategorySelect={(cat) => {
            if (cat === 'Post') {
              openPostDeal();
              return;
            }
            setActiveCategory(cat);
            handleSearch(`${cat} deals`);
          }} />

          {/* ─── Unified Search Bar: "Search deals or ask AI" ─── */}
          <section className="mb-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const q = heroInput.trim();
                if (!q) return;
                // Simple intent detection: if the query looks like a question, open AI chat
                const isAiQuestion = /^(how|what|why|which|where|who|can you|tell me|help me|suggest|recommend|compare|should i|is it|find me)/i.test(q);
                if (isAiQuestion) {
                  setInitialAiInput(q);
                  setIsChatOpen(true);
                } else {
                  handleSearch(q);
                }
                setHeroInput('');
              }}
              className="relative group"
            >
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 group-focus-within:text-yellow-500 transition-colors" />
              </div>
              <input
                type="text"
                value={heroInput}
                onChange={(e) => setHeroInput(e.target.value)}
                placeholder={'Search deals or ask AI... e.g. "iPhones under 50k" or "suggest a good laptop"'}
                className="block w-full pl-12 pr-28 py-4 border-2 border-gray-200 rounded-2xl text-base bg-white placeholder-gray-400 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 transition-all shadow-sm"
                aria-label="Search deals or ask AI"
              />
              <button
                type="submit"
                className="absolute inset-y-2 right-2 px-5 bg-yellow-500 text-white font-semibold rounded-xl hover:bg-yellow-600 transition-colors flex items-center gap-2 text-sm shadow-sm"
              >
                <Sparkles size={16} />
                Search
              </button>
            </form>
            <p className="text-xs text-gray-400 mt-2 ml-1">
              💡 Tip: Start with <span className="font-medium text-gray-500">"suggest"</span>, <span className="font-medium text-gray-500">"compare"</span>, or <span className="font-medium text-gray-500">"find me"</span> to activate AI mode.
            </p>
          </section>

          {/* Filters Section */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6 animate-fade-in">
            {/* Price Filter */}
            <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex-1">
              <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Filter size={16} className="text-yellow-600" /> Price Range:
              </span>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-24 pl-6 pr-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-colors"
                    min="0"
                  />
                </div>
                <span className="text-gray-400">-</span>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-24 pl-6 pr-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-colors"
                    min="0"
                  />
                </div>
              </div>
              {(minPrice || maxPrice) && (
                <button
                  onClick={() => { setMinPrice(''); setMaxPrice(''); }}
                  className="text-xs text-red-500 hover:text-red-700 font-medium ml-2 px-2 py-1 bg-red-50 rounded-md hover:bg-red-100 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Brand Filter */}
            <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex-1">
              <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Star size={16} className="text-yellow-600" /> Brand:
              </span>
              <div className="flex overflow-x-auto gap-2 scrollbar-hide max-w-full">
                {brands.map(brand => (
                  <button
                    key={brand}
                    onClick={() => setActiveBrand(brand)}
                    className={`
                      px-3 py-1 rounded-lg whitespace-nowrap text-xs font-medium transition-all
                      ${activeBrand === brand
                        ? 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'}
                    `}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ─── Radius Slider ─── */}
          <div className="mb-6 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <MapPin size={16} className="text-yellow-600" /> Search Radius
              </span>
              <span className="text-sm font-bold text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full">
                {radius} km
              </span>
            </div>
            <div className="relative">
              <input
                type="range"
                min="1"
                max="100"
                step="1"
                value={radius}
                onChange={(e) => setRadius(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-yellow-500 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-yellow-500 [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-yellow-500 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer"
                aria-label="Search radius in kilometers"
                style={{
                  background: `linear-gradient(to right, #EAB308 0%, #EAB308 ${radius}%, #e5e7eb ${radius}%, #e5e7eb 100%)`
                }}
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-1 px-1">
                <span>1 km</span>
                <span>25 km</span>
                <span>50 km</span>
                <span>75 km</span>
                <span>100 km</span>
              </div>
            </div>
          </div>

          {/* Hero Banner - Only show on 'All' and initially */}
          {activeCategory === 'All' && !hasSearched && products.length > 0 && (
            <section className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-gray-900 to-gray-800 text-white mb-10 shadow-xl" aria-label="Introduction">
              <div className="absolute inset-0 bg-black/20"></div>
              <div className="relative z-10 p-8 md:p-12 max-w-2xl">
                <span className="inline-block px-3 py-1 bg-yellow-500/20 border border-yellow-500/30 rounded-full text-yellow-300 text-xs font-semibold tracking-wider uppercase mb-4">
                  Deal.Post Exclusive
                </span>
                <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight leading-tight">
                  Supercharge your <br /> shopping with AI.
                </h1>
                <p className="text-gray-300 text-lg mb-8 max-w-lg">
                  We search Google Shopping in real-time to find you the absolute best prices and deals in {location || 'your area'}.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button size="lg" onClick={() => setIsChatOpen(true)} aria-label="Open AI Assistant">
                    Try AI Assistant
                  </Button>
                </div>
              </div>
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" aria-hidden="true"></div>
              <div className="absolute -bottom-24 -right-12 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" aria-hidden="true"></div>
            </section>
          )}

          {/* Product Grid */}
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <Loader2 className="h-10 w-10 text-yellow-500 animate-spin mb-4" />
              <p className="text-gray-500">
                Finding deals {location ? `in ${location}` : ''}...
              </p>
            </div>
          ) : error ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="bg-red-50 p-4 rounded-full mb-4">
                <X className="h-8 w-8 text-red-500" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Oops! Something went wrong</h3>
              <p className="text-gray-500 mb-6 max-w-md">{error}</p>
              <Button onClick={() => handleSearch('Trending deals')} variant="outline" className="gap-2">
                <RefreshCw size={16} /> Try Again
              </Button>
            </div>
          ) : (
            <div
              className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6"
              role="region"
              aria-label="Product results"
            >
              {filteredProducts.length > 0 ? (
                filteredProducts.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={addToCart}
                    onBuyNow={(p) => handleBuyNow(p, 1)}
                    onProductClick={(p) => {
                      setSelectedProduct(p);
                      setView('PRODUCT_DETAIL');
                      window.scrollTo(0, 0);
                    }}
                  />
                ))
              ) : (
                !isLoading && (
                  <div className="col-span-full text-center py-20 flex flex-col items-center" role="status">
                    <div className="bg-gray-100 p-6 rounded-full mb-4 text-gray-300" aria-hidden="true">
                      <Search size={40} />
                    </div>
                    <p className="text-gray-500 text-lg font-medium">No results found.</p>
                    <p className="text-gray-400 text-sm mt-1">Try adjusting your price filter or search terms.</p>
                  </div>
                )
              )}
            </div>
          )}

          {/* Scroll Dots Indicator - Moved to bottom */}
          <div className="flex justify-center gap-1.5 mt-8 mb-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${i === 0 ? 'w-4 bg-yellow-500' : 'w-1.5 bg-gray-300'}`}
              />
            ))}
          </div>
        </main>
      )}

      {/* Cart Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => setIsCartOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
              role="dialog"
              aria-modal="true"
              aria-labelledby="cart-sidebar-title"
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <h2 id="cart-sidebar-title" className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <ShoppingCart className="text-yellow-600" size={20} aria-hidden="true" />
                  Your Cart ({cartCount})
                </h2>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-600"
                  aria-label="Close shopping cart"
                >
                  <X size={24} aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4" role="list">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500" role="status">
                    <ShoppingCart size={48} className="mb-4 opacity-10" aria-hidden="true" />
                    <p className="font-medium">Your cart is empty</p>
                    <p className="text-sm text-gray-400 mt-1">Add items to get started</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.id} className="flex gap-4 p-3 bg-gray-50 rounded-xl" role="listitem">
                      <img src={item.image} alt="" className="w-16 h-16 object-cover rounded-lg bg-white" />
                      <div className="flex-1">
                        <h3 className="text-sm font-medium text-gray-900 line-clamp-1">{item.title}</h3>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2 text-sm">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="w-6 h-6 flex items-center justify-center rounded bg-gray-200 hover:bg-yellow-100 font-bold"
                              aria-label={`Decrease quantity for ${item.title}`}
                            >
                              -
                            </button>
                            <span className="w-6 text-center font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="w-6 h-6 flex items-center justify-center rounded bg-gray-200 hover:bg-yellow-100 font-bold"
                              aria-label={`Increase quantity for ${item.title}`}
                            >
                              +
                            </button>
                          </div>
                          <span className="font-bold text-gray-900">
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-400 hover:text-red-500 self-start mt-1"
                        aria-label={`Remove ${item.title} from cart`}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  ))
                )}
              </div>
              {cart.length > 0 && (
                <div className="p-5 border-t border-gray-100 bg-white space-y-4">
                  {/* Escrow Trust Badge */}
                  <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl border border-green-100">
                    <div className="p-1.5 bg-green-100 rounded-lg">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-600"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-green-700">Secured by Escrow</p>
                      <p className="text-[10px] text-green-600">Payment held safely until delivery is confirmed</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>Subtotal ({cartCount} items)</span>
                      <span>₹{cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>Escrow Fee</span>
                      <span className="text-green-600 font-medium">Free</span>
                    </div>
                    <div className="h-px bg-gray-100 my-2" />
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 font-medium">Total</span>
                      <span className="text-2xl font-bold text-gray-900">
                        ₹{cartTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <Button
                    className="w-full py-3 text-base font-bold"
                    onClick={async () => {
                      const token = localStorage.getItem('token');
                      if (!token) {
                        setIsCartOpen(false);
                        setView('AUTH');
                        return;
                      }
                      // Process checkout via escrow for each cart item
                      try {
                        const { createEscrowOrder } = await import('./services/geminiService');
                        for (const item of cart) {
                          await createEscrowOrder(item.id, {
                            title: item.title,
                            price: item.price * item.quantity,
                            image: item.image,
                          });
                        }
                        alert(`✅ Checkout Successful!\n\n${cart.length} item(s) totalling ₹${cartTotal.toFixed(2)} placed into Escrow.\n\nYour payment is held securely until you confirm delivery.\nGo to Account → Purchases to track your orders.`);
                        setCart([]);
                        setIsCartOpen(false);
                      } catch (err: any) {
                        alert(`Checkout failed: ${err.message}\n\nPlease try logging in again.`);
                      }
                    }}
                  >
                    Secure Checkout <ArrowRight size={18} className="ml-2" />
                  </Button>
                  <p className="text-[10px] text-center text-gray-400">
                    By checking out you agree to our Terms of Service
                  </p>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* FAB AI Assistant Button - Hidden on mobile when BottomNav is visible */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          aria-label="Open AI Assistant chat"
          className="hidden md:flex fixed bottom-6 right-6 p-4 bg-yellow-500 text-white rounded-full shadow-lg hover:scale-110 transition-transform z-40 items-center gap-2"
        >
          <Sparkles size={24} aria-hidden="true" />
          <span className="hidden md:inline font-medium pr-1">Ask AI</span>
        </button>
      )}

      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} cartCount={cartCount} />

      <AIChat
        isOpen={isChatOpen}
        onClose={() => { setIsChatOpen(false); setInitialAiInput(''); }}
        initialInput={initialAiInput}
      />
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} onLogin={handleLogin} />
      <PostDealModal
        isOpen={isPostDealOpen}
        onClose={() => { setIsPostDealOpen(false); setProductToEdit(undefined); }}
        onSubmit={handlePostDeal}
        initialData={productToEdit}
      />

      {/* Location Modal - Forces selection on load */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onLocationSelect={handleLocationSelect}
      />
    </div>
  );
};

export default App;