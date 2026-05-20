'use client';
import { createContext, useState, useEffect } from 'react';
import api from '../lib/api';
import Cookies from 'js-cookie';

export const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {}
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check token on mount
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token') || Cookies.get('token');
      
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await api.get('/auth/me');
        const userData = res.data.data.user;
        const profileData = res.data.data.profile;
        setUser({ ...userData, ...profileData });
      } catch (error) {
        console.error('Failed to load user session', error);
        localStorage.removeItem('token');
        Cookies.remove('token');
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token } = res.data;
    
    // Store token
    localStorage.setItem('token', token);
    Cookies.set('token', token, { expires: 30 }); // 30 days
    
    // Fetch profile completely mapped from backend
    const userRes = await api.get('/auth/me');
    const userData = userRes.data.data.user;
    const profileData = userRes.data.data.profile;
    const completeUser = { ...userData, ...profileData };
    
    setUser(completeUser);
    return completeUser;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    const { token } = res.data;
    
    localStorage.setItem('token', token);
    Cookies.set('token', token, { expires: 30 });
    
    const userRes = await api.get('/auth/me');
    const fetchedUser = userRes.data.data.user;
    const profileData = userRes.data.data.profile;
    const completeUser = { ...fetchedUser, ...profileData };
    
    setUser(completeUser);
    return completeUser;
  };

  const logout = () => {
    localStorage.removeItem('token');
    Cookies.remove('token');
    setUser(null);
    window.location.href = '/login'; 
  };

  return (
    <AuthContext.Provider value={{
      user,
      setUser,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};
