import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Select from '../../components/Select';

const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        category: 'Living Room',
        material: 'Wood (Solid)',
        brand: 'Local Craft',
        type: 'Sofa / Couch',
        room: 'Living Room',
        condition: 'New',
        color: 'Natural Wood',
        usage: 'Indoor',
        warranty: '1 Year',
        delivery_options: 'Paid Delivery (Calculated)',
        base_price: '',
        description: '',
        is_custom: false,
        video_url: ''
    });
    const [videoFile, setVideoFile] = useState(null);
    const [videoPreview, setVideoPreview] = useState(null);
    const [videoMode, setVideoMode] = useState('link'); // 'link' or 'upload'
    const [error, setError] = useState(null);
    const [selectedImages, setSelectedImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const navigate = useNavigate();

    // Popular options (most commonly used)
    const popularCategories = ['Living Room', 'Bedroom', 'Office'];
    const otherCategories = ['Kitchen & Dining', 'Outdoor', 'Traditional / Heritage'];

    const popularMaterials = ['Wood (Solid)', 'Metal', 'Fabric'];
    const otherMaterials = ['Wood (MDF)', 'Leather', 'Plastic / Synthetic', 'Glass'];

    const popularBrands = ['Local Craft', 'Zema Furniture', 'Modern Home'];
    const otherBrands = ['Debub Furniture', 'Ethio-Furnish', 'Custom Build', 'Other'];

    const popularTypes = ['Sofa / Couch', 'Dining Table', 'Bed Frame', 'Office Chair'];
    const otherTypes = ['Armchair', 'Coffee Table', 'Dining Chair', 'Mattress', 'Wardrobe / Closet', 'Nightstand', 'Office Desk', 'Bookshelf', 'TV Stand', 'Shoe Rack', 'Mirror', 'Decorative'];

    const popularRooms = ['Living Room', 'Bedroom', 'Home Office'];
    const otherRooms = ['Dining Room', 'Kitchen', 'Entryway', 'Patio / Balcony', 'Commercial Space'];

    const popularColors = ['Natural Wood', 'Black', 'White', 'Grey'];
    const otherColors = ['Walnut', 'Oak', 'Beige', 'Brown', 'Blue', 'Green', 'Red', 'Gold', 'Silver', 'Multi-color'];

    const conditions = ['New', 'Refurbished', 'Used (Like New)', 'Used (Fair)'];
    const usageTypes = ['Indoor', 'Outdoor', 'Both'];

    const popularWarranties = ['1 Year', '2 Years', 'No Warranty'];
    const otherWarranties = ['6 Months', '3 Years', '5+ Years', 'Lifetime Warranty'];

    const popularDelivery = ['Paid Delivery (Calculated)', 'Free Delivery in Addis'];
    const otherDelivery = ['Self-Pickup Only', 'Nationwide Shipping', 'Delivery Negotiable'];

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [productRes, branchRes] = await Promise.all([
                api.get('/products'),
                api.get('/branches')
            ]);
            setProducts(productRes.data);
            setBranches(branchRes.data);
            if (branchRes.data.length === 0) {
                setError('You must post a location before you can post furniture listings.');
            }
        } catch (err) {
            console.error('Failed to fetch product data', err);
            setError('Failed to load showroom. Please refresh.');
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

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        const validFiles = files.filter(file => file.type === 'image/jpeg' || file.type === 'image/png');

        if (validFiles.length < files.length) {
            setError('Some files were ignored. Only JPG and PNG images are allowed.');
        }

        setSelectedImages(prev => [...prev, ...validFiles]);

        // Generate previews
        const newPreviews = validFiles.map(file => URL.createObjectURL(file));
        setImagePreviews(prev => [...prev, ...newPreviews]);
    };

    const removeImage = (index) => {
        setSelectedImages(prev => prev.filter((_, i) => i !== index));
        setImagePreviews(prev => {
            const newPreviews = prev.filter((_, i) => i !== index);
            URL.revokeObjectURL(prev[index]);
            return newPreviews;
        });
    };

    const handleVideoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 20 * 1024 * 1024) {
                setError('Video file is too large. Max size is 20MB.');
                return;
            }
            setVideoFile(file);
            setVideoPreview(URL.createObjectURL(file));
        }
    };

    const removeVideo = () => {
        setVideoFile(null);
        if (videoPreview) URL.revokeObjectURL(videoPreview);
        setVideoPreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (selectedImages.length < 2) {
            setError('You must upload at least 2 images.');
            return;
        }

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            const value = formData[key];
            if (typeof value === 'boolean') {
                data.append(key, value ? '1' : '0');
            } else {
                data.append(key, value);
            }
        });
        selectedImages.forEach((image) => {
            data.append('images[]', image);
        });

        if (videoMode === 'upload' && videoFile) {
            data.append('video_file', videoFile);
        } else if (videoMode === 'link' && formData.video_url) {
            data.append('video_url', formData.video_url);
        }

        try {
            await api.post('/products', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setShowForm(false);
            setFormData({
                name: '',
                category: 'Living Room',
                material: 'Wood (Solid)',
                brand: 'Local Craft',
                type: 'Sofa / Couch',
                room: 'Living Room',
                condition: 'New',
                color: 'Natural Wood',
                usage: 'Indoor',
                warranty: '1 Year',
                delivery_options: 'Paid Delivery (Calculated)',
                base_price: '',
                description: '',
                is_custom: false,
                video_url: ''
            });
            setSelectedImages([]);
            setImagePreviews([]);
            setVideoFile(null);
            setVideoPreview(null);
            fetchData();
        } catch (err) {
            if (err.response?.status === 422 && err.response.data.errors) {
                const errorMessages = Object.values(err.response.data.errors).flat();
                setError(errorMessages.join(' '));
            } else {
                setError(err.response?.data?.message || 'Failed to post furniture.');
            }
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this listing?')) return;
        try {
            await api.delete(`/products/${id}`);
            fetchData();
        } catch (err) {
            setError('Failed to delete listing.');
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
                    <h1 className="text-3xl font-bold gradient-text">My Showroom</h1>
                    <p className="text-gray-500 mt-1">Manage your shop listings and public offerings.</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    disabled={branches.length === 0}
                    className={`px-6 py-2.5 font-bold rounded-xl shadow-lg transition-all ${branches.length === 0
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100'
                        }`}
                >
                    {showForm ? 'Cancel' : 'Post Furniture ✨'}
                </button>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg flex justify-between items-center">
                    <span>{error}</span>
                    {error.includes('location') && (
                        <button onClick={() => navigate('/branches')} className="text-sm font-bold underline">Post Location →</button>
                    )}
                </div>
            )}

            {showForm && (
                <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 mb-12 animate-in slide-in-from-top duration-300">
                    <h2 className="text-xl font-bold mb-6">Product Details & Specifications</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Product Name</label>
                            <input
                                type="text"
                                name="name"
                                required
                                placeholder="e.g. Handmade Oak Coffee Table"
                                value={formData.name}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>

                        <Select
                            label="Brand"
                            name="brand"
                            value={formData.brand}
                            onChange={handleInputChange}
                            popularOptions={popularBrands}
                            options={otherBrands}
                            required
                        />

                        <Select
                            label="General Category"
                            name="category"
                            value={formData.category}
                            onChange={handleInputChange}
                            popularOptions={popularCategories}
                            options={otherCategories}
                            required
                        />

                        <Select
                            label="Furniture Type"
                            name="type"
                            value={formData.type}
                            onChange={handleInputChange}
                            popularOptions={popularTypes}
                            options={otherTypes}
                            required
                        />

                        <Select
                            label="Ideal Room"
                            name="room"
                            value={formData.room}
                            onChange={handleInputChange}
                            popularOptions={popularRooms}
                            options={otherRooms}
                            required
                        />

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Condition</label>
                            <select
                                name="condition"
                                required
                                value={formData.condition}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            >
                                {conditions.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        <Select
                            label="Main Material"
                            name="material"
                            value={formData.material}
                            onChange={handleInputChange}
                            popularOptions={popularMaterials}
                            options={otherMaterials}
                            required
                        />

                        <Select
                            label="Primary Color"
                            name="color"
                            value={formData.color}
                            onChange={handleInputChange}
                            popularOptions={popularColors}
                            options={otherColors}
                            required
                        />

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Place of Use</label>
                            <select
                                name="usage"
                                required
                                value={formData.usage}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            >
                                {usageTypes.map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                        </div>

                        <Select
                            label="Warranty Period"
                            name="warranty"
                            value={formData.warranty}
                            onChange={handleInputChange}
                            popularOptions={popularWarranties}
                            options={otherWarranties}
                            required
                        />

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Furniture Price (ETB)</label>
                            <input
                                type="number"
                                name="base_price"
                                required
                                placeholder="0.00"
                                value={formData.base_price}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-indigo-600"
                            />
                        </div>

                        <Select
                            label="Delivery Option"
                            name="delivery_options"
                            value={formData.delivery_options}
                            onChange={handleInputChange}
                            popularOptions={popularDelivery}
                            options={otherDelivery}
                            required
                            className="md:col-span-2"
                        />

                        <div className="md:col-span-3">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Detailed Description</label>
                            <textarea
                                name="description"
                                rows="3"
                                placeholder="Mention unique features, dimensions, care instructions, etc."
                                value={formData.description}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                            ></textarea>
                        </div>

                        {/* Short Video Section */}
                        <div className="md:col-span-3 bg-indigo-50/30 p-6 rounded-3xl border-2 border-dashed border-indigo-100">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="font-bold text-gray-800">Short-form Video Demo</h3>
                                    <p className="text-xs text-gray-500">Showcase your furniture in action (optional).</p>
                                </div>
                                <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-200">
                                    <button
                                        type="button"
                                        onClick={() => setVideoMode('link')}
                                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${videoMode === 'link' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                                    >
                                        Social Link
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setVideoMode('upload')}
                                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${videoMode === 'upload' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                                    >
                                        Direct Upload
                                    </button>
                                </div>
                            </div>

                            {videoMode === 'link' ? (
                                <div className="space-y-3">
                                    <input
                                        type="url"
                                        name="video_url"
                                        value={formData.video_url}
                                        onChange={handleInputChange}
                                        placeholder="Paste TikTok or YouTube Shorts link here..."
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
                                    />
                                    <p className="text-[10px] text-gray-400 italic">E.g. https://www.tiktok.com/@user/video/1234... or https://youtube.com/shorts/...</p>
                                </div>
                            ) : (
                                <div className="flex items-center gap-4">
                                    {!videoPreview ? (
                                        <label className="flex-1 flex flex-col items-center justify-center h-32 border-2 border-dashed border-indigo-200 rounded-2xl bg-white hover:bg-indigo-50/50 cursor-pointer transition-all group">
                                            <span className="text-2xl mb-1">🎬</span>
                                            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Select Video Clip</span>
                                            <span className="text-[10px] text-gray-400 mt-1">MP4 or MOV, Max 20MB</span>
                                            <input type="file" accept="video/mp4,video/quicktime" className="hidden" onChange={handleVideoChange} />
                                        </label>
                                    ) : (
                                        <div className="flex-1 flex items-center justify-between p-4 bg-white border-2 border-indigo-100 rounded-2xl shadow-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center text-xl">🎞️</div>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-800 truncate max-w-[200px]">{videoFile?.name}</p>
                                                    <p className="text-[10px] text-gray-500">Ready to upload</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={removeVideo}
                                                className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="md:col-span-3">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Product Images (At least 2 required, JPG/PNG only)</label>
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                {imagePreviews.map((preview, idx) => (
                                    <div key={idx} className="relative group aspect-square rounded-2xl overflow-hidden border-2 border-gray-100 bg-gray-50">
                                        <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(idx)}
                                            className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                                {imagePreviews.length < 5 && (
                                    <label className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-indigo-200 rounded-2xl bg-indigo-50/30 hover:bg-indigo-50 hover:border-indigo-400 cursor-pointer transition-all group">
                                        <span className="text-3xl mb-1 group-hover:scale-110 transition-transform">📸</span>
                                        <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest text-center px-2">Add Image</span>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/png, image/jpeg"
                                            className="hidden"
                                            onChange={handleImageChange}
                                        />
                                    </label>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                name="is_custom"
                                checked={formData.is_custom}
                                onChange={handleInputChange}
                                className="w-5 h-5 accent-indigo-600"
                            />
                            <span className="text-gray-700 font-medium whitespace-nowrap">Available for custom sizes</span>
                        </div>

                        <div className="md:col-span-2 flex justify-end">
                            <button
                                type="submit"
                                className="px-10 py-3.5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95"
                            >
                                Post Furniture ✨
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.length === 0 ? (
                    <div className="col-span-full py-20 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                        <p className="text-gray-400 text-lg">Your showroom is empty.</p>
                        <button
                            onClick={() => branches.length > 0 ? setShowForm(true) : navigate('/branches')}
                            className="text-indigo-600 font-bold mt-2 hover:underline"
                        >
                            {branches.length > 0 ? 'Add your first product →' : 'Set up a branch first →'}
                        </button>
                    </div>
                ) : (
                    products.map(product => (
                        <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all group overflow-hidden">
                            <div className="h-48 bg-gray-100 flex items-center justify-center text-gray-300 relative">
                                {product.images && product.images.length > 0 ? (
                                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-4xl">🪑</span>
                                )}
                                {!product.is_approved && (
                                    <span className="absolute top-4 left-4 bg-amber-100/90 backdrop-blur-sm text-amber-600 text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm">PENDING APPROVAL</span>
                                )}
                                <button
                                    onClick={() => handleDelete(product.id)}
                                    className="absolute top-4 right-4 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all bg-white/90 p-1.5 rounded-lg backdrop-blur-sm shadow-sm"
                                >
                                    🗑️
                                </button>
                            </div>
                            <div className="p-5">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{product.category}</span>
                                    <span className="text-lg font-black text-gray-900">{parseFloat(product.base_price).toLocaleString()} ETB</span>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{product.name}</h3>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    <span className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full font-bold uppercase">{product.material}</span>
                                    <span className="text-[10px] px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full font-bold uppercase">{product.usage}</span>
                                    <span className="text-[10px] px-2 py-0.5 bg-amber-50 text-amber-600 rounded-full font-bold uppercase">{product.condition}</span>
                                </div>
                                <p className="text-sm text-gray-500 mt-3 line-clamp-2 min-h-[2.5rem] leading-relaxed">{product.description || 'No detailed description.'}</p>

                                <div className="mt-4 flex items-center justify-between text-[11px] text-gray-400 border-t border-gray-50 pt-4 font-medium italic">
                                    <span>Brand: {product.brand || 'Local Craft'}</span>
                                    {product.warranty && <span>🛡️ {product.warranty}</span>}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div >
    );
};

export default ProductManagement;
