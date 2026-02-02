import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import ShortVideoPlayer from '../components/ShortVideoPlayer';

const VideoFeed = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [seed] = useState(() => Math.floor(Math.random() * 1000000));
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [postingComment, setPostingComment] = useState(false);
    const containerRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchVideos(1);
    }, []);

    const fetchVideos = async (pageNumber = 1) => {
        if (pageNumber > 1) setLoadingMore(true);
        try {
            const response = await api.get(`/public/videos/discover?page=${pageNumber}&seed=${seed}`);
            const newProducts = response.data.data;

            if (pageNumber === 1) {
                setProducts(newProducts);
            } else {
                setProducts(prev => [...prev, ...newProducts]);
            }

            setHasMore(response.data.next_page_url !== null);
            setPage(pageNumber);
        } catch (err) {
            console.error("Failed to fetch discovery videos", err);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    const handleScroll = () => {
        if (!containerRef.current) return;
        const scrollPos = containerRef.current.scrollTop;
        const index = Math.round(scrollPos / window.innerHeight);

        if (index !== currentIndex) {
            setCurrentIndex(index);
            setShowComments(false); // Hide comments when scrolling

            // Infinite Scroll Trigger: Fetch more when 2 videos from the end
            if (index >= products.length - 2 && hasMore && !loadingMore) {
                fetchVideos(page + 1);
            }
        }
    };

    const toggleLike = async (productId) => {
        try {
            const response = await api.post(`/products/${productId}/like`);
            setProducts(prev => prev.map(p =>
                p.id === productId
                    ? { ...p, is_liked: response.data.liked, likes_count: response.data.count }
                    : p
            ));
        } catch (err) {
            console.error("Failed to toggle like", err);
            if (err.response?.status === 401) {
                navigate('/login');
            }
        }
    };

    const fetchComments = async (productId) => {
        try {
            const response = await api.get(`/public/products/${productId}/comments`);
            setComments(response.data);
            setShowComments(true);
        } catch (err) {
            console.error("Failed to fetch comments", err);
        }
    };

    const handlePostComment = async (e, productId) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setPostingComment(true);
        try {
            const response = await api.post(`/products/${productId}/comments`, { content: newComment });
            setComments(prev => [response.data, ...prev]);
            setNewComment('');
            // Update comments_count in product list
            setProducts(prev => prev.map(p =>
                p.id === productId
                    ? { ...p, comments_count: (p.comments_count || 0) + 1 }
                    : p
            ));
        } catch (err) {
            console.error("Failed to post comment", err);
            if (err.response?.status === 401) {
                navigate('/login');
            }
        } finally {
            setPostingComment(false);
        }
    };

    if (loading) return (
        <div className="fixed inset-0 bg-black flex items-center justify-center z-[200]">
            <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black z-[200] overflow-hidden flex flex-col md:flex-row">
            {/* Back Button */}
            <button
                onClick={() => navigate(-1)}
                className="absolute top-6 left-6 z-[250] bg-white/10 backdrop-blur-md p-3 rounded-full text-white hover:bg-white/20 transition-all border border-white/20"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
            </button>

            {/* Video Container (Vertical Scroll) */}
            <div
                ref={containerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-scroll snap-y snap-mandatory h-screen no-scrollbar"
                style={{ scrollSnapType: 'y mandatory', scrollbarWidth: 'none' }}
            >
                {products.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-white p-8 text-center">
                        <div>
                            <span className="text-6xl mb-4 block">🎬</span>
                            <h2 className="text-2xl font-bold">No videos found yet</h2>
                            <p className="opacity-60">Try checking back later</p>
                        </div>
                    </div>
                ) : (
                    products.map((product, idx) => (
                        <div key={product.id} className="h-screen w-full snap-start relative flex items-center justify-center bg-black">
                            {/* Video Player - Full Height for that TikTok feel */}
                            <div className="w-full h-full md:max-w-[450px]">
                                <ShortVideoPlayer
                                    url={product.video_url}
                                    path={product.video_path}
                                    className="h-screen rounded-none"
                                />
                            </div>

                            {/* Product Info Overlay */}
                            <div className="absolute bottom-0 left-0 right-0 p-8 pb-12 bg-gradient-to-t from-black/90 to-transparent pointer-events-none">
                                <div className="max-w-[450px] mx-auto pointer-events-auto">
                                    <div className="flex items-end justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg overflow-hidden border-2 border-white/20">
                                                    {product.tenant?.logo ? <img src={product.tenant.logo} /> : product.tenant?.name?.charAt(0)}
                                                </div>
                                                <span className="font-bold text-lg text-white text-shadow-md">@{product.tenant?.name}</span>
                                            </div>
                                            <h3 className="text-xl font-bold text-white mb-2">{product.name}</h3>
                                            <p className="text-sm text-gray-300 line-clamp-2 mb-4">{product.description}</p>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex flex-col gap-6 items-center">
                                            <button
                                                onClick={() => toggleLike(product.id)}
                                                className="flex flex-col items-center gap-1 group cursor-pointer"
                                            >
                                                <div className={`w-12 h-12 rounded-full backdrop-blur-md flex items-center justify-center transition-all ${product.is_liked ? 'bg-red-500 scale-110' : 'bg-white/10 group-hover:bg-red-500/80'}`}>
                                                    <span className={`text-xl ${product.is_liked ? 'animate-bounce' : ''}`}>❤️</span>
                                                </div>
                                                <span className="text-xs font-bold text-white shadow-sm">{product.likes_count || 0}</span>
                                            </button>

                                            <button
                                                onClick={() => fetchComments(product.id)}
                                                className="flex flex-col items-center gap-1 group cursor-pointer"
                                            >
                                                <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center transition-all group-hover:bg-indigo-500/80">
                                                    <span className="text-white text-xl">💬</span>
                                                </div>
                                                <span className="text-xs font-bold text-white shadow-sm">{product.comments_count || 0}</span>
                                            </button>

                                            <button
                                                onClick={() => navigate(`/store/${product.tenant?.slug}`)}
                                                className="flex flex-col items-center gap-1 group"
                                            >
                                                <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center transition-all group-hover:bg-indigo-500/80">
                                                    <span className="text-white text-xl">🏪</span>
                                                </div>
                                                <span className="text-[10px] font-bold text-white uppercase tracking-widest">Store</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Shop Now Bar */}
                                    <div className="mt-6 p-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 flex items-center justify-between">
                                        <div>
                                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-0.5">NOW SHOPPABLE</p>
                                            <p className="text-xl font-black text-white">{parseFloat(product.base_price).toLocaleString()} <span className="text-xs">ETB</span></p>
                                        </div>
                                        <button
                                            onClick={() => navigate(`/store/${product.tenant?.slug}`)} // Or open a checkout modal later
                                            className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white font-black rounded-xl transition-all shadow-lg active:scale-95"
                                        >
                                            SHOP NOW 🛒
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Comments Side Panel/Overlay */}
                            {showComments && currentIndex === idx && (
                                <div className="absolute inset-y-0 right-0 w-full md:w-[400px] bg-black/90 backdrop-blur-2xl z-[300] border-l border-white/10 flex flex-col animate-in slide-in-from-right duration-300">
                                    <div className="p-6 border-b border-white/10 flex items-center justify-between">
                                        <h3 className="text-xl font-bold text-white">Comments ({product.comments_count || 0})</h3>
                                        <button onClick={() => setShowComments(false)} className="text-white opacity-50 hover:opacity-100 text-2xl transition-opacity">✕</button>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                                        {comments.length === 0 ? (
                                            <div className="h-full flex flex-col items-center justify-center text-gray-500">
                                                <span className="text-4xl mb-4">💬</span>
                                                <p>No comments yet. Be the first!</p>
                                            </div>
                                        ) : (
                                            comments.map(comment => (
                                                <div key={comment.id} className="flex gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex-shrink-0 flex items-center justify-center font-bold text-white text-xs">
                                                        {comment.user?.name?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="font-bold text-white text-sm">{comment.user?.name}</span>
                                                            <span className="text-[10px] text-gray-500">{new Date(comment.created_at).toLocaleDateString()}</span>
                                                        </div>
                                                        <p className="text-gray-300 text-sm leading-relaxed">{comment.content}</p>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>

                                    <div className="p-6 border-t border-white/10 bg-black/50">
                                        <form onSubmit={(e) => handlePostComment(e, product.id)} className="flex gap-2">
                                            <input
                                                type="text"
                                                value={newComment}
                                                onChange={(e) => setNewComment(e.target.value)}
                                                placeholder="Add a comment..."
                                                className="flex-1 bg-white/10 border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-colors"
                                            />
                                            <button
                                                type="submit"
                                                disabled={postingComment || !newComment.trim()}
                                                className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-indigo-500 transition-colors disabled:opacity-50"
                                            >
                                                {postingComment ? '...' : 'Post'}
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}

                {loadingMore && (
                    <div className="h-screen w-full flex items-center justify-center bg-black/50 backdrop-blur-sm -mt-[100vh] relative z-[400] pointer-events-none">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-white font-bold animate-pulse">Loading next batch...</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Sidebar Desktop Info (Optional Aesthetic) */}
            <div className="hidden md:flex w-80 bg-zinc-900/50 backdrop-blur-3xl border-l border-white/10 p-8 flex-col justify-center">
                <div className="space-y-8 animate-in slide-in-from-right duration-700">
                    <div>
                        <span className="text-4xl">✨</span>
                        <h1 className="text-3xl font-black text-white mt-4 tracking-tight leading-tight">
                            Discover <span className="text-indigo-500">Furniture</span> through Video.
                        </h1>
                        <p className="text-gray-400 mt-4 leading-relaxed">
                            Watch real, short-form demonstrations from verified showrooms across the country. Scroll to explore.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VideoFeed;
