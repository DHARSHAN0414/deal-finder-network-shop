import React, { useRef } from 'react';
import { ArrowRight, Zap, Timer, ChevronLeft, ChevronRight } from 'lucide-react';

const FLASH_DEALS = [
  {
    id: 1,
    title: "iPhone 15 Pro",
    discount: "15% OFF",
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&q=80&w=400",
    color: "from-purple-600 to-blue-600",
    timeLeft: "2h 15m"
  },
  {
    id: 2,
    title: "Nike Air Max",
    discount: "40% OFF",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400",
    color: "from-orange-500 to-red-500",
    timeLeft: "4h 30m"
  },
  {
    id: 3,
    title: "Sony WH-1000XM5",
    discount: "25% OFF",
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=400",
    color: "from-gray-700 to-black",
    timeLeft: "1h 45m"
  },
  {
    id: 4,
    title: "Samsung S24 Ultra",
    discount: "Flat ₹10,000 OFF",
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&q=80&w=400",
    color: "from-yellow-500 to-orange-500",
    timeLeft: "5h 00m"
  }
];

export const FlashDeals: React.FC = () => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300; // Approximate width of one card + gap
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section className="mb-6 animate-fade-in relative" aria-label="Flash Deals">
      <div className="flex items-center justify-between mb-3 px-1">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Zap className="text-yellow-500 fill-yellow-500" size={20} />
          Top Deals For You
        </h2>
        <button className="text-sm text-yellow-600 font-medium flex items-center gap-1 hover:text-yellow-700">
          View All <ArrowRight size={16} />
        </button>
      </div>
      
      <div className="relative group">
        {/* Left Arrow */}
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white/60 hover:bg-white/90 text-gray-800 p-2 rounded-r-xl shadow-md backdrop-blur-sm transition-all opacity-60 hover:opacity-100"
          aria-label="Scroll left"
        >
          <ChevronLeft size={24} />
        </button>

        <div 
          ref={scrollContainerRef}
          className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0 scroll-smooth"
        >
          {FLASH_DEALS.map((deal) => (
            <div 
              key={deal.id}
              className="relative flex-shrink-0 w-72 h-40 rounded-2xl overflow-hidden shadow-md group/card cursor-pointer hover:shadow-lg transition-shadow"
            >
              {/* Background Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-r ${deal.color} opacity-90`}></div>
              
              {/* Content */}
              <div className="absolute inset-0 p-5 flex items-center justify-between z-10">
                <div className="flex flex-col h-full justify-center text-white">
                  <div className="flex items-center gap-1 text-xs font-medium bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full w-fit mb-2">
                    <Timer size={12} /> {deal.timeLeft}
                  </div>
                  <h3 className="font-bold text-xl leading-tight mb-1">{deal.title}</h3>
                  <p className="font-extrabold text-yellow-300 text-lg">{deal.discount}</p>
                  <button className="mt-auto text-xs font-bold bg-white text-gray-900 px-3 py-1.5 rounded-full w-fit hover:bg-gray-100 transition-colors">
                    Grab Deal
                  </button>
                </div>
                
                {/* Image */}
                <div className="w-28 h-28 rounded-xl overflow-hidden border-2 border-white/20 shadow-lg transform group-hover/card:scale-105 transition-transform duration-300 bg-white">
                  <img 
                    src={deal.image} 
                    alt={deal.title} 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              
              {/* Decorative Circles */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
              <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-black/10 rounded-full blur-xl"></div>
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white/60 hover:bg-white/90 text-gray-800 p-2 rounded-l-xl shadow-md backdrop-blur-sm transition-all opacity-60 hover:opacity-100"
          aria-label="Scroll right"
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </section>
  );
};
