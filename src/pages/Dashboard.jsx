import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import ProductConfigurator from '../components/ProductConfigurator';
import { useTheme } from '../components/ThemeProvider';

const Dashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [subscription, setSubscription] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const { applyTheme } = useTheme();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [dashboardRes, subRes] = await Promise.all([
                    api.get('/dashboard'),
                    api.get('/tenant/subscription')
                ]);

                setDashboardData(dashboardRes.data);
                setSubscription(subRes.data);

                // Real-time branding application
                if (dashboardRes.data.allow_custom_branding && dashboardRes.data.tenant?.theme_color) {
                    applyTheme(dashboardRes.data.tenant.theme_color);
                }
            } catch (err) {
                console.error('Failed to fetch dashboard data', err);
                navigate('/login');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [navigate]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}></div>
                </div>
            </div>
        );
    }

    const { role, stats, tenant } = dashboardData;
    const isTenant = role === 'tenant' || role === 'admin';

    return (
        <div className="space-y-8 pb-12 animate-fade-in">
            {/* Welcome Header */}
            <div className="glass-card p-8 rounded-3xl shadow-xl">
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
                        <span className="text-3xl">{isTenant ? '🏪' : '👋'}</span>
                    </div>
                    <div>
                        <h1 className="text-4xl font-black">
                            {tenant ? (
                                <>Welcome back, <span className="gradient-text">{tenant.name}</span>!</>
                            ) : (
                                <span className="gradient-text">Welcome to FurnitureMeda!</span>
                            )}
                        </h1>
                        <p className="text-gray-600 mt-1 text-lg">
                            {isTenant ? "Manage your furniture showroom and track your performance." : "Explore the best furniture deals and manage your orders."}
                        </p>
                    </div>
                </div>
            </div>

            {/* Statistics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {isTenant ? (
                    <>
                        {/* Store Views */}
                        <div className="stat-card from-blue-500 to-indigo-600">
                            <div className="relative z-10">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-lg font-semibold opacity-90">Store Views</h3>
                                    <span className="text-3xl">👁️</span>
                                </div>
                                <p className="text-5xl font-black mb-1">{stats?.views || 0}</p>
                                <span className="text-sm opacity-80">Total lifecycle views</span>
                            </div>
                        </div>

                        {/* Active Orders */}
                        <div className="stat-card from-purple-500 to-pink-600">
                            <div className="relative z-10">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-lg font-semibold opacity-90">Active Orders</h3>
                                    <span className="text-3xl">📦</span>
                                </div>
                                <p className="text-5xl font-black mb-1">{stats?.active_orders || 0}</p>
                                <span className="text-sm opacity-80">Pending & Confirmed</span>
                            </div>
                        </div>

                        {/* Total Revenue */}
                        <div className="stat-card from-emerald-500 to-teal-600">
                            <div className="relative z-10">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-lg font-semibold opacity-90">Total Revenue</h3>
                                    <span className="text-3xl">💰</span>
                                </div>
                                <p className="text-5xl font-black mb-1">{stats?.total_revenue?.toLocaleString() || 0}</p>
                                <span className="text-sm opacity-80">ETB - Confirmed sales</span>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        {/* Become a Seller CTA */}
                        <div className="md:col-span-2 glass-card p-8 rounded-3xl shadow-xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full opacity-10 group-hover:scale-150 transition-transform duration-700 -translate-y-1/2 translate-x-1/2"></div>
                            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                                <div>
                                    <h3 className="text-3xl font-black mb-2">
                                        <span className="gradient-text">Become a Seller</span>
                                    </h3>
                                    <p className="text-gray-600 text-lg">Open your digital showroom and reach thousands of buyers.</p>
                                </div>
                                <Link
                                    to="/become-a-seller"
                                    className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 active:scale-95 whitespace-nowrap"
                                >
                                    Start Selling ✨
                                </Link>
                            </div>
                        </div>

                        {/* My Orders */}
                        <div className="glass-card p-8 rounded-3xl shadow-xl">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                                    <span className="text-2xl">📋</span>
                                </div>
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">My Orders</h3>
                            </div>
                            <p className="text-5xl font-black gradient-text mb-2">{stats?.order_count || 0}</p>
                            <Link to="/orders" className="text-purple-600 font-semibold hover:text-purple-700 transition-colors inline-flex items-center gap-1">
                                Manage Furniture Orders →
                            </Link>
                        </div>
                    </>
                )}
            </div>

            {/* Action Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {isTenant ? (
                    <>
                        {/* Quick Management */}
                        <div className="glass-card p-8 rounded-3xl shadow-xl">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                                    <span className="text-2xl">⚡</span>
                                </div>
                                <h3 className="text-2xl font-black">Store Actions</h3>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <Link to="/products" className="group p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl hover:from-purple-100 hover:to-pink-100 transition-all border-2 border-purple-100 hover:border-purple-300 hover:shadow-lg">
                                    <div className="text-3xl mb-2">➕</div>
                                    <div className="font-bold text-gray-800">Post Product</div>
                                </Link>
                                <Link to="/branches" className="group p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl hover:from-blue-100 hover:to-cyan-100 transition-all border-2 border-blue-100 hover:border-blue-300 hover:shadow-lg">
                                    <div className="text-3xl mb-2">🏢</div>
                                    <div className="font-bold text-gray-800">Post Location</div>
                                </Link>
                                <Link to="/orders" className="group p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl hover:from-green-100 hover:to-emerald-100 transition-all border-2 border-green-100 hover:border-green-300 hover:shadow-lg">
                                    <div className="text-3xl mb-2">📦</div>
                                    <div className="font-bold text-gray-800">View Orders</div>
                                </Link>
                                <Link to="/auctions" className="group p-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl hover:from-orange-100 hover:to-red-100 transition-all border-2 border-orange-100 hover:border-orange-300 hover:shadow-lg">
                                    <div className="text-3xl mb-2">🎯</div>
                                    <div className="font-bold text-gray-800">Promotions</div>
                                </Link>
                                <Link to="/settings" className="group p-6 bg-gradient-to-br from-slate-50 to-indigo-50 rounded-2xl hover:from-slate-100 hover:to-indigo-100 transition-all border-2 border-slate-100 hover:border-indigo-300 hover:shadow-lg">
                                    <div className="text-3xl mb-2">⚙️</div>
                                    <div className="font-bold text-gray-800">Store Settings</div>
                                </Link>
                            </div>
                        </div>

                        {/* Subscription Status Widget */}
                        <div className="glass-card p-8 rounded-3xl shadow-xl flex flex-col justify-between relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700"></div>

                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                                            <span className="text-2xl">💎</span>
                                        </div>
                                        <h3 className="text-2xl font-black">Plan Status</h3>
                                    </div>
                                    <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${subscription?.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {subscription?.status || 'Active'}
                                    </span>
                                </div>

                                <div className="space-y-4 mb-8">
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Current Tier</p>
                                            <p className="text-3xl font-black text-gray-800">{subscription?.tier?.name || 'Standard'}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Time Remaining</p>
                                            <p className={`text-xl font-black ${subscription?.days_left < 7 ? 'text-red-500 animate-pulse' : 'text-purple-600'}`}>
                                                {subscription?.days_left !== null ? `${subscription.days_left} Days` : 'Unlimited'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full bg-gradient-to-r from-purple-600 to-pink-600 transition-all duration-1000 ${subscription?.days_left < 7 ? 'from-red-500 to-orange-500' : ''}`}
                                            style={{ width: subscription?.days_left ? `${Math.min(100, (subscription.days_left / 30) * 100)}%` : '100%' }}
                                        ></div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate('/subscription')}
                                className="w-full py-4 bg-gray-900 text-white font-black rounded-2xl hover:bg-gray-800 transition-all active:scale-95 flex items-center justify-center gap-2 group"
                            >
                                <span>Renew or Upgrade Tier</span>
                                <span className="group-hover:translate-x-1 transition-transform">🚀</span>
                            </button>
                        </div>

                        {/* Inventory Status */}
                        <div className="glass-card p-8 rounded-3xl shadow-xl">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                                    <span className="text-2xl">📊</span>
                                </div>
                                <h3 className="text-2xl font-black">Inventory Status</h3>
                            </div>
                            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-2xl border-2 border-gray-200">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500 font-semibold mb-1">Total Products</p>
                                        <p className="text-4xl font-black gradient-text">{stats?.products || 0}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-full font-bold text-sm">
                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                            Live
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 mt-4 italic">* Real-time inventory tracking connected.</p>
                        </div>
                    </>
                ) : (
                    <div className="lg:col-span-2 space-y-8">
                        <ProductConfigurator productId={null} />
                        <div className="glass-card p-12 rounded-3xl shadow-xl text-center">
                            <div className="max-w-md mx-auto">
                                <h3 className="text-xl font-bold mb-3 text-gray-800">Looking for something already built?</h3>
                                <p className="text-gray-600 mb-6">Explore ready-to-ship items in the marketplace.</p>
                                <Link to="/" className="inline-block px-8 py-3 border-2 border-purple-600 text-purple-600 font-bold rounded-2xl hover:bg-purple-50 transition-all">
                                    Browse Showroom →
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
