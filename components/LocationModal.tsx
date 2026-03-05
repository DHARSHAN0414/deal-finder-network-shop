import React, { useState } from 'react';
import { MapPin, Navigation, Search, Loader2 } from 'lucide-react';
import { Button } from './Button';
import { getCityFromCoords } from '../services/geminiService';

interface LocationModalProps {
  isOpen: boolean;
  onLocationSelect: (location: string, coords?: { lat: number; lng: number }) => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({ isOpen, onLocationSelect }) => {
  const [manualLocation, setManualLocation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleUseCurrentLocation = () => {
    setIsLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      setIsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Use Gemini to get a friendly name for the coordinates
          const cityName = await getCityFromCoords(latitude, longitude);
          onLocationSelect(cityName, { lat: latitude, lng: longitude });
        } catch (err) {
          onLocationSelect(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`, { lat: latitude, lng: longitude });
        } finally {
          setIsLoading(false);
        }
      },
      (err) => {
        console.error(err);
        setError('Unable to retrieve your location. Please enter it manually.');
        setIsLoading(false);
      }
    );
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualLocation.trim()) {
      onLocationSelect(manualLocation);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-title"
    >
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scale-up">
        <div className="p-6 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-8 h-8 text-yellow-600" />
          </div>
          <h2 id="location-title" className="text-2xl font-bold text-gray-900 mb-2">Select your Location</h2>
          <p className="text-gray-500 mb-8">
            To show you the best deals and delivery options nearby, we need to know where you are.
          </p>

          <div className="space-y-4">
            <Button 
              onClick={handleUseCurrentLocation} 
              className="w-full flex items-center justify-center gap-2 py-3"
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Navigation size={20} />}
              {isLoading ? 'Detecting...' : 'Use Current Location'}
            </Button>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">OR</span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <form onSubmit={handleManualSubmit} className="relative">
              <input
                type="text"
                value={manualLocation}
                onChange={(e) => setManualLocation(e.target.value)}
                placeholder="Enter city, state or pincode"
                className="block w-full pl-4 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-yellow-500 focus:border-yellow-500 transition-all"
              />
              <button 
                type="submit"
                className="absolute right-2 top-2 p-1.5 bg-gray-100 hover:bg-yellow-100 text-gray-600 hover:text-yellow-700 rounded-lg transition-colors"
                disabled={!manualLocation.trim()}
              >
                <Search size={20} />
              </button>
            </form>

            {error && (
              <p className="text-sm text-red-500 bg-red-50 p-2 rounded-lg">{error}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
