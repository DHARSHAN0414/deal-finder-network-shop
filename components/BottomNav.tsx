import React from 'react';
import { Home, MessageCircle, Plus, ShoppingBag, User } from 'lucide-react';
import { motion } from 'motion/react';

export type Tab = 'HOME' | 'CHATS' | 'POST' | 'MY_ADS' | 'ACCOUNT';

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  cartCount?: number; // Kept for compatibility but not used in this layout
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  return (
    <motion.div 
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe z-50 md:hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]"
    >
      <div className="flex justify-between items-end px-4 pb-2 pt-3">
        
        {/* Home */}
        <button
          onClick={() => onTabChange('HOME')}
          className={`flex flex-col items-center gap-1 min-w-[60px] ${activeTab === 'HOME' ? 'text-gray-900' : 'text-gray-500'}`}
        >
          <Home size={24} strokeWidth={activeTab === 'HOME' ? 2.5 : 2} fill={activeTab === 'HOME' ? "currentColor" : "none"} className={activeTab === 'HOME' ? "text-blue-900" : ""} />
          <span className={`text-[10px] font-medium ${activeTab === 'HOME' ? 'text-blue-900 font-bold' : ''}`}>Home</span>
        </button>

        {/* Chats */}
        <button
          onClick={() => onTabChange('CHATS')}
          className={`flex flex-col items-center gap-1 min-w-[60px] ${activeTab === 'CHATS' ? 'text-gray-900' : 'text-gray-500'}`}
        >
          <MessageCircle size={24} strokeWidth={activeTab === 'CHATS' ? 2.5 : 2} />
          <span className={`text-[10px] font-medium ${activeTab === 'CHATS' ? 'text-blue-900 font-bold' : ''}`}>Chats</span>
        </button>

        {/* POST (Center Button) */}
        <div className="relative -top-5">
          <button
            onClick={() => onTabChange('POST')}
            className="flex flex-col items-center justify-center w-16 h-16 rounded-full bg-white border-4 border-white shadow-lg relative z-10 group"
            aria-label="Post Ad"
          >
            <div className="w-full h-full rounded-full border-[3px] border-t-blue-500 border-r-teal-400 border-b-yellow-400 border-l-blue-500 flex items-center justify-center bg-white">
                <Plus size={32} className="text-gray-800 group-hover:scale-110 transition-transform" strokeWidth={3} />
            </div>
          </button>
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-gray-700 uppercase tracking-wide">Post</span>
        </div>

        {/* My Ads */}
        <button
          onClick={() => onTabChange('MY_ADS')}
          className={`flex flex-col items-center gap-1 min-w-[60px] ${activeTab === 'MY_ADS' ? 'text-gray-900' : 'text-gray-500'}`}
        >
          <ShoppingBag size={24} strokeWidth={activeTab === 'MY_ADS' ? 2.5 : 2} />
          <span className={`text-[10px] font-medium ${activeTab === 'MY_ADS' ? 'text-blue-900 font-bold' : ''}`}>My Ads</span>
        </button>

        {/* Account */}
        <button
          onClick={() => onTabChange('ACCOUNT')}
          className={`flex flex-col items-center gap-1 min-w-[60px] ${activeTab === 'ACCOUNT' ? 'text-gray-900' : 'text-gray-500'}`}
        >
          <User size={24} strokeWidth={activeTab === 'ACCOUNT' ? 2.5 : 2} />
          <span className={`text-[10px] font-medium ${activeTab === 'ACCOUNT' ? 'text-blue-900 font-bold' : ''}`}>Account</span>
        </button>

      </div>
    </motion.div>
  );
};
