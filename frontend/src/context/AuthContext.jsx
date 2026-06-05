import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('trustiq_token') || null);
  const [loading, setLoading] = useState(true);

  // Configure global axios interceptor
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('trustiq_token', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('trustiq_token');
    }
  }, [token]);

  // Load user profile on startup
  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get('/api/v1/auth/me');
        if (res.data.success) {
          setUser(res.data.user);
        } else {
          setToken(null);
        }
      } catch (err) {
        console.error('Session validation failed:', err.message);
        setToken(null);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await axios.post('/api/v1/auth/login', { email, password });
    if (res.data.success) {
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res.data;
  };

  const register = async (email, password, role) => {
    const res = await axios.post('/api/v1/auth/register', { email, password, role });
    if (res.data.success) {
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
