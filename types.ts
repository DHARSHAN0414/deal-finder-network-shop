export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  balance?: number;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  category: string;
  brand?: string;
  image: string;
  sellerId?: string; // To identify user-posted deals
  postedAt?: Date;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64 string for user uploaded images
  isError?: boolean;
}

export type ViewState = 'HOME' | 'CART' | 'PRODUCT_DETAILS';