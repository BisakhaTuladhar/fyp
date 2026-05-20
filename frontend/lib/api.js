import axios from 'axios';
import Cookies from 'js-cookie';

// Create base instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    // Both localStorage and js-cookie can be used. Let's use localStorage if running in browser
    let token = null;
    if (typeof window !== 'undefined') {
      token = localStorage.getItem('token') || Cookies.get('token');
    }
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle global errors (e.g., 401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Check if error is 401 Unauthorized natively
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        Cookies.remove('token');
        // We can force a reload or dispatch an event, but AuthContext should be watching this or we just let components handle it
        // window.location.href = '/login'; 
      }
    }
    return Promise.reject(error);
  }
);

export default api;
