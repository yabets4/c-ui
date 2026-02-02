import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const BranchManagement = () => {
    const [branch, setBranch] = useState(null);
    const [locations, setLocations] = useState({ cities: [], subcities: [] });
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        branch_name: '',
        city_id: '',
        subcity_id: '',
        phone: '',
        whatsapp: '',
        telegram: '',
        pickup_available: true,
        delivery_available: true
    });
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [branchRes, locationRes] = await Promise.all([
                api.get('/branches'),
                api.get('/locations')
            ]);
            // Take the first branch if exists
            const existingBranch = branchRes.data.length > 0 ? branchRes.data[0] : null;
            setBranch(existingBranch);
            setLocations(locationRes.data);

            if (existingBranch) {
                setFormData({
                    branch_name: existingBranch.branch_name,
                    city_id: existingBranch.city_id,
                    subcity_id: existingBranch.subcity_id,
                    phone: existingBranch.phone || '',
                    whatsapp: existingBranch.whatsapp || '',
                    telegram: existingBranch.telegram || '',
                    pickup_available: !!existingBranch.pickup_available,
                    delivery_available: !!existingBranch.delivery_available
                });
            }
        } catch (err) {
            console.error('Failed to fetch branch data', err);
            setError('Failed to load branch details. Please refresh.');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            if (isEditing && branch) {
                await api.put(`/branches/${branch.id}`, formData);
            } else {
                await api.post('/branches', formData);
            }
            setShowForm(false);
            setIsEditing(false);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save branch.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete your store branch? This cannot be undone.')) return;
        try {
            await api.delete(`/branches/${id}`);
            setBranch(null);
            setFormData({
                branch_name: '',
                city_id: '',
                subcity_id: '',
                phone: '',
                whatsapp: '',
                telegram: '',
                pickup_available: true,
                delivery_available: true
            });
            fetchData();
        } catch (err) {
            setError('Failed to delete branch.');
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
        <div className="max-w-4xl mx-auto py-8 px-4 animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold gradient-text">My Store Presence</h1>
                    <p className="text-gray-500 mt-1">Configure your primary physical location and contact info.</p>
                </div>
                {!branch && !showForm && (
                    <button
                        onClick={() => { setShowForm(true); setIsEditing(false); }}
                        className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                    >
                        + Post Location
                    </button>
                )}
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg">
                    {error}
                </div>
            )}

            {showForm ? (
                <div className="glass-card p-8 rounded-3xl border border-white/20 mb-12 animate-in slide-in-from-top duration-300">
                    <h2 className="text-xl font-bold mb-6 text-gray-800">{isEditing ? 'Update Location Details' : 'Post Your Store Location'}</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Store / Branch Name</label>
                            <input
                                type="text"
                                name="branch_name"
                                required
                                placeholder="e.g. Merkato Main Showroom"
                                value={formData.branch_name}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">City</label>
                            <select
                                name="city_id"
                                required
                                value={formData.city_id}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                            >
                                <option value="">Select City</option>
                                {locations.cities.map(city => (
                                    <option key={city.id} value={city.id}>{city.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Subcity</label>
                            <select
                                name="subcity_id"
                                required
                                value={formData.subcity_id}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                            >
                                <option value="">Select Subcity</option>
                                {locations.subcities.map(sc => (
                                    <option key={sc.id} value={sc.id}>{sc.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
                            <input
                                type="text"
                                name="phone"
                                placeholder="+251..."
                                value={formData.phone}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Telegram (Username)</label>
                            <input
                                type="text"
                                name="telegram"
                                placeholder="@username"
                                value={formData.telegram}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                            />
                        </div>

                        <div className="flex gap-8 mt-2">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    name="pickup_available"
                                    checked={formData.pickup_available}
                                    onChange={handleInputChange}
                                    className="w-5 h-5 accent-purple-600"
                                />
                                <span className="text-gray-700 font-medium group-hover:text-purple-600 transition-colors">Pickup Available</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    name="delivery_available"
                                    checked={formData.delivery_available}
                                    onChange={handleInputChange}
                                    className="w-5 h-5 accent-purple-600"
                                />
                                <span className="text-gray-700 font-medium group-hover:text-purple-600 transition-colors">Delivery Available</span>
                            </label>
                        </div>

                        <div className="md:col-span-2 flex justify-end gap-4 mt-4">
                            <button
                                type="button"
                                onClick={() => { setShowForm(false); setIsEditing(false); }}
                                className="px-6 py-3 border-2 border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-10 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:shadow-lg hover:scale-105 transition-all active:scale-95"
                            >
                                {isEditing ? 'Update Location' : 'Post Location ✨'}
                            </button>
                        </div>
                    </form>
                </div>
            ) : branch ? (
                <div className="max-w-2xl">
                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 relative group overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100 rounded-full -mr-16 -mt-16 opacity-20"></div>

                        <div className="flex justify-between items-start relative z-10">
                            <div>
                                <h3 className="text-2xl font-black text-gray-900 mb-2">{branch.branch_name}</h3>
                                <div className="space-y-3 text-gray-600">
                                    <p className="flex items-center gap-3">
                                        <span className="text-xl">📍</span>
                                        <span className="font-medium text-lg">{branch.city?.name}, {branch.subcity?.name}</span>
                                    </p>
                                    {branch.phone && (
                                        <p className="flex items-center gap-3">
                                            <span className="text-xl">📞</span>
                                            <span className="font-medium">{branch.phone}</span>
                                        </p>
                                    )}
                                    <div className="flex gap-3 mt-6">
                                        {branch.pickup_available && (
                                            <span className="text-xs font-bold px-3 py-1 bg-green-50 text-green-600 rounded-full border border-green-100 shadow-sm">✓ PICKUP</span>
                                        )}
                                        {branch.delivery_available && (
                                            <span className="text-xs font-bold px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-100 shadow-sm">✓ DELIVERY</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <button
                                    onClick={() => { setShowForm(true); setIsEditing(true); }}
                                    className="px-6 py-2 bg-gray-50 text-purple-600 font-bold rounded-xl hover:bg-purple-600 hover:text-white border-2 border-purple-100 transition-all shadow-sm"
                                >
                                    Edit Details
                                </button>
                                <button
                                    onClick={() => handleDelete(branch.id)}
                                    className="px-6 py-2 text-gray-300 hover:text-red-500 font-bold transition-all text-sm"
                                >
                                    Remove Branch
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="py-20 text-center glass-card rounded-3xl border-2 border-dashed border-gray-200">
                    <p className="text-gray-400 text-lg">No branch registered for your store.</p>
                    <button onClick={() => setShowForm(true)} className="text-purple-600 font-bold mt-2 hover:underline">Click here to register your primary location →</button>
                </div>
            )}
        </div>
    );
};

export default BranchManagement;
