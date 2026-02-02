import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import ShortVideoPlayer from '../components/ShortVideoPlayer';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q');
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category'));
    const [loading, setLoading] = useState(true);
    const [activeVideo, setActiveVideo] = useState(null);

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        fetchSearchResults();
    }, [query, selectedCategory]);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/public/categories');
            setCategories(response.data || []);
        } catch (err) {
            console.error('Failed to fetch categories', err);
        }
    };

    const fetchSearchResults = async () => {
        setLoading(true);
        try {
            let url = `/public/products/search?q=${encodeURIComponent(query || '')}`;
            if (selectedCategory) {
                url += `&category=${encodeURIComponent(selectedCategory)}`;
            }
            const response = await api.get(url);
            setProducts(response.data.data || []);
        } catch (err) {
            console.error('Failed to fetch search results', err);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Header Section */}
            <div className="glass-card p-8 rounded-3xl shadow-xl">
                <div>
                    <h1 className="text-3xl font-black mb-2">
                        Search results for "<span className="gradient-text">{query}</span>"
                    </h1>
                    <p className="text-gray-600">Discover premium furniture tailored to your needs</p>
                </div>
            </div>

            {/* Layout Grid */}
            <div className="flex flex-col lg:flex-row gap-12">
                {/* Sidebar Filter */}
                <aside className="lg:w-72 shrink-0">
                    <div className="sticky top-32 space-y-8">
                        <div>
                            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Refine Results</h3>
                            <div className="space-y-1">
                                <button
                                    onClick={() => setSelectedCategory(null)}
                                    className={`w-full group flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${!selectedCategory ? 'bg-gray-900 text-white shadow-xl' : 'text-gray-600 hover:bg-gray-100 hover:pl-6'}`}
                                >
                                    <span className="font-bold text-sm">All Collections</span>
                                    <span className={`text-[10px] uppercase font-black tracking-widest ${!selectedCategory ? 'text-purple-400' : 'opacity-0 group-hover:opacity-100'}`}>Current</span>
                                </button>

                                <div className="pt-4 pb-2">
                                    <div className="h-px bg-gray-100 w-full mb-4"></div>
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4">Categories</span>
                                </div>

                                {categories.map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`w-full group flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${selectedCategory === cat ? 'bg-gray-900 text-white shadow-xl' : 'text-gray-600 hover:bg-gray-100 hover:pl-6'}`}
                                    >
                                        <span className="font-bold text-sm">{cat}</span>
                                        {selectedCategory === cat && (
                                            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse"></span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Additional Premium Filters Placeholder */}
                        <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-[2rem] border border-purple-100/50">
                            <h4 className="text-sm font-black text-purple-900 mb-2">Pro discovery</h4>
                            <p className="text-xs text-purple-700/70 leading-relaxed">
                                Our ranking algorithm prioritizes verified sellers and high-quality demonstrations for your search.
                            </p>
                        </div>
                    </div>
                </aside>

                {/* Results Column */}
                <div className="flex-1">
                    {loading ? (
                        <div className="flex items-center justify-center min-h-[40vh]">
                            <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                        </div>
                    ) : products.length === 0 ? (
                        <div className="glass-card p-12 rounded-3xl text-center">
                            <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-pink-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                <span className="text-5xl">🔍</span>
                            </div>
                            <h3 className="text-2xl font-black mb-2">No products found</h3>
                            <p className="text-gray-600">Try adjusting your search criteria or explore our featured collection</p>
                            <Link to="/" className="inline-block mt-6 px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl shadow-lg">
                                Back to Home
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {products.map(product => (
                                <div key={product.id} className="glass-card rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 card-hover group">
                                    {/* Product Image */}
                                    <div className="h-56 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center relative overflow-hidden">
                                        {product.images && product.images.length > 0 ? (
                                            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                        ) : (
                                            <span className="text-6xl group-hover:scale-110 transition-transform duration-300">🪑</span>
                                        )}

                                        {product.tenant?.tier?.priority_level > 0 && (
                                            <div className="absolute top-4 left-4 px-3 py-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-black rounded-full shadow-lg">
                                                ⭐ RECOMMENDED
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
                                                <span className="text-xs">▶️</span> DO WATCH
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
                                            {product.description || 'Premium furniture quality.'}
                                        </p>

                                        {/* Price and Action */}
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="text-2xl font-black gradient-text">
                                                    {parseFloat(product.base_price).toLocaleString()} ETB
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
                                            className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2 group/seller"
                                        >
                                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-sm">
                                                {product.tenant?.name?.charAt(0) || 'S'}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-sm font-semibold text-gray-800 truncate flex items-center gap-1">
                                                    {product.tenant?.name || 'Seller'}
                                                    {product.tenant?.is_verified && (
                                                        <span className="text-blue-500">
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.64.304 1.24.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                            </svg>
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Video Modal */}
            {activeVideo && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setActiveVideo(null)}></div>
                    <div className="relative w-full max-w-[400px]">
                        <button onClick={() => setActiveVideo(null)} className="absolute -top-12 right-0 text-white text-3xl">✕</button>
                        <div className="bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/10">
                            <ShortVideoPlayer url={activeVideo.video_url} path={activeVideo.video_path} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchResults;
