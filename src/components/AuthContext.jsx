import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUser = async () => {
        try {
            const response = await api.get('/user');
            setUser(response.data);
        } catch (err) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUser();
    }, []);

    const login = async (credentials) => {
        await api.get('http://localhost:8000/sanctum/csrf-cookie');
        const response = await api.post('/login', credentials);
        setUser(response.data.user);
        return response.data;
    };

    const logout = async () => {
        await api.post('/logout');
        setUser(null);
        window.location.href = '/login';
    };

    const isTenant = user?.role === 'tenant' || user?.role === 'admin';

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, fetchUser, isTenant }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
