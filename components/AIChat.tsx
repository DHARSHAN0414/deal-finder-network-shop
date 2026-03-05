import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Image as ImageIcon, Loader2, Sparkles, ShoppingBag } from 'lucide-react';
import { ChatMessage } from '../types';
import { sendMessageToGemini } from '../services/geminiService';

interface AIChatProps {
  isOpen: boolean;
  onClose: () => void;
  initialInput?: string;
}

export const AIChat: React.FC<AIChatProps> = ({ isOpen, onClose, initialInput }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hi! I\'m your Deal.Post assistant. Looking for something specific or need a recommendation?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (isOpen && initialInput) {
      setInput(initialInput);
    }
  }, [isOpen, initialInput]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
    }
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || isLoading) return;

    const userMsg: ChatMessage = {
      role: 'user',
      text: input,
      image: selectedImage || undefined
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const base64Image = userMsg.image 
        ? userMsg.image.split(',')[1] 
        : undefined;

      const response = await sendMessageToGemini(messages, userMsg.text, base64Image);
      
      setMessages(prev => [...prev, {
        role: 'model',
        text: response.text
      }]);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'model',
        text: "I apologize, but I encountered an error. Please try again.",
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      ref={chatContainerRef}
      className="fixed bottom-4 right-4 w-96 max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-6rem)] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200 overflow-hidden ring-1 ring-black/5"
      role="dialog"
      aria-labelledby="chat-header-title"
      aria-modal="false"
    >
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm" aria-hidden="true">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 id="chat-header-title" className="font-semibold text-sm">Deal.Post AI</h3>
            <p className="text-xs text-yellow-100">Powered by Gemini</p>
          </div>
        </div>
        <button 
          onClick={onClose} 
          className="p-1 hover:bg-white/20 rounded-full transition-colors"
          aria-label="Close Chat"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      {/* Messages */}
      <div 
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50"
        aria-live="polite"
        role="log"
      >
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`
                max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm
                ${msg.role === 'user' 
                  ? 'bg-yellow-500 text-white rounded-br-none' 
                  : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'}
                ${msg.isError ? 'bg-red-50 text-red-600 border-red-200' : ''}
              `}
              aria-label={msg.role === 'user' ? 'Your message' : 'AI Assistant message'}
            >
              {msg.image && (
                <img 
                  src={msg.image} 
                  alt="User uploaded attachment" 
                  className="w-full h-32 object-cover rounded-lg mb-2 bg-white" 
                />
              )}
              <div className="whitespace-pre-wrap">{msg.text}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-none shadow-sm border border-gray-100 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-yellow-600" aria-hidden="true" />
              <span className="text-xs text-gray-500">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        {selectedImage && (
          <div className="mb-2 flex items-center gap-2 bg-gray-100 p-2 rounded-lg" aria-live="assertive">
            <img src={selectedImage} alt="Attachment preview" className="w-10 h-10 object-cover rounded" />
            <span className="text-xs text-gray-500 flex-1 truncate">Image attached</span>
            <button 
              onClick={() => setSelectedImage(null)} 
              className="p-1 hover:bg-gray-200 rounded-full"
              aria-label="Remove attached image"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        )}
        
        <div className="flex items-end gap-2">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleImageUpload}
            aria-label="Attach an image for visual search"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-xl transition-colors"
            title="Upload image"
            aria-label="Attach Image"
          >
            <ImageIcon size={20} aria-hidden="true" />
          </button>
          
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask about products..."
              aria-label="Message text"
              className="w-full resize-none bg-gray-100 border-0 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-yellow-500 focus:bg-white transition-all max-h-32 scrollbar-hide"
              rows={1}
            />
          </div>
          
          <button 
            onClick={handleSend}
            disabled={(!input.trim() && !selectedImage) || isLoading}
            aria-label="Send message"
            className="p-2.5 bg-yellow-500 text-white rounded-xl hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all hover:scale-105 active:scale-95"
          >
            <Send size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};