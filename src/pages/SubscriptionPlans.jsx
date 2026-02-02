import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const SubscriptionPlans = () => {
    const [tiers, setTiers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchTiers();
    }, []);

    const fetchTiers = async () => {
        try {
            const response = await api.get('/admin/tiers');
            // Show only active tiers
            setTiers(response.data.tiers.filter(t => t.is_active));
        } catch (err) {
            console.error('Failed to fetch tiers', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubscribe = async (tierId) => {
        setProcessing(true);
        try {
            const response = await api.post('/telebirr/checkout', { tier_id: tierId });
            // Redirect to Telebirr Checkout
            if (response.data.checkout_url) {
                window.location.href = response.data.checkout_url;
            }
        } catch (err) {
            console.error('Payment initialization failed', err);
            alert('Failed to initialize payment. Please try again later.');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
            <div className="text-center space-y-4">
                <h1 className="text-5xl font-black text-gray-900">
                    Scale Your Showroom with <span className="gradient-text">Premium Tiers</span>
                </h1>
                <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                    Choose a plan that fits your business goals. Upgrade anytime to unlock advanced analytics and discovery boosts.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {tiers.map(tier => (
                    <div key={tier.id} className={`glass-card p-10 rounded-[2.5rem] shadow-xl border-2 transition-all hover:scale-105 flex flex-col justify-between ${tier.is_featured ? 'border-purple-500 ring-4 ring-purple-500/10 relative overflow-hidden' : 'border-white/20'}`}>
                        {tier.is_featured && (
                            <div className="absolute top-0 right-0 py-2 px-8 bg-purple-600 text-white font-black text-xs uppercase tracking-widest rotate-45 translate-x-8 translate-y-4">
                                Most Popular
                            </div>
                        )}

                        <div>
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="text-2xl font-black text-gray-900">{tier.name}</h3>
                                    <div className="flex items-baseline gap-1 mt-2">
                                        <span className="text-4xl font-black gradient-text">{parseFloat(tier.price).toLocaleString()}</span>
                                        <span className="text-gray-500 font-bold uppercase text-xs tracking-wider">ETB / Month</span>
                                    </div>
                                </div>
                                <div className="p-3 bg-purple-100 rounded-2xl">
                                    <span className="text-3xl">
                                        {tier.name === 'Gold' ? '🏆' : tier.name === 'Silver' ? '🥈' : '💎'}
                                    </span>
                                </div>
                            </div>

                            <ul className="space-y-4 mb-10">
                                {tier.features?.map((feature, idx) => (
                                    <li key={idx} className="flex items-center gap-3 text-gray-800 font-medium">
                                        <div className="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-[10px] font-black">✓</div>
                                        {feature}
                                    </li>
                                ))}
                                {(!tier.features || tier.features.length === 0) && (
                                    <li className="text-gray-400 italic">Standard access features.</li>
                                )}
                            </ul>
                        </div>

                        <button
                            onClick={() => handleSubscribe(tier.id)}
                            disabled={processing}
                            className={`w-full py-4 rounded-2xl font-black text-lg transition-all active:scale-95 shadow-lg ${tier.is_featured ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-purple-200' : 'bg-gray-900 text-white hover:bg-black'}`}
                        >
                            {processing ? 'Processing...' : `Upgrade to ${tier.name} ✨`}
                        </button>
                    </div>
                ))}
            </div>

            <div className="glass-card p-8 rounded-3xl bg-gray-50 border-gray-100 text-center max-w-3xl mx-auto">
                <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mb-2">Secure Payments by</p>
                <div className="flex items-center justify-center gap-4 grayscale opacity-70">
                    <img src="/telebirrlogo.png" alt="Telebirr" className="h-8 object-contain" />
                    <span className="text-2xl font-black text-gray-400">telebirr</span>
                </div>
            </div>
        </div>
    );
};

export default SubscriptionPlans;
