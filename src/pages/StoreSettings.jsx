import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useTheme } from '../components/ThemeProvider';

const StoreSettings = () => {
    const { applyTheme } = useTheme();
    const [settings, setSettings] = useState({
        name: '',
        description: '',
        theme_color: '#6366f1',
        allow_custom_branding: false
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await api.get('/tenant/settings');
                setSettings({
                    name: response.data.name || '',
                    description: response.data.description || '',
                    theme_color: response.data.theme_color || '#6366f1',
                    allow_custom_branding: response.data.allow_custom_branding
                });
            } catch (err) {
                console.error("Failed to fetch store settings", err);
                setMessage({ type: 'error', text: 'Failed to load settings.' });
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);
        try {
            await api.put('/tenant/settings', settings);
            setMessage({ type: 'success', text: 'Store settings updated successfully!' });

            // Apply branding immediately to the current view if allowed
            if (settings.allow_custom_branding) {
                applyTheme(settings.theme_color);
            }
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to save settings.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black">Store <span className="gradient-text">Settings</span></h1>
                    <p className="text-gray-500 font-medium">Manage your showroom branding and public information.</p>
                </div>
                <button
                    onClick={() => navigate('/dashboard')}
                    className="text-gray-400 font-bold hover:text-gray-600 transition-colors"
                >
                    ← Back to Dashboard
                </button>
            </div>

            {message && (
                <div className={`p-4 rounded-2xl border-2 flex items-center gap-3 animate-slide-up ${message.type === 'success' ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'
                    }`}>
                    <span>{message.type === 'success' ? '✅' : '❌'}</span>
                    <p className="font-bold">{message.text}</p>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <form onSubmit={handleSave} className="glass-card p-8 rounded-3xl shadow-xl space-y-6">
                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Showroom Name</label>
                            <input
                                type="text"
                                value={settings.name}
                                onChange={e => setSettings({ ...settings, name: e.target.value })}
                                className="input-modern"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Store Description</label>
                            <textarea
                                value={settings.description}
                                onChange={e => setSettings({ ...settings, description: e.target.value })}
                                className="input-modern min-h-[120px] resize-none"
                                placeholder="Tell buyers about your premium furniture collections..."
                            />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">Brand Identity</label>
                                {!settings.allow_custom_branding && (
                                    <span className="text-[10px] font-black bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full uppercase tracking-widest">
                                        ⭐ Required Gold Plan
                                    </span>
                                )}
                            </div>

                            <div className={`p-6 rounded-2xl border-2 transition-all ${!settings.allow_custom_branding ? 'bg-gray-50 border-gray-100 opacity-60' : 'bg-white border-purple-100'
                                }`}>
                                <div className="flex items-center gap-6">
                                    <div className="relative group">
                                        <input
                                            type="color"
                                            value={settings.theme_color}
                                            onChange={e => setSettings({ ...settings, theme_color: e.target.value })}
                                            disabled={!settings.allow_custom_branding}
                                            className="w-16 h-16 rounded-2xl cursor-pointer border-4 border-white shadow-lg overflow-hidden disabled:cursor-not-allowed"
                                        />
                                        <div className="absolute inset-0 rounded-2xl pointer-events-none group-hover:ring-4 ring-purple-500/20 transition-all"></div>
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-800">Primary Color</p>
                                        <p className="text-sm text-gray-500">This will skin your showroom and product badges.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {saving ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Saving Changes...
                                </>
                            ) : (
                                <>💾 Save Store Settings</>
                            )}
                        </button>
                    </form>
                </div>

                <div className="space-y-6">
                    <div className="glass-card p-6 rounded-3xl border-2 border-purple-50 shadow-lg">
                        <h3 className="font-black text-gray-800 mb-4 uppercase text-xs tracking-widest">Live Preview</h3>
                        <div className="space-y-4">
                            <div className="bg-white p-4 rounded-2xl border-2 border-slate-50 shadow-sm relative overflow-hidden group">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold"
                                        style={{ backgroundColor: settings.allow_custom_branding ? settings.theme_color : '#6366f1' }}
                                    >
                                        M
                                    </div>
                                    <div className="flex-1">
                                        <div className="h-4 w-24 bg-gray-100 rounded mb-1"></div>
                                        <div className="h-3 w-32 bg-gray-50 rounded"></div>
                                    </div>
                                    <div
                                        className="px-2 py-0.5 rounded-full text-[10px] font-black text-white"
                                        style={{ backgroundColor: settings.allow_custom_branding ? settings.theme_color : '#6366f1' }}
                                    >
                                        LIVE
                                    </div>
                                </div>
                            </div>

                            <button
                                className="w-full py-3 rounded-xl text-white font-bold transition-all shadow-sm"
                                style={{ backgroundColor: settings.allow_custom_branding ? settings.theme_color : '#6366f1' }}
                            >
                                Shop Button
                            </button>
                        </div>
                    </div>

                    {!settings.allow_custom_branding && (
                        <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-8 rounded-3xl shadow-xl text-white">
                            <h3 className="text-xl font-black mb-2">Upgrade for Branding</h3>
                            <p className="text-sm opacity-90 mb-6 font-medium leading-relaxed">
                                Establish your professional identity. Silver and Gold plans allow you to pick your own colors!
                            </p>
                            <button className="w-full py-3 bg-white text-orange-600 font-black rounded-xl hover:scale-105 transition-all active:scale-95">
                                View Pricing ✨
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StoreSettings;
