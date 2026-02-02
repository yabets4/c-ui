import React, { useState, useRef, useEffect } from 'react';

const Select = ({
    label,
    name,
    value,
    onChange,
    options = [],
    popularOptions = [],
    required = false,
    placeholder = "Select an option",
    className = ""
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const selectRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (selectRef.current && !selectRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (optionValue) => {
        onChange({ target: { name, value: optionValue } });
        setIsOpen(false);
        setSearchTerm('');
    };

    const filteredOptions = options.filter(opt =>
        opt.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredPopular = popularOptions.filter(opt =>
        opt.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const displayValue = value || placeholder;
    const hasPopular = popularOptions.length > 0;

    return (
        <div className={`relative ${className}`} ref={selectRef}>
            {label && (
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}

            {/* Custom Select Trigger */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full px-4 py-2.5 bg-gradient-to-br from-gray-50 to-white border-2 rounded-xl 
                    text-left transition-all duration-200 flex items-center justify-between
                    ${isOpen
                        ? 'border-indigo-500 ring-4 ring-indigo-100 shadow-lg'
                        : 'border-gray-200 hover:border-indigo-300 hover:shadow-md'
                    }
                    ${!value ? 'text-gray-400' : 'text-gray-900 font-medium'}
                `}
            >
                <span className="truncate">{displayValue}</span>
                <svg
                    className={`w-5 h-5 text-indigo-600 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in slide-in-from-top duration-200">
                    {/* Search Input */}
                    <div className="p-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>

                    {/* Options List */}
                    <div className="max-h-64 overflow-y-auto custom-scrollbar">
                        {/* Popular Options */}
                        {hasPopular && filteredPopular.length > 0 && (
                            <div className="bg-gradient-to-br from-indigo-50 to-purple-50">
                                <div className="px-4 py-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
                                    <span>⭐</span>
                                    <span>Popular Choices</span>
                                </div>
                                {filteredPopular.map((option, idx) => (
                                    <button
                                        key={`popular-${idx}`}
                                        type="button"
                                        onClick={() => handleSelect(option)}
                                        className={`w-full px-4 py-3 text-left transition-all duration-150 flex items-center justify-between group
                                            ${value === option
                                                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold'
                                                : 'hover:bg-indigo-100 text-gray-700 font-medium'
                                            }
                                        `}
                                    >
                                        <span>{option}</span>
                                        {value === option && (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Other Options */}
                        {filteredOptions.length > 0 && (
                            <div className="bg-white">
                                {hasPopular && filteredPopular.length > 0 && (
                                    <div className="px-4 py-2 text-[10px] font-black text-gray-500 uppercase tracking-widest border-t border-gray-100">
                                        Other Options
                                    </div>
                                )}
                                {filteredOptions.map((option, idx) => (
                                    <button
                                        key={`option-${idx}`}
                                        type="button"
                                        onClick={() => handleSelect(option)}
                                        className={`w-full px-4 py-3 text-left transition-all duration-150 flex items-center justify-between
                                            ${value === option
                                                ? 'bg-gradient-to-r from-gray-700 to-gray-800 text-white font-bold'
                                                : 'hover:bg-gray-100 text-gray-700 font-medium'
                                            }
                                        `}
                                    >
                                        <span>{option}</span>
                                        {value === option && (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* No Results */}
                        {filteredOptions.length === 0 && filteredPopular.length === 0 && (
                            <div className="px-4 py-8 text-center text-gray-400">
                                <p className="text-sm">No options found</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Select;
