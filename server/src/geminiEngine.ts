import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, Product } from './types.js';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

const SYSTEM_INSTRUCTION = `
You are the "Deal.Post AI", an intelligent shopping assistant for a store called "Deal.Post".

Your Goal:
1. Help users find products based on their needs.
2. Use Google Search to find real-time prices, comparisons, and products.
3. Keep responses concise, friendly, and focused on sales.
`;

const MOCK_FALLBACK_PRODUCTS: Product[] = [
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
        image: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=800'
    },
    {
        id: 'm2',
        title: 'Sony WH-1000XM5 Wireless Headphones',
        description: 'Industry-leading noise cancellation, 30-hour battery life.',
        price: 26990,
        originalPrice: 34990,
        rating: 4.7,
        reviews: 856,
        category: 'Electronics & Appliances',
        brand: 'Sony',
        image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=800'
    },
    {
        id: 'm3',
        title: 'Nike Air Jordan 1 Retro High OG',
        description: 'Classic style, premium leather, comfortable cushioning.',
        price: 16995,
        originalPrice: 18995,
        rating: 4.9,
        reviews: 432,
        category: 'Fashion',
        brand: 'Nike',
        image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&q=80&w=800'
    },
    {
        id: 'm4',
        title: 'Samsung Galaxy S24 Ultra 5G',
        description: 'Titanium exterior and a 6.8" flat display.',
        price: 129999,
        originalPrice: 134999,
        rating: 4.6,
        reviews: 320,
        category: 'Mobiles',
        brand: 'Samsung',
        image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&q=80&w=800'
    }
];

export const sendMessageToGemini = async (
    history: ChatMessage[],
    newMessage: string,
    image?: string,
    location?: { lat: number; lng: number }
): Promise<{ text: string; groundingChunks?: any[] }> => {
    try {
        let model = 'gemini-2.5-flash';
        let tools: any[] = [{ googleSearch: {} }];

        const lowerMsg = newMessage.toLowerCase();
        const isLocationQuery = /where|near|location|store|shop|map/i.test(lowerMsg);

        if (isLocationQuery) {
            // Maps tool if available
            // tools = [{ googleMaps: {} }];
        }

        const contents = {
            parts: [{ text: `System: ${SYSTEM_INSTRUCTION}\n\nHistory:\n${history.map(h => `${h.role}: ${h.text}`).join('\n')}\nUser: ${newMessage}` }]
        };

        if (image) {
            contents.parts.unshift({
                inlineData: {
                    mimeType: "image/jpeg",
                    data: image
                }
            } as any);
        }

        if (!apiKey || apiKey.includes("your_gemini_api_key")) {
            return {
                text: "Thank you for contacting Deal.Post AI. Currently, I'm in basic mode. You can search products using the categories above or ask me about our secure Escrow system! (Add your Gemini API Key in .env to unlock full AI powers)."
            };
        }

        const response = await ai.models.generateContent({
            model: model,
            contents: [contents],
            config: {
                tools: tools,
            } as any
        });

        return {
            text: response.text || "I'm having trouble thinking right now.",
        };

    } catch (error) {
        console.error("Gemini Engine Error:", error);
        throw error;
    }
};

export const searchProductsWithAI = async (query: string, location?: string): Promise<Product[]> => {
    try {
        const locationContext = location ? `available to buy in or near ${location}` : 'available online';

        if (!apiKey || apiKey.includes("your_gemini_api_key")) {
            const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 2);
            return MOCK_FALLBACK_PRODUCTS.filter(p => {
                const searchStr = `${p.category || ''} ${p.title} ${p.brand || ''}`.toLowerCase();
                return queryWords.length === 0 || queryWords.some(word => searchStr.includes(word));
            });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{
                parts: [{
                    text: `Find 8 real commercial products for sale matching "${query}" that are ${locationContext}.
          Return them as a JSON list.
          Ensure prices are in INR (₹) if possible.
          Include fields: id, title, description, price, originalPrice, rating, reviews, category, brand, image.`
                }]
            }],
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            title: { type: Type.STRING },
                            description: { type: Type.STRING },
                            price: { type: Type.NUMBER },
                            originalPrice: { type: Type.NUMBER },
                            rating: { type: Type.NUMBER },
                            reviews: { type: Type.NUMBER },
                            category: { type: Type.STRING },
                            brand: { type: Type.STRING },
                            image: { type: Type.STRING },
                        },
                        required: ["id", "title", "price", "description", "brand"],
                    },
                } as any,
            },
        });

        if (response.text) {
            const data = JSON.parse(response.text);
            return data.map((item: any, index: number) => ({
                ...item,
                id: item.id || `gen-${index}-${Date.now()}`,
                image: item.image || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop`,
                rating: item.rating || 4.5,
                reviews: item.reviews || Math.floor(Math.random() * 100),
                brand: item.brand || "Generic",
                originalPrice: item.originalPrice || (item.price * 1.2)
            }));
        }
        return [];
    } catch (error) {
        console.error("Product Search Engine Error:", error);
        // Fallback on error too
        const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 2);
        return MOCK_FALLBACK_PRODUCTS.filter(p => {
            const searchStr = `${p.category || ''} ${p.title} ${p.brand || ''}`.toLowerCase();
            return queryWords.length === 0 || queryWords.some(word => searchStr.includes(word));
        });
    }
};

// Force restart to pick up latest .env key
