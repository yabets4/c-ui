import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import ShortVideoPlayer from '../components/ShortVideoPlayer';

const ProductDetail = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showVideo, setShowVideo] = useState(false);
    const [activeImage, setActiveImage] = useState(0);

    useEffect(() => {
        fetchProductDetails();
        fetchRelatedProducts();
        window.scrollTo(0, 0);
    }, [id]);

    const fetchProductDetails = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/public/products/${id}`);
            setProduct(response.data);
        } catch (err) {
            console.error('Failed to fetch product details', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchRelatedProducts = async () => {
        try {
            const response = await api.get(`/public/products/${id}/related`);
            setRelatedProducts(response.data || []);
        } catch (err) {
            console.error('Failed to fetch related products', err);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="glass-card p-12 rounded-3xl text-center">
                <h2 className="text-2xl font-black mb-4">Product not found</h2>
                <Link to="/" className="text-purple-600 font-bold hover:underline">Back to Home</Link>
            </div>
        );
    }

    return (
        <div className="space-y-12 pb-20">
            {/* Top Product Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Image & Video Panel */}
                <div className="space-y-6">
                    <div className="glass-card rounded-[2.5rem] overflow-hidden aspect-square relative group bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                        {product.images && product.images.length > 0 ? (
                            <img
                                src={product.images[activeImage]}
                                alt={product.name}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                        ) : (
                            <span className="text-9xl">🪑</span>
                        )}

                        {/* Video Overlay Button */}
                        {(product.video_url || product.video_path) && (
                            <button
                                onClick={() => setShowVideo(true)}
                                className="absolute bottom-8 left-8 px-6 py-3 bg-white/95 backdrop-blur-md text-purple-600 font-black rounded-2xl shadow-2xl flex items-center gap-2 hover:scale-105 transition-all active:scale-95 z-10"
                            >
                                <span className="text-xl">🎬</span> WATCH DEMO
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
                            </button>
                        )}

                        {/* Tier Badge */}
                        {product.tenant?.tier?.priority_level > 0 && (
                            <div className="absolute top-8 left-8 px-4 py-2 bg-gradient-to-r from-amber-400 to-orange-500 text-white font-black rounded-xl shadow-lg flex items-center gap-2">
                                <span>⭐</span> RECOMMENDED SELLER
                            </div>
                        )}
                    </div>

                    {/* Thumbnail Carousel */}
                    {product.images && product.images.length > 1 && (
                        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                            {product.images.map((img, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setActiveImage(idx)}
                                    className={`w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${activeImage === idx ? 'border-purple-600 scale-105' : 'border-white/20'}`}
                                >
                                    <img src={img} className="w-full h-full object-cover" alt="thumbnail" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Info Panel */}
                <div className="flex flex-col justify-center">
                    <div className="glass-card p-10 rounded-[2.5rem] shadow-2xl border border-white/20 relative overflow-hidden">
                        {/* Background Decoration */}
                        <div className="absolute -top-24 -right-24 w-48 h-48 bg-purple-400/10 rounded-full blur-3xl"></div>

                        <div className="relative z-10">
                            <div className="inline-block px-4 py-1.5 bg-purple-100 text-purple-600 text-sm font-black rounded-full mb-6 uppercase tracking-wider">
                                {product.category}
                            </div>

                            <h1 className="text-5xl font-black text-gray-900 mb-4 leading-tight">
                                {product.name}
                            </h1>

                            <div className="flex items-center gap-4 mb-8">
                                <div className="text-4xl font-black gradient-text">
                                    {parseFloat(product.base_price).toLocaleString()} ETB
                                </div>
                                <span className="text-gray-400 font-medium">| In Stock</span>
                            </div>

                            <p className="text-lg text-gray-600 mb-10 leading-relaxed">
                                {product.description || 'This premium furniture piece is crafted with the highest quality materials, ensuring durability and timeless elegance for your home.'}
                            </p>

                            {/* Specifications Grid */}
                            <div className="grid grid-cols-2 gap-6 mb-10">
                                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                    <div className="text-xs font-bold text-gray-400 uppercase mb-1">Material</div>
                                    <div className="text-gray-800 font-bold">{product.material || 'Solid Wood'}</div>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                    <div className="text-xs font-bold text-gray-400 uppercase mb-1">Color</div>
                                    <div className="text-gray-800 font-bold">{product.color || 'Custom'}</div>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                    <div className="text-xs font-bold text-gray-400 uppercase mb-1">Condition</div>
                                    <div className="text-gray-800 font-bold">{product.condition || 'New'}</div>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                    <div className="text-xs font-bold text-gray-400 uppercase mb-1">Location</div>
                                    <div className="text-gray-800 font-bold">{product.branch?.city?.name || 'Local Store'}</div>
                                </div>
                            </div>

                            {/* Seller Card */}
                            <div className="p-6 bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl text-white flex items-center justify-between mb-8 shadow-xl">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-2xl font-bold">
                                        {product.tenant?.name?.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="font-black text-lg flex items-center gap-2">
                                            {product.tenant?.name}
                                            {product.tenant?.is_verified && (
                                                <span className="text-blue-400">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.64.304 1.24.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                    </svg>
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-gray-400 text-xs font-bold uppercase tracking-widest">{product.tenant?.tier?.name} Seller</div>
                                    </div>
                                </div>
                                <Link
                                    to={`/store/${product.tenant?.slug}`}
                                    className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all font-bold text-sm"
                                >
                                    Visit Store
                                </Link>
                            </div>

                            <div className="flex flex-col gap-4">
                                <Link
                                    to={`/messages?tenant=${product.tenant_id}&product=${product.id}`}
                                    className="w-full py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black rounded-[2rem] shadow-2xl hover:scale-[1.02] transition-all active:scale-[0.98] text-xl flex items-center justify-center gap-2"
                                >
                                    <span>💬 Chat with Seller</span>
                                </Link>
                                <button
                                    onClick={() => alert(`Call Showroom: ${product.tenant?.owner?.phone || '+251 XXX XXX XXX'}`)}
                                    className="w-full py-5 bg-gray-900 text-white font-black rounded-[2rem] shadow-xl hover:bg-black transition-all active:scale-[0.98] text-xl"
                                >
                                    📞 Call Showroom
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Related Products Section */}
            {relatedProducts.length > 0 && (
                <div className="space-y-8">
                    <div className="flex items-end justify-between">
                        <div>
                            <h2 className="text-3xl font-black mb-1">Recommended Alternatives</h2>
                            <p className="text-gray-600">Similar items from our premium collection</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {relatedProducts.map(rel => (
                            <Link
                                key={rel.id}
                                to={`/product/${rel.id}`}
                                className="glass-card p-4 rounded-3xl hover:shadow-2xl transition-all group overflow-hidden border border-white/20"
                            >
                                <div className="h-48 rounded-2xl bg-gray-100 mb-4 overflow-hidden relative">
                                    {rel.images && rel.images.length > 0 ? (
                                        <img src={rel.images[0]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={rel.name} />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-4xl">🪑</div>
                                    )}
                                    {rel.tenant?.tier?.priority_level > 0 && (
                                        <div className="absolute top-2 right-2 w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                                            <span className="text-[10px] text-white">⭐</span>
                                        </div>
                                    )}
                                </div>
                                <h4 className="font-bold text-gray-800 line-clamp-1">{rel.name}</h4>
                                <div className="text-purple-600 font-black mt-1">
                                    {parseFloat(rel.base_price).toLocaleString()} ETB
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Video Modal */}
            {showVideo && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={() => setShowVideo(false)}></div>
                    <div className="relative w-full max-w-[500px] animate-in zoom-in duration-300">
                        <button onClick={() => setShowVideo(false)} className="absolute -top-16 right-0 text-white text-4xl hover:rotate-90 transition-transform">✕</button>
                        <div className="bg-black rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(147,51,234,0.3)] border border-white/10">
                            <ShortVideoPlayer url={product.video_url} path={product.video_path} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductDetail;
