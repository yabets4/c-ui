import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const PaymentStatus = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const status = searchParams.get('payment');

    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center">
            {status === 'success' ? (
                <div className="space-y-6">
                    <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-5xl mx-auto animate-bounce">
                        ✓
                    </div>
                    <h1 className="text-4xl font-black text-gray-900">Payment Successful!</h1>
                    <p className="text-xl text-gray-600 max-w-md">
                        Your subscription has been upgraded. You now have access to premium features and discovery boosts.
                    </p>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="px-8 py-3 bg-gray-900 text-white font-bold rounded-2xl hover:bg-black transition-all"
                    >
                        Back to Dashboard
                    </button>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-5xl mx-auto">
                        ✕
                    </div>
                    <h1 className="text-4xl font-black text-gray-900">Payment Failed</h1>
                    <p className="text-xl text-gray-600 max-w-md">
                        Something went wrong during the transaction. Don't worry, no funds were deducted if the checkout didn't complete.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={() => navigate('/subscription')}
                            className="px-8 py-3 bg-purple-600 text-white font-bold rounded-2xl hover:bg-purple-700 transition-all"
                        >
                            Try Again
                        </button>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-8 py-3 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                        >
                            Dashboard
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentStatus;
