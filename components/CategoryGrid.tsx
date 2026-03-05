import React from 'react';
import { Car, Building2, Smartphone, Briefcase, Shirt, Bike, Monitor, Truck, Armchair, Plus } from 'lucide-react';

const CATEGORY_ITEMS = [
  { id: 'Cars', label: 'Cars', icon: <Car size={28} className="text-gray-700" /> },
  { id: 'Properties', label: 'Properties', icon: <Building2 size={28} className="text-gray-700" /> },
  { id: 'Mobiles', label: 'Mobiles', icon: <Smartphone size={28} className="text-gray-700" /> },
  { id: 'Jobs', label: 'Jobs', icon: <Briefcase size={28} className="text-gray-700" /> },
  { id: 'Fashion', label: 'Fashion', icon: <Shirt size={28} className="text-gray-700" /> },
  { id: 'Bikes', label: 'Bikes', icon: <Bike size={28} className="text-gray-700" /> },
  { id: 'Electronics & Appliances', label: 'Electronics', icon: <Monitor size={28} className="text-gray-700" /> },
  { id: 'Commercial', label: 'Commercial', icon: <Truck size={28} className="text-gray-700" /> },
  { id: 'Furniture', label: 'Furniture', icon: <Armchair size={28} className="text-gray-700" /> },
  { id: 'Post', label: 'Post', icon: <Plus size={28} className="text-gray-700" /> },
];

interface CategoryGridProps {
  onCategorySelect: (category: string) => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({ onCategorySelect }) => {
  return (
    <section className="mb-8" aria-label="Categories">
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-y-6 gap-x-2">
        {CATEGORY_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => onCategorySelect(item.id)}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="w-14 h-14 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:border-yellow-400 transition-all">
              {item.icon}
            </div>
            <span className="text-xs font-medium text-gray-700 text-center">{item.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
};
