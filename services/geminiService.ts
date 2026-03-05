import { ChatMessage, Product } from '../types';

const API_BASE_URL = '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const sendMessageToGemini = async (
  history: ChatMessage[],
  newMessage: string,
  image?: string,
  location?: { lat: number; lng: number }
): Promise<{ text: string; groundingChunks?: any[] }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ history, message: newMessage, image, location })
    });

    if (!response.ok) throw new Error('Backend error');
    return await response.json();

  } catch (error) {
    console.error("Gemini API Error (via Backend):", error);
    return { text: "Sorry, I'm having trouble connecting to the deal network." };
  }
};

export const searchProducts = async (query: string, location?: string): Promise<Product[]> => {
  try {
    const url = new URL(`${API_BASE_URL}/products/search`);
    url.searchParams.append('q', query);
    if (location) url.searchParams.append('location', location);

    const response = await fetch(url.toString());
    if (!response.ok) throw new Error('Search failed');
    return await response.json();
  } catch (error) {
    console.error("Product Search Error:", error);
    return [];
  }
};

export const fetchUserDeals = async (): Promise<Product[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/deals`);
    if (!response.ok) throw new Error('Fetch deals failed');
    return await response.json();
  } catch (error) {
    console.error("Fetch Deals Error:", error);
    return [];
  }
};

export const postNewDeal = async (deal: Partial<Product>): Promise<Product | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/deals`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(deal)
    });
    if (!response.ok) throw new Error('Post deal failed');
    return await response.json();
  } catch (error) {
    console.error("Post Deal Error:", error);
    return null;
  }
};

// Escrow Services
export const createEscrowOrder = async (dealId: string, productInfo?: { title: string; price: number; image?: string }) => {
  const response = await fetch(`${API_BASE_URL}/escrow/order`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ dealId, productInfo })
  });
  return response.json();
};

export const payToEscrow = async (orderId: string) => {
  const response = await fetch(`${API_BASE_URL}/escrow/pay`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ orderId })
  });
  return response.json();
};

export const releaseFunds = async (orderId: string) => {
  const response = await fetch(`${API_BASE_URL}/escrow/release`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ orderId })
  });
  return response.json();
};

export const getMyOrders = async () => {
  const response = await fetch(`${API_BASE_URL}/escrow/my-orders`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

// Simplified placeholders for maps/geocoding
export const findNearbyPlaces = async (query: string, lat: number, lng: number) => {
  return "Nearby locations feature is currently updating...";
};

export const getCityFromCoords = async (lat: number, lng: number): Promise<string> => {
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`, {
      headers: {
        'Accept-Language': 'en-US,en;q=0.9',
      }
    });
    const data = await response.json();
    if (data && data.address) {
      return data.address.city || data.address.town || data.address.village || data.address.county || data.address.state || "Current Location";
    }
  } catch (e) {
    console.error("Failed to geocode", e);
  }
  return "Current Location";
};
