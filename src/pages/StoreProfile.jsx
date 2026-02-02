import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useTheme } from '../components/ThemeProvider';
import ShortVideoPlayer from '../components/ShortVideoPlayer';

const StoreProfile = () => {
    const { slug } = useParams();
    const [tenant, setTenant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeVideo, setActiveVideo] = useState(null);
    const { applyTheme } = useTheme();

    useEffect(() => {
        const fetchTenant = async () => {
            try {
                const response = await api.get(`/public/tenants/${slug}`);
                setTenant(response.data);

                // Use the theme manager to apply branding
                if (response.data.theme_color) {
                    applyTheme(response.data.theme_color);
                }
            } catch (err) {
                console.error("Failed to fetch tenant profile", err);
            } finally {
                setLoading(false);
            }
        };

        fetchTenant();

        // Cleanup: remove theme when leaving store
        return () => applyTheme(null);
    }, [slug, applyTheme]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
        </div>
    );

    if (!tenant) return (
        <div className="text-center py-20">
            <h1 className="text-4xl font-black text-gray-300 mb-4">Store Not Found</h1>
            <p className="text-gray-500 font-bold italic">The showroom you are looking for doesn't exist.</p>
        </div>
    );

    return (
        <div className="space-y-12 pb-20 animate-fade-in">
            {/* Store Header */}
            <div className="relative h-64 md:h-80 rounded-[40px] overflow-hidden shadow-2xl">
                <img
                    src={tenant.cover_image || "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1500"}
                    alt={tenant.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                <div className="absolute bottom-10 left-10 right-10 flex flex-col md:flex-row items-end md:items-center gap-6">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl bg-white p-2 shadow-2xl border-4 border-white/20 backdrop-blur-md">
                        <img
                            src={tenant.logo || `https://ui-avatars.com/api/?name=${tenant.name}&background=random&size=200`}
                            alt={tenant.logo}
                            className="w-full h-full object-cover rounded-2xl"
                        />
                    </div>
                    <div className="flex-1 text-white">
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-4xl md:text-5xl font-black text-shadow-lg">{tenant.name}</h1>
                            {tenant.is_verified && (
                                <span className="bg-blue-500 text-white p-1 rounded-full shadow-lg" title="Verified Seller">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.64.304 1.24.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                </span>
                            )}
                        </div>
                        <p className="text-lg opacity-90 font-medium max-w-2xl">{tenant.description || "Discover premium quality furniture crafted for your home."}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                <div className="space-y-8">
                    <div className="glass-card p-6 rounded-3xl shadow-lg border border-white/50">
                        <h3 className="font-black text-gray-800 mb-4 uppercase text-xs tracking-widest">Showroom Info</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <span className="text-lg">🏢</span>
                                <div>
                                    <p className="text-xs font-black text-gray-400 uppercase">Locations</p>
                                    <p className="font-bold text-gray-700">{tenant.branches?.length || 0} Showrooms</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-lg">📅</span>
                                <div>
                                    <p className="text-xs font-black text-gray-400 uppercase">Joined</p>
                                    <p className="font-bold text-gray-700">{new Date(tenant.created_at).toLocaleDateString()}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-3 space-y-8">
                    <div className="flex items-center justify-between">
                        <h2 className="text-3xl font-black text-gray-900 overflow-hidden">
                            Store <span className="text-primary-600">Inventory</span>
                        </h2>
                        <div className="flex bg-gray-100 p-1.5 rounded-2xl">
                            <button className="px-4 py-2 bg-white rounded-xl shadow-sm text-sm font-bold">Latest</button>
                            <button className="px-4 py-2 text-sm font-bold text-gray-500">Popular</button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                        {tenant.products?.length > 0 ? (
                            tenant.products.map(product => (
                                <div key={product.id} className="glass-card rounded-3xl overflow-hidden hover:shadow-2xl transition-all duration-300 group shadow-lg">
                                    <div className="h-64 bg-slate-50 flex items-center justify-center relative overflow-hidden">
                                        {product.images && product.images.length > 0 ? (
                                            <img src={product.images[0]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={product.name} />
                                        ) : (
                                            <span className="text-7xl group-hover:scale-110 transition-transform duration-300">🪑</span>
                                        )}

                                        {/* Video Badge */}
                                        {(product.video_url || product.video_path) && (
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setActiveVideo(product);
                                                }}
                                                className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm text-primary-600 px-3 py-1.5 rounded-full font-bold text-[10px] shadow-lg flex items-center gap-1.5 hover:bg-primary-600 hover:text-white transition-all scale-90 group-hover:scale-100"
                                            >
                                                <span className="text-xs">▶️</span> WATCH DEMO
                                            </button>
                                        )}

                                        <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-sm text-primary-600 text-xs font-bold rounded-full border border-primary-50">
                                            {product.category}
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">{product.name}</h3>
                                        <div className="flex items-center justify-between">
                                            <span className="text-2xl font-black text-primary-600">
                                                {parseFloat(product.base_price).toLocaleString()} <span className="text-sm">ETB</span>
                                            </span>
                                            <Link
                                                to={`/product/${product.id}`}
                                                className="px-5 py-2.5 bg-gray-900 text-white font-bold rounded-2xl hover:bg-primary-600 transition-all hover:scale-105 active:scale-95 text-sm"
                                            >
                                                View Detail
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="md:col-span-full py-20 text-center border-4 border-dashed border-slate-100 rounded-[40px]">
                                <p className="text-gray-400 font-black italic text-xl">No products available in this showroom yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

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
                                <h3 className="text-lg font-bold mb-1 text-white">{activeVideo.name}</h3>
                                <p className="text-xs text-gray-400 line-clamp-1">{activeVideo.description || 'Watch demonstration video'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StoreProfile;
