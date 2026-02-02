import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Select from './Select';

const ProductConfigurator = ({ productId, onConfigurationChange }) => {
    const [product, setProduct] = useState(null);
    const [selections, setSelections] = useState({});
    const [estimates, setEstimates] = useState(null);
    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await api.get(`/products`);
                // Find the specific template product (In a real app, this would be a specific show page)
                const target = response.data.find(p => p.id === productId || p.is_template);
                if (target) {
                    setProduct(target);
                    // Initialize selections with first available options
                    const initial = {};
                    Object.entries(target.config_options || {}).forEach(([key, values]) => {
                        initial[key] = values[0];
                    });
                    setSelections(initial);
                }
            } catch (err) {
                console.error("Failed to fetch product for configuration", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [productId]);

    useEffect(() => {
        if (product && Object.keys(selections).length > 0) {
            getEstimate();
        }
    }, [selections, product]);

    const getEstimate = async () => {
        try {
            const response = await api.post(`/products/${product.id}/estimate`, { selections });
            if (response.data.valid) {
                setEstimates(response.data.estimates);
                setErrors([]);
                if (onConfigurationChange) onConfigurationChange(selections, response.data.estimates);
            }
        } catch (err) {
            if (err.response?.status === 422) {
                setErrors(err.response.data.errors);
            }
        }
    };

    const handleOptionChange = (e) => {
        const { name, value } = e.target;
        setSelections(prev => ({ ...prev, [name]: value }));
    };

    if (loading) return <div className="animate-pulse h-64 bg-gray-50 rounded-3xl" />;
    if (!product) return <div>Base product not found.</div>;

    return (
        <div className="glass-card p-8 rounded-3xl shadow-xl space-y-8 animate-in fade-in duration-500">
            <div className="border-b border-gray-100 pb-6">
                <h2 className="text-3xl font-black gradient-text mb-2">Configure Your Intent</h2>
                <p className="text-gray-500">We don't just sell, we build for you. Start your customization below.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Configuration Inputs */}
                <div className="space-y-6">
                    {Object.entries(product.config_options || {}).map(([key, values]) => (
                        <Select
                            key={key}
                            label={key}
                            name={key}
                            value={selections[key]}
                            onChange={handleOptionChange}
                            options={values}
                            required
                        />
                    ))}

                    {errors.length > 0 && (
                        <div className="p-4 bg-amber-50 border-l-4 border-amber-500 rounded-xl">
                            <ul className="list-disc list-inside text-sm text-amber-700 space-y-1">
                                {errors.map((error, idx) => (
                                    <li key={idx} className="font-medium">{error}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                {/* Live Output */}
                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-3xl text-white shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[350px]">
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-6">
                            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Live Estimate</span>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <p className="text-indigo-100 text-sm font-medium mb-1">Estimated Value Range</p>
                                <p className="text-5xl font-black mb-2">
                                    {estimates ? `${estimates.price.toLocaleString()} ETB` : 'Calculating...'}
                                </p>
                                <p className="text-indigo-200 text-xs italic">*Final price confirmed after design review.</p>
                            </div>

                            <div>
                                <p className="text-indigo-100 text-sm font-medium mb-1">Production Lead Time</p>
                                <p className="text-3xl font-black">
                                    {estimates ? `${estimates.days} Working Days` : '--'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 pt-8 border-t border-white/10 mt-auto">
                        <button
                            disabled={errors.length > 0}
                            className={`w-full py-4 rounded-2xl font-black transition-all transform active:scale-95 shadow-xl ${errors.length > 0
                                    ? 'bg-white/10 text-white/30 cursor-not-allowed'
                                    : 'bg-white text-indigo-700 hover:bg-indigo-50 hover:-translate-y-1 shadow-indigo-900/40'
                                }`}
                        >
                            Confirm Interest & Start Intent →
                        </button>
                    </div>

                    {/* Background Decorative Element */}
                    <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 text-center">
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <span className="text-2xl block mb-2">🚚</span>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Verified Delivery</p>
                    <p className="text-sm font-medium text-gray-800">Professional Handling</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <span className="text-2xl block mb-2">🛡️</span>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Warranty Shield</p>
                    <p className="text-sm font-medium text-gray-800">Structural Protection</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <span className="text-2xl block mb-2">✍️</span>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Custom Specs</p>
                    <p className="text-sm font-medium text-gray-800">Tailored to Your Space</p>
                </div>
            </div>
        </div>
    );
};

export default ProductConfigurator;
