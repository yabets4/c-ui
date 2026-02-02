import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const OrderManagement = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userRole, setUserRole] = useState('buyer');

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const response = await api.get('/orders');
            setOrders(response.data);

            // Check user role from the first order or a separate user call
            const userRes = await api.get('/user');
            setUserRole(userRes.data.role);
        } catch (err) {
            console.error('Failed to fetch orders', err);
            setError('Failed to load orders.');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await api.patch(`/orders/${id}/status`, { status: newStatus });
            fetchOrders();
        } catch (err) {
            alert('Failed to update status.');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const isTenant = userRole === 'tenant' || userRole === 'admin';

    return (
        <div className="max-w-6xl mx-auto py-8 px-4 animate-in fade-in duration-500">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">{isTenant ? 'Store Orders' : 'My Orders'}</h1>
                <p className="text-gray-500 mt-1">
                    {isTenant ? 'Manage customer orders and status tracking.' : 'Track your furniture purchases and delivery status.'}
                </p>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg">
                    {error}
                </div>
            )}

            <div className="space-y-4">
                {orders.length === 0 ? (
                    <div className="py-20 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 text-gray-400">
                        No orders found.
                    </div>
                ) : (
                    orders.map(order => (
                        <div key={order.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="text-xs font-bold px-2 py-0.5 bg-gray-100 text-gray-600 rounded">#{order.id.toString().padStart(5, '0')}</span>
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${order.status === 'completed' ? 'bg-green-100 text-green-600' :
                                            order.status === 'pending' ? 'bg-amber-100 text-amber-600' :
                                                'bg-blue-100 text-blue-600'
                                        }`}>
                                        {order.status}
                                    </span>
                                    <span className="text-gray-400 text-xs">{new Date(order.created_at).toLocaleDateString()}</span>
                                </div>
                                <h3 className="font-bold text-gray-900 text-lg">
                                    {isTenant ? order.user?.name : order.tenant?.name}
                                </h3>
                                <div className="mt-2 text-sm text-gray-500">
                                    {order.items?.map(item => (
                                        <div key={item.id} className="flex gap-2">
                                            <span>{item.quantity}x</span>
                                            <span>{item.product?.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="text-right">
                                <p className="text-2xl font-bold text-indigo-600 mb-2">{parseFloat(order.total_price || 0).toLocaleString()} ETB</p>

                                {isTenant && order.status !== 'completed' && order.status !== 'cancelled' && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleStatusUpdate(order.id, 'confirmed')}
                                            className="px-4 py-1.5 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-lg hover:bg-indigo-100 transition-colors"
                                        >
                                            Confirm
                                        </button>
                                        <button
                                            onClick={() => handleStatusUpdate(order.id, 'completed')}
                                            className="px-4 py-1.5 bg-green-50 text-green-600 text-xs font-bold rounded-lg hover:bg-green-100 transition-colors"
                                        >
                                            Complete
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default OrderManagement;
