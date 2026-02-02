import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const PromotionManagement = () => {
    const [promotions, setPromotions] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        product_id: '',
        bid_amount: '',
        placement_type: 'featured',
        start_time: '',
        end_time: ''
    });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [promoRes, productRes] = await Promise.all([
                api.get('/promotions'),
                api.get('/products')
            ]);
            setPromotions(promoRes.data);
            setProducts(productRes.data);
        } catch (err) {
            console.error('Failed to fetch promotion data', err);
            setError('Failed to load promotions.');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            await api.post('/promotions', formData);
            setShowForm(false);
            setFormData({
                product_id: '',
                bid_amount: '',
                placement_type: 'featured',
                start_time: '',
                end_time: ''
            });
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save promotion.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to remove this promotion?')) return;
        try {
            await api.delete(`/promotions/${id}`);
            fetchData();
        } catch (err) {
            setError('Failed to remove promotion.');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto py-8 px-4 animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Promotions & Ads</h1>
                    <p className="text-gray-500 mt-1">Auction-based ranking to feature your products at the top.</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    disabled={products.length === 0}
                    className={`px-6 py-2.5 font-bold rounded-xl shadow-lg transition-all ${products.length === 0
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100'
                        }`}
                >
                    {showForm ? 'Cancel' : '+ Post Promotion'}
                </button>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg">
                    {error}
                </div>
            )}

            {showForm && (
                <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 mb-12 animate-in slide-in-from-top duration-300">
                    <h2 className="text-xl font-bold mb-6">Create Featured Placement</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Select Product</label>
                            <select
                                name="product_id"
                                required
                                value={formData.product_id}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            >
                                <option value="">Choose a product to promote</option>
                                {products.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} - ({parseFloat(p.base_price).toLocaleString()} ETB)</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Bid Amount (ETB per day)</label>
                            <input
                                type="number"
                                name="bid_amount"
                                required
                                min="1"
                                placeholder="Min bid: 1.00 ETB"
                                value={formData.bid_amount}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Placement Type</label>
                            <select
                                name="placement_type"
                                required
                                value={formData.placement_type}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            >
                                <option value="featured">Featured Homepage</option>
                                <option value="category_top">Category Top Rank</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Start Date</label>
                            <input
                                type="datetime-local"
                                name="start_time"
                                required
                                value={formData.start_time}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">End Date</label>
                            <input
                                type="datetime-local"
                                name="end_time"
                                required
                                value={formData.end_time}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>

                        <div className="md:col-span-2 flex justify-end">
                            <button
                                type="submit"
                                className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all active:scale-95"
                            >
                                Post Bid ✨
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {promotions.length === 0 ? (
                    <div className="col-span-full py-20 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 text-gray-400">
                        No active promotions.
                    </div>
                ) : (
                    promotions.map(promo => (
                        <div key={promo.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative group overflow-hidden">
                            <div className="absolute -top-10 -right-10 bg-indigo-100 w-24 h-24 rounded-full opacity-20 group-hover:scale-150 transition-transform duration-700"></div>
                            <button
                                onClick={() => handleDelete(promo.id)}
                                className="absolute top-4 right-4 text-gray-300 hover:text-red-500 transition-all font-bold"
                            >
                                ✕
                            </button>
                            <div className="mb-4">
                                <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100 uppercase tracking-widest">{promo.placement_type}</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-1">{promo.product?.name}</h3>
                            <p className="text-2xl font-black text-indigo-600 mb-4">{parseFloat(promo.bid_amount).toLocaleString()} ETB <span className="text-xs text-gray-400 font-normal">/ day</span></p>

                            <div className="space-y-2 text-xs text-gray-500 border-t border-gray-50 pt-4">
                                <div className="flex justify-between">
                                    <span>Starts:</span>
                                    <span className="font-semibold">{new Date(promo.start_time).toLocaleDateString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Ends:</span>
                                    <span className="font-semibold">{new Date(promo.end_time).toLocaleDateString()}</span>
                                </div>
                                <div className="flex justify-between items-center mt-2">
                                    <span>Status:</span>
                                    <span className="text-green-600 font-bold flex items-center gap-1">
                                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                                        Active
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default PromotionManagement;
