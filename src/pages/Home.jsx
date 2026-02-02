import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../components/AuthContext';
import ShortVideoPlayer from '../components/ShortVideoPlayer';

const Home = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const { isTenant } = useAuth();
    const [activeVideo, setActiveVideo] = useState(null);

    useEffect(() => {
        fetchFeaturedProducts();
        fetchCategories();
    }, [selectedCategory]);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/public/categories');
            setCategories(response.data || []);
        } catch (err) {
            console.error('Failed to fetch categories', err);
        }
    };

    const fetchFeaturedProducts = async () => {
        setLoading(true);
        try {
            // Fetch featured/promoted products from the public API
            const url = selectedCategory
                ? `/public/products/search?category=${encodeURIComponent(selectedCategory)}`
                : '/public/products/featured';
            const response = await api.get(url);
            // Handle different response structures between featured and search
            setProducts(selectedCategory ? response.data.data : response.data || []);
        } catch (err) {
            console.error('Failed to fetch featured products', err);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Header Section */}
            <div className="glass-card p-8 rounded-3xl shadow-xl">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black mb-2">
                            <span className="gradient-text">Featured Products</span>
                        </h1>
                        <p className="text-gray-600 text-lg">Premium furniture from our subscribed sellers</p>
                    </div>
                    {isTenant && (
                        <Link
                            to="/products"
                            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 active:scale-95 text-center"
                        >
                            📦 Product Management
                        </Link>
                    )}
                </div>

                {/* Premium Category Explorer */}
                <div className="mt-8 pt-8 border-t border-white/20">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-black text-gray-800 flex items-center gap-2">
                            <span className="w-2 h-8 bg-gradient-to-b from-purple-600 to-pink-600 rounded-full"></span>
                            Browse by <span className="gradient-text">Collection</span>
                        </h3>
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={`text-sm font-bold transition-all ${!selectedCategory ? 'text-purple-600 underline underline-offset-4' : 'text-gray-400 hover:text-purple-500'}`}
                        >
                            View All Items
                        </button>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`group relative min-w-[140px] px-6 py-4 rounded-2xl border transition-all duration-300 ${selectedCategory === cat ? 'bg-gray-900 border-gray-900 text-white shadow-2xl scale-105' : 'bg-white/40 border-white/60 text-gray-600 hover:border-purple-300 hover:bg-white/60'}`}
                            >
                                <div className="text-xs font-black uppercase tracking-widest opacity-60 mb-1 group-hover:opacity-100 transition-opacity">Explore</div>
                                <div className="font-bold text-sm truncate">{cat}</div>
                                {selectedCategory === cat && (
                                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center text-[10px] shadow-lg animate-in zoom-in duration-300">
                                        ✓
                                    </div>
                                )}
                            </button>
                        ))}
                        {categories.length === 0 && !loading && (
                            <div className="text-gray-400 italic text-sm py-4">Our collections are being updated...</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Products Grid */}
            {loading ? (
                <div className="flex items-center justify-center min-h-[40vh]">
                    <div className="relative">
                        <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}></div>
                    </div>
                </div>
            ) : products.length === 0 ? (
                <div className="glass-card p-12 rounded-3xl text-center">
                    <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-pink-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                        <span className="text-5xl">🛋️</span>
                    </div>
                    <h3 className="text-2xl font-black mb-2">
                        <span className="gradient-text">No featured products yet</span>
                    </h3>
                    <p className="text-gray-600 mb-6">Check back soon for premium furniture from our subscribed sellers</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.map(product => (
                        <div key={product.id} className="glass-card rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 card-hover group">
                            {/* Product Image */}
                            <div className="h-56 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center relative overflow-hidden">
                                <span className="text-6xl group-hover:scale-110 transition-transform duration-300">🪑</span>
                                {product.is_promoted && (
                                    <div className="absolute top-4 left-4 px-3 py-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg">
                                        ⭐ FEATURED
                                    </div>
                                )}

                                {/* Video Badge */}
                                {(product.video_url || product.video_path) && (
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            setActiveVideo(product);
                                        }}
                                        className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm text-purple-600 px-3 py-1.5 rounded-full font-bold text-[10px] shadow-lg flex items-center gap-1.5 hover:bg-purple-600 hover:text-white transition-all scale-90 group-hover:scale-100"
                                    >
                                        <span className="text-xs">▶️</span> WATCH DEMO
                                    </button>
                                )}

                                <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-sm text-purple-600 text-xs font-bold rounded-full">
                                    {product.category}
                                </div>
                            </div>

                            {/* Product Details */}
                            <div className="p-5">
                                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">{product.name}</h3>
                                <p className="text-sm text-gray-600 mb-4 line-clamp-2 min-h-[2.5rem]">
                                    {product.description || 'No description available.'}
                                </p>

                                {/* Price and Action */}
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-2xl font-black gradient-text">
                                            {parseFloat(product.base_price).toLocaleString()} ETB
                                        </div>
                                        <div className="text-xs text-gray-500 mt-1">
                                            📍 {product.branch?.city?.name || 'Location'}
                                        </div>
                                    </div>
                                    <Link
                                        to={`/product/${product.id}`}
                                        className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105 active:scale-95 text-sm"
                                    >
                                        View
                                    </Link>
                                </div>

                                {/* Seller Info */}
                                <Link
                                    to={`/store/${product.tenant?.slug}`}
                                    className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2 group/seller hover:opacity-80 transition-opacity"
                                >
                                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-sm">
                                        {product.tenant?.name?.charAt(0) || 'S'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-semibold text-gray-800 truncate flex items-center gap-1">
                                            {product.tenant?.name || 'Seller'}
                                            {product.tenant?.is_verified && (
                                                <span className="text-blue-500" title="Verified Seller">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.64.304 1.24.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                    </svg>
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider group-hover/seller:text-primary-600 transition-colors">Visit Showroom →</div>
                                    </div>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {/* Floating Discovery Icon (TikTok Style) */}
            <Link
                to="/discover"
                className="fixed bottom-8 right-8 z-[60] w-16 h-16 bg-black rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all active:scale-95 group border-2 border-white/20"
            >
                <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400 via-white to-pink-500 rounded-full animate-pulse opacity-20"></div>
                <span className="text-3xl relative z-10">🎬</span>
                <div className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg animate-bounce">
                    LIVE
                </div>
            </Link>

            {/* Video Modal */}
            {activeVideo && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        onClick={() => setActiveVideo(null)}
                    ></div>
                    <div className="relative w-full max-w-[400px] animate-in zoom-in duration-300">
                        <button
                            onClick={() => setActiveVideo(null)}
                            className="absolute -top-12 right-0 text-white text-3xl hover:scale-110 transition-transform"
                        >
                            ✕
                        </button>
                        <div className="bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/10">
                            <ShortVideoPlayer
                                url={activeVideo.video_url}
                                path={activeVideo.video_path}
                            />
                            <div className="p-6 bg-gradient-to-t from-black to-transparent text-white">
                                <h3 className="text-lg font-bold mb-1">{activeVideo.name}</h3>
                                <p className="text-xs text-gray-400 line-clamp-1">{activeVideo.description || 'Watch demonstration video'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Home;
