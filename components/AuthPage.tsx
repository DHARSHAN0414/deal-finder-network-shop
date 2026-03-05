import React, { useState } from 'react';
import { Mail, Lock, User as UserIcon, ArrowRight, ShieldCheck, CreditCard, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './Button';

interface AuthPageProps {
    onLogin: (userData: any, token: string) => void;
    onBack?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLogin, onBack }) => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const endpoint = isSignUp ? '/auth/register' : '/auth/login';
        const payload = isSignUp ? { name, email, password } : { email, password };

        try {
            const response = await fetch(`http://localhost:4000/api${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Authentication failed');

            onLogin(data.user, data.token);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8F9FA] flex flex-col lg:flex-row">
            {/* Left Decoration Side (Desktop Only) */}
            <div className="hidden lg:flex w-1/2 bg-gray-900 relative overflow-hidden items-center justify-center p-12">
                <div className="absolute top-0 left-0 w-full h-full opacity-30">
                    <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-yellow-500 rounded-full blur-[120px] animate-pulse"></div>
                    <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600 rounded-full blur-[120px] animate-pulse delay-700"></div>
                </div>

                <div className="relative z-10 text-white max-w-lg">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="flex items-center gap-2 mb-6">
                            <div className="p-2 bg-yellow-500 rounded-lg">
                                <Sparkles className="text-gray-900" size={24} />
                            </div>
                            <span className="text-2xl font-bold tracking-tight">Deal.Post</span>
                        </div>
                        <h1 className="text-5xl font-bold mb-6 leading-tight">
                            Secure Shopping <br />
                            <span className="text-yellow-500">Simplified.</span>
                        </h1>
                        <p className="text-gray-400 text-lg mb-8">
                            Join the most secure deal-finding network.
                            Our Escrow system ensures your money is safe until you're satisfied.
                        </p>

                        <div className="space-y-4">
                            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/10 backdrop-blur-sm">
                                <ShieldCheck className="text-yellow-500" />
                                <div>
                                    <h3 className="font-semibold">Secured by Escrow</h3>
                                    <p className="text-sm text-gray-400">Funds only release after you confirm delivery.</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/10 backdrop-blur-sm">
                                <CreditCard className="text-yellow-500" />
                                <div>
                                    <h3 className="font-semibold">Instant Wallet</h3>
                                    <p className="text-sm text-gray-400">Manage your earnings and balance in real-time.</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right Form Side */}
            <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full max-w-md"
                >
                    {onBack && (
                        <button
                            onClick={onBack}
                            className="mb-8 text-gray-500 hover:text-gray-900 flex items-center gap-2 transition-colors"
                        >
                            <ArrowRight size={18} className="rotate-180" /> Back to Home
                        </button>
                    )}

                    <div className="mb-10">
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">
                            {isSignUp ? 'Create an account' : 'Welcome back'}
                        </h2>
                        <p className="text-gray-500">
                            {isSignUp
                                ? 'Sign up to start posting and buying deals securely.'
                                : 'Login with your credentials to access your secure wallet.'}
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <AnimatePresence mode="wait">
                            {isSignUp && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                >
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                                    <div className="relative">
                                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            required={isSignUp}
                                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all bg-white"
                                            placeholder="Enter your name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="email"
                                    required
                                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all bg-white"
                                    placeholder="name@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="password"
                                    required
                                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all bg-white"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full h-12 text-lg font-bold shadow-lg shadow-yellow-500/20"
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : (isSignUp ? 'Sign up' : 'Sign in')}
                            {!loading && <ArrowRight size={20} className="ml-2" />}
                        </Button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-gray-600">
                            {isSignUp ? 'Already have an account?' : 'Don\'t have an account?'} {' '}
                            <button
                                onClick={() => setIsSignUp(!isSignUp)}
                                className="text-yellow-600 font-bold hover:underline ml-1"
                            >
                                {isSignUp ? 'Login here' : 'Sign up now'}
                            </button>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
