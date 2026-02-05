import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUser = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const res = await api.get('/user');
            setUser(res.data);
        } catch (err) {
            localStorage.removeItem('token');
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUser();
    }, []);

    const login = async (username, password) => {
        const res = await api.post('/auth/signin', { username, password });
        if (res.data.status === 'success') {
            localStorage.setItem('token', res.data.token);
            await fetchUser();
        }
        return res.data;
    };

    const signup = async (username, password) => {
        const res = await api.post('/auth/signup', { username, password });
        if (res.data.status === 'success') {
            localStorage.setItem('token', res.data.token);
            await fetchUser();
        }
        return res.data;
    };

    const logout = async () => {
        try {
            await api.post('/auth/signout');
        } finally {
            localStorage.removeItem('token');
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
