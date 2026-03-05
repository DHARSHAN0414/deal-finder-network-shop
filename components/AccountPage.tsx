import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { getMyOrders, payToEscrow, releaseFunds } from '../services/geminiService';
import {
    ShieldCheck, Wallet, Package, Truck, CheckCircle2, Clock,
    Loader2, LogOut, ChevronRight, AlertCircle, CreditCard, User as UserIcon, Mail
} from 'lucide-react';
import { Button } from './Button';
import { motion, AnimatePresence } from 'motion/react';

interface AccountPageProps {
    user: User;
    onLogout: () => void;
    onBack: () => void;
}

interface Order {
    id: string;
    amount: number;
    status: string;
    createdAt: string;
    deal?: {
        id: string;
        title: string;
        image?: string;
        price: number;
    };
    seller?: { name: string; email: string };
    buyer?: { name: string; email: string };
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
    CREATED: { label: 'Order Placed', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-100', icon: <Clock size={14} /> },
    PAID: { label: 'In Escrow', color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-100', icon: <ShieldCheck size={14} /> },
    SHIPPED: { label: 'Shipped', color: 'text-purple-700', bg: 'bg-purple-50 border-purple-100', icon: <Truck size={14} /> },
    COMPLETED: { label: 'Completed', color: 'text-green-700', bg: 'bg-green-50 border-green-100', icon: <CheckCircle2 size={14} /> },
    CANCELLED: { label: 'Cancelled', color: 'text-red-700', bg: 'bg-red-50 border-red-100', icon: <AlertCircle size={14} /> },
};

export const AccountPage: React.FC<AccountPageProps> = ({ user, onLogout, onBack }) => {
    const [purchases, setPurchases] = useState<Order[]>([]);
    const [sales, setSales] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState<'purchases' | 'sales'>('purchases');
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const data = await getMyOrders();
            setPurchases(data.purchases || []);
            setSales(data.sales || []);
        } catch (err) {
            console.error('Failed to load orders', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handlePayEscrow = async (orderId: string) => {
        setActionLoading(orderId);
        try {
            const res = await payToEscrow(orderId);
            if (res.error) {
                alert(`Payment failed: ${res.error}`);
            } else {
                alert('✅ Payment held in Escrow successfully! Seller will ship your item.');
                await fetchOrders();
            }
        } catch (err: any) {
            alert(`Error: ${err.message}`);
        } finally {
            setActionLoading(null);
        }
    };

    const handleReleaseFunds = async (orderId: string) => {
        if (!confirm('Have you received the item? This will release payment to the seller.')) return;
        setActionLoading(orderId);
        try {
            const res = await releaseFunds(orderId);
            if (res.error) {
                alert(`Release failed: ${res.error}`);
            } else {
                alert('✅ Funds released to seller! Transaction complete.');
                await fetchOrders();
            }
        } catch (err: any) {
            alert(`Error: ${err.message}`);
        } finally {
            setActionLoading(null);
        }
    };

    const renderOrderCard = (order: Order, type: 'purchase' | 'sale') => {
        const config = STATUS_CONFIG[order.status] || STATUS_CONFIG.CREATED;
        const isActioning = actionLoading === order.id;

        return (
            <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
            >
                <div className="p-4 sm:p-5">
                    <div className="flex gap-4">
                        {/* Product Image */}
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                            {order.deal?.image ? (
                                <img src={order.deal.image} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                    <Package size={24} />
                                </div>
                            )}
                        </div>

                        {/* Order Info */}
                        <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-semibold text-gray-900 truncate">
                                {order.deal?.title || 'Product'}
                            </h3>
                            <p className="text-lg font-bold text-gray-900 mt-1">
                                ₹{order.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                                <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${config.bg} ${config.color}`}>
                                    {config.icon} {config.label}
                                </span>
                                <span className="text-[10px] text-gray-400">
                                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </span>
                            </div>
                            {type === 'purchase' && order.seller && (
                                <p className="text-xs text-gray-400 mt-1">Seller: {order.seller.name}</p>
                            )}
                            {type === 'sale' && order.buyer && (
                                <p className="text-xs text-gray-400 mt-1">Buyer: {order.buyer.name}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                {type === 'purchase' && (
                    <div className="border-t border-gray-50 px-4 py-3 bg-gray-50/50">
                        {order.status === 'CREATED' && (
                            <Button
                                size="sm"
                                className="w-full gap-2 py-2.5 text-xs font-bold bg-yellow-500 hover:bg-yellow-600"
                                onClick={() => handlePayEscrow(order.id)}
                                disabled={isActioning}
                            >
                                {isActioning ? <Loader2 size={14} className="animate-spin" /> : <CreditCard size={14} />}
                                Pay to Escrow
                            </Button>
                        )}
                        {(order.status === 'PAID' || order.status === 'SHIPPED') && (
                            <Button
                                size="sm"
                                className="w-full gap-2 py-2.5 text-xs font-bold bg-green-600 hover:bg-green-700"
                                onClick={() => handleReleaseFunds(order.id)}
                                disabled={isActioning}
                            >
                                {isActioning ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                                Confirm Received & Release Funds
                            </Button>
                        )}
                        {order.status === 'COMPLETED' && (
                            <p className="text-xs text-center text-green-600 font-medium flex items-center justify-center gap-1">
                                <CheckCircle2 size={12} /> Transaction Complete
                            </p>
                        )}
                    </div>
                )}
            </motion.div>
        );
    };

    const orders = activeSection === 'purchases' ? purchases : sales;

    return (
        <div className="min-h-screen bg-[#F8F9FA]">
            {/* Profile Header */}
            <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
                <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
                    <div className="flex items-center justify-between mb-6">
                        <button
                            onClick={onBack}
                            className="text-sm text-gray-400 hover:text-white transition-colors"
                        >
                            ← Back to Deals
                        </button>
                        <button
                            onClick={onLogout}
                            className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition-colors"
                        >
                            <LogOut size={14} /> Logout
                        </button>
                    </div>

                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-yellow-500 rounded-2xl flex items-center justify-center text-2xl font-bold text-gray-900 shadow-lg">
                            {user.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold">{user.name}</h1>
                            <p className="text-gray-400 text-sm flex items-center gap-1.5 mt-1">
                                <Mail size={12} /> {user.email}
                            </p>
                        </div>
                    </div>

                    {/* Wallet Balance */}
                    <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-2xl p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-yellow-500/20 rounded-xl">
                                <Wallet size={20} className="text-yellow-400" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400">Wallet Balance</p>
                                <p className="text-xl font-bold">₹{(user.balance || 10000).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-green-400 bg-green-400/10 px-3 py-1.5 rounded-full">
                            <ShieldCheck size={12} /> Escrow Active
                        </div>
                    </div>
                </div>
            </div>

            {/* Tab Switcher */}
            <div className="max-w-3xl mx-auto px-4 -mt-5">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="flex">
                        {[
                            { key: 'purchases' as const, label: 'My Purchases', count: purchases.length },
                            { key: 'sales' as const, label: 'My Sales', count: sales.length },
                        ].map(({ key, label, count }) => (
                            <button
                                key={key}
                                onClick={() => setActiveSection(key)}
                                className={`flex-1 py-4 text-sm font-semibold text-center transition-all relative
                  ${activeSection === key
                                        ? 'text-yellow-600'
                                        : 'text-gray-400 hover:text-gray-600'
                                    }`}
                            >
                                {label} {count > 0 && <span className="ml-1 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">{count}</span>}
                                {activeSection === key && (
                                    <motion.div
                                        layoutId="tab-indicator"
                                        className="absolute bottom-0 left-4 right-4 h-0.5 bg-yellow-500 rounded-full"
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Orders List */}
            <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16">
                        <Loader2 className="h-8 w-8 text-yellow-500 animate-spin mb-3" />
                        <p className="text-gray-400 text-sm">Loading your orders...</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Package size={28} className="text-gray-300" />
                        </div>
                        <h3 className="font-semibold text-gray-700 mb-1">
                            No {activeSection === 'purchases' ? 'purchases' : 'sales'} yet
                        </h3>
                        <p className="text-sm text-gray-400">
                            {activeSection === 'purchases'
                                ? 'Use "Secure Buy" on any product to start shopping with Escrow protection.'
                                : 'Post a deal and start selling securely with Escrow.'}
                        </p>
                        <Button
                            variant="outline"
                            className="mt-4 gap-2"
                            onClick={onBack}
                        >
                            <ChevronRight size={14} className="rotate-180" /> Browse Deals
                        </Button>
                    </div>
                ) : (
                    <AnimatePresence>
                        {orders.map(order => renderOrderCard(order, activeSection === 'purchases' ? 'purchase' : 'sale'))}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
};
