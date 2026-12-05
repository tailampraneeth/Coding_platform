import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check login state on load
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('/auth/profile');
          const profileData = res.data?.data || res.data;
          setUser(profileData);
        } catch (err) {
          console.error('Session restore failed:', err);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      // Support both structured envelope (res.data.data) and legacy flat format
      const payload = res.data?.data || res.data;
      const { token, user: userData } = payload;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (err) {
      const errorObj = err.response?.data?.error;
      const errString = typeof errorObj === 'object' && errorObj !== null
        ? (errorObj.message || errorObj.details || errorObj.hint || JSON.stringify(errorObj))
        : (errorObj ? String(errorObj) : null);
      const friendlyMessage = err.response?.data?.message || errString || 'Login failed.';
      throw new Error(friendlyMessage);
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const res = await api.post('/auth/register', { name, email, password, role });
      // Support both structured envelope (res.data.data) and legacy flat format
      const payload = res.data?.data || res.data;
      const { token, user: userData } = payload;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (err) {
      const errorObj = err.response?.data?.error;
      const errString = typeof errorObj === 'object' && errorObj !== null
        ? (errorObj.message || errorObj.details || errorObj.hint || JSON.stringify(errorObj))
        : (errorObj ? String(errorObj) : null);
      const friendlyMessage = err.response?.data?.message || errString || 'Registration failed.';
      throw new Error(friendlyMessage);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // Helper function to force reload user stats
  const refreshUserStats = async () => {
    if (localStorage.getItem('token')) {
      try {
        const res = await api.get('/auth/profile');
        const profileData = res.data?.data || res.data;
        setUser(profileData);
      } catch (err) {
        console.error('Failed to refresh profile:', err);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUserStats }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
