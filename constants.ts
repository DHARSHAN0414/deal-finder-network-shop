import { Product } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'm1',
    title: 'Apple iPhone 15 (128 GB) - Black',
    description: 'Dynamic Island, 48MP Main Camera, USB-C, and A16 Bionic chip.',
    price: 72999,
    originalPrice: 79900,
    rating: 4.8,
    reviews: 1240,
    category: 'Mobiles',
    brand: 'Apple',
    image: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=800',
    postedAt: new Date()
  },
  {
    id: 'm2',
    title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    description: 'Industry-leading noise cancellation, 30-hour battery life, crystal clear hands-free calling.',
    price: 26990,
    originalPrice: 34990,
    rating: 4.7,
    reviews: 856,
    category: 'Electronics & Appliances',
    brand: 'Sony',
    image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=800',
    postedAt: new Date()
  },
  {
    id: 'm3',
    title: 'Nike Air Jordan 1 Retro High OG',
    description: 'Classic style, premium leather, comfortable cushioning for all-day wear.',
    price: 16995,
    originalPrice: 18995,
    rating: 4.9,
    reviews: 432,
    category: 'Fashion',
    brand: 'Nike',
    image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&q=80&w=800',
    postedAt: new Date()
  },
  {
    id: 'm4',
    title: 'Samsung Galaxy S24 Ultra 5G AI Smartphone',
    description: 'Meet Galaxy S24 Ultra. The ultimate Galaxy Ultra with a new titanium exterior and a 6.8" flat display.',
    price: 129999,
    originalPrice: 134999,
    rating: 4.6,
    reviews: 320,
    category: 'Mobiles',
    brand: 'Samsung',
    image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&q=80&w=800',
    postedAt: new Date()
  },
  {
    id: 'm5',
    title: 'MacBook Air M2 Chip (13.6-inch)',
    description: 'Strikingly thin design, 13.6-inch Liquid Retina display, and supercharged by the M2 chip.',
    price: 99900,
    originalPrice: 114900,
    rating: 4.8,
    reviews: 560,
    category: 'Electronics & Appliances',
    brand: 'Apple',
    image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&q=80&w=800',
    postedAt: new Date()
  },
  {
    id: 'm6',
    title: 'Dyson V12 Detect Slim Absolute Vacuum',
    description: 'Powerful, lightweight cordless vacuum. Laser reveals microscopic dust.',
    price: 42900,
    originalPrice: 55900,
    rating: 4.7,
    reviews: 210,
    category: 'Electronics & Appliances',
    brand: 'Dyson',
    image: 'https://images.unsplash.com/photo-1558317374-a35186516d22?auto=format&fit=crop&q=80&w=800',
    postedAt: new Date()
  },
  {
    id: 'm7',
    title: 'PlayStation 5 Console (Slim)',
    description: 'The PS5 console unleashes new gaming possibilities that you never anticipated.',
    price: 49990,
    originalPrice: 54990,
    rating: 4.9,
    reviews: 2100,
    category: 'Electronics & Appliances',
    brand: 'Sony',
    image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&q=80&w=800',
    postedAt: new Date()
  },
  {
    id: 'm8',
    title: 'Adidas Ultraboost Light Running Shoes',
    description: 'Experience epic energy with the new Ultraboost Light, our lightest Ultraboost ever.',
    price: 11999,
    originalPrice: 15999,
    rating: 4.5,
    reviews: 180,
    category: 'Fashion',
    brand: 'Adidas',
    image: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?auto=format&fit=crop&q=80&w=800',
    postedAt: new Date()
  }
];

export const CATEGORIES = [
  'All',
  'Cars',
  'Properties',
  'Mobiles',
  'Bikes',
  'Jobs',
  'Electronics & Appliances',
  'Furniture',
  'Fashion',
  'Books, Sports & Hobbies',
  'Pets',
  'Commercial Vehicles & Spares',
  'Services'
];