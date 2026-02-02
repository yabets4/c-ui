import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';

const Layout = () => {
    const { user, logout, isTenant } = useAuth();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
        }
    };

    return (
        <div className="min-h-screen">
            {/* Modern Glassmorphic Navigation */}
            <nav className="sticky top-0 z-50 glass-card border-b border-white/20">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex justify-between items-center gap-6">
                        {/* Premium Logo */}
                        <Link to="/" className="group flex items-center gap-3 shrink-0">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                                <span className="text-white text-xl font-bold">🪑</span>
                            </div>
                            <span className="text-2xl font-black gradient-text hidden md:block">FurnitureMeda</span>
                        </Link>

                        {/* Search Bar */}
                        <form onSubmit={handleSearch} className="flex-1 max-w-md relative group">
                            <input
                                type="text"
                                placeholder="Search furniture, categories..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-2.5 bg-white/50 backdrop-blur-md border border-white/30 rounded-2xl outline-none focus:ring-2 focus:ring-purple-500/50 focus:bg-white/80 transition-all duration-300 font-medium placeholder:text-gray-400"
                            />
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-purple-600 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <button
                                type="submit"
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl shadow-md opacity-0 group-focus-within:opacity-100 transition-all duration-300 hover:scale-105"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </button>
                        </form>

                        {/* Navigation Links */}
                        <div className="flex items-center gap-6">
                            <Link
                                to="/"
                                className="relative text-gray-700 hover:text-purple-600 font-semibold transition-all duration-300 group"
                            >
                                Home
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-pink-600 group-hover:w-full transition-all duration-300"></span>
                            </Link>
                            <Link
                                to="/discover"
                                className="relative text-gray-700 hover:text-purple-600 font-semibold transition-all duration-300 group flex items-center gap-1.5"
                            >
                                <span className="text-lg">🎬</span> Discover
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-pink-600 group-hover:w-full transition-all duration-300"></span>
                            </Link>
                            <Link
                                to="/dashboard"
                                className="relative text-gray-700 hover:text-purple-600 font-semibold transition-all duration-300 group"
                            >
                                Dashboard
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-pink-600 group-hover:w-full transition-all duration-300"></span>
                            </Link>

                            <Link
                                to="/messages"
                                className="relative text-gray-700 hover:text-purple-600 font-semibold transition-all duration-300 group flex items-center gap-1.5"
                            >
                                <span className="text-lg">📧</span> Inbox
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-pink-600 group-hover:w-full transition-all duration-300"></span>
                            </Link>

                            {!isTenant && (
                                <Link
                                    to="/become-a-seller"
                                    className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 active:scale-95"
                                >
                                    ✨ Become a Seller
                                </Link>
                            )}

                            {!user ? (
                                <>
                                    <Link
                                        to="/login"
                                        className="relative text-gray-700 hover:text-purple-600 font-semibold transition-all duration-300 group"
                                    >
                                        Login
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-pink-600 group-hover:w-full transition-all duration-300"></span>
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="px-5 py-2.5 border-2 border-purple-600 text-purple-600 font-bold rounded-xl hover:bg-purple-600 hover:text-white transition-all duration-300 hover:shadow-lg"
                                    >
                                        Register
                                    </Link>
                                </>
                            ) : (
                                <button
                                    onClick={logout}
                                    className="text-gray-500 font-bold hover:text-red-500 transition-colors"
                                >
                                    Logout
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="container mx-auto px-6 py-8">
                <Outlet />
            </main>

            {/* Decorative Background Elements */}
            <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
                <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
                <div className="absolute top-40 right-10 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
                <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '4s' }}></div>
            </div>
        </div>
    );
};

export default Layout;
