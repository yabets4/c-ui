import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const TenantRegistration = () => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await api.post('/tenants/register', { name, description });
            navigate('/dashboard');
        } catch (err) {
            console.error('Failed to register tenant', err);
            setError(err.response?.data?.message || 'Failed to register your store. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
            <div className="w-full max-w-2xl">
                {/* Modern Tenant Registration Card */}
                <div className="glass-card rounded-3xl shadow-2xl p-10 animate-slide-up">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                            <span className="text-4xl">🏪</span>
                        </div>
                        <h2 className="text-4xl font-black mb-3">
                            <span className="gradient-text">Build Your Furniture Showroom</span>
                        </h2>
                        <p className="text-gray-600 text-lg">Fill in your store details to start selling on FurnitureMeda.</p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-xl animate-slide-up">
                            <p className="text-red-700 font-semibold">{error}</p>
                        </div>
                    )}

                    {/* Registration Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Store Name</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Modern Home Ethiopia"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="input-modern"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Store Description</label>
                            <textarea
                                required
                                rows="5"
                                placeholder="Tell buyers what makes your furniture special..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full px-4 py-3 bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-xl outline-none transition-all duration-300 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 hover:border-purple-300 resize-none"
                            ></textarea>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full py-4 px-6 rounded-2xl text-white font-bold text-lg shadow-xl transition-all duration-300 ${loading
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-2xl hover:scale-105 active:scale-95'
                                    }`}
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-3">
                                        <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Registering...
                                    </span>
                                ) : (
                                    '✨ Launch My Store'
                                )}
                            </button>
                        </div>
                    </form>

                    {/* Terms */}
                    <p className="mt-8 text-center text-sm text-gray-500">
                        By launching your store, you agree to our{' '}
                        <span className="text-purple-600 font-semibold">terms of service</span> and{' '}
                        <span className="text-purple-600 font-semibold">seller policies</span>.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default TenantRegistration;
