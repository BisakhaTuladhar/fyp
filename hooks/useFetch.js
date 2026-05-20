'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import { useToast } from '../context/ToastContext';

const useFetch = (url, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const toast = useToast();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api({ url, ...options });
      setData(response.data.data || response.data);
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Something went wrong';
      setError(message);
      
      // Auto-toast errors if required
      if (options.toastError !== false && toast) {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  }, [url, options, toast]);

  useEffect(() => {
    if (options.lazy) return;
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, options.lazy]);

  const refetch = () => {
    return fetchData();
  };

  return { data, loading, error, refetch };
};

export default useFetch;
