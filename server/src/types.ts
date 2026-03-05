export interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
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
    sellerId?: string;
    postedAt?: Date;
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
    image?: string;
    isError?: boolean;
}
