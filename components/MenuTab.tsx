import React, { useState } from 'react';
import { 
  Sparkles, CreditCard, Smartphone, Tag, Shirt, Plane, Home, ShoppingBag, Zap, Tv, Armchair, Baby, Star, Play, Briefcase, ArrowDown, Search, Camera, Mic, QrCode, Package, RotateCcw, User, List
} from 'lucide-react';

const SIDEBAR_ITEMS = [
  { id: 'top-picks', label: 'Top Picks', icon: <Sparkles size={20} /> },
  { id: 'pay', label: 'Amazon Pay', icon: <CreditCard size={20} /> },
  { id: 'electronics', label: 'Mobiles & Electronics', icon: <Smartphone size={20} /> },
  { id: 'deals', label: 'Deals & Savings', icon: <Tag size={20} /> },
  { id: 'fashion', label: 'Fashion & Beauty', icon: <Shirt size={20} /> },
];

const GRID_ITEMS = [
  { id: 'travel', label: 'Travel', icon: <Plane size={24} />, color: 'bg-blue-100 text-blue-600' },
  { id: 'deals', label: 'Deals', icon: <Tag size={24} />, color: 'bg-red-100 text-red-600' },
  { id: 'home', label: 'Home', icon: <Home size={24} />, color: 'bg-orange-100 text-orange-600' },
  { id: 'everyday', label: 'Everyday Needs', icon: <ShoppingBag size={24} />, color: 'bg-green-100 text-green-600' },
  { id: 'bills', label: 'Bills and Recharges', icon: <Zap size={24} />, color: 'bg-yellow-100 text-yellow-600' },
  { id: 'beauty', label: 'Beauty', icon: <Sparkles size={24} />, color: 'bg-pink-100 text-pink-600' },
  { id: 'appliances', label: 'Appliances', icon: <Tv size={24} />, color: 'bg-purple-100 text-purple-600' },
  { id: 'furniture', label: 'Furniture', icon: <Armchair size={24} />, color: 'bg-indigo-100 text-indigo-600' },
  { id: 'kids', label: 'Kids & Toys', icon: <Baby size={24} />, color: 'bg-teal-100 text-teal-600' },
];

const EXPLORE_MORE = [
  { id: 'prime', label: 'Prime', icon: <Star size={24} />, color: 'bg-blue-500 text-white' },
  { id: 'video', label: 'Prime Video', icon: <Play size={24} />, color: 'bg-blue-600 text-white' },
  { id: 'business', label: 'Business', icon: <Briefcase size={24} />, color: 'bg-indigo-500 text-white' },
  { id: 'budget', label: 'Budget Picks', icon: <ArrowDown size={24} />, color: 'bg-purple-500 text-white' },
];

const BOTTOM_ACTIONS = [
  { id: 'orders', label: 'Orders', icon: <Package size={20} /> },
  { id: 'buy-again', label: 'Buy Again', icon: <RotateCcw size={20} /> },
  { id: 'account', label: 'Account', icon: <User size={20} /> },
  { id: 'lists', label: 'Lists', icon: <List size={20} /> },
];

export const MenuTab: React.FC = () => {
  const [activeSidebar, setActiveSidebar] = useState('top-picks');

  return (
    <div className="flex flex-col flex-1 bg-white pb-20">
      {/* Search Bar */}
      <div className="sticky top-0 z-10 bg-gradient-to-r from-teal-50 to-cyan-50 p-4 border-b border-gray-200">
        <div className="relative flex items-center bg-white rounded-lg shadow-sm border border-gray-300 px-3 py-2.5">
          <Search className="text-gray-500 mr-2" size={20} />
          <input 
            type="text" 
            placeholder="Search or ask a question..." 
            className="flex-1 bg-transparent outline-none text-sm placeholder-gray-500"
          />
          <div className="flex items-center gap-3 text-gray-600 pl-2 border-l border-gray-200 ml-2">
            <Camera size={20} />
            <Mic size={20} />
            <QrCode size={20} />
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-24 bg-white border-r border-gray-100 overflow-y-auto hide-scrollbar flex flex-col items-center py-4 gap-6">
          {SIDEBAR_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSidebar(item.id)}
              className={`flex flex-col items-center gap-2 text-center w-full px-1 transition-colors ${
                activeSidebar === item.id ? 'text-teal-600 font-medium' : 'text-gray-500'
              }`}
            >
              <div className={`p-3 rounded-full ${
                activeSidebar === item.id ? 'bg-teal-50 shadow-sm' : 'bg-gray-50'
              }`}>
                {item.icon}
              </div>
              <span className="text-[10px] leading-tight">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto bg-gray-50 p-4">
          {/* Grid Items */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {GRID_ITEMS.map((item) => (
              <button key={item.id} className="flex flex-col items-center gap-2 bg-white p-3 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${item.color}`}>
                  {item.icon}
                </div>
                <span className="text-xs font-medium text-center text-gray-700">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Explore More */}
          <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-900 mb-4 px-1">Explore More</h3>
            <div className="grid grid-cols-2 gap-3">
              {EXPLORE_MORE.map((item) => (
                <button key={item.id} className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm hover:shadow-md transition-shadow text-left">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${item.color}`}>
                    {item.icon}
                  </div>
                  <span className="text-xs font-medium text-gray-700">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="bg-white rounded-xl shadow-sm p-4 grid grid-cols-4 gap-2">
            {BOTTOM_ACTIONS.map((item) => (
              <button key={item.id} className="flex flex-col items-center gap-2 text-center">
                <div className="p-2 bg-gray-50 rounded-lg text-gray-600">
                  {item.icon}
                </div>
                <span className="text-[10px] font-medium text-gray-600">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
