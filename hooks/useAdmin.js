'use client';
import { useState, useCallback } from 'react';
import adminService from '../lib/services/adminService';
import { useToast } from '../context/ToastContext';

export default function useAdmin() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();

  const executeFetch = useCallback(async (fetcherFn, successMsg = null) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetcherFn();
      setData(res.data);
      if (successMsg) toast.success(successMsg);
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Action failed';
      setError(msg);
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Exposing wrapped specific calls for specific pages
  const fetchDashboardStats = useCallback(() => executeFetch(adminService.getDashboardStats), [executeFetch]);
  const fetchUsers = useCallback((params) => executeFetch(() => adminService.getUsers(params)), [executeFetch]);
  
  // Generic mutation action (doesn't overwrite 'data' implicitly)
  const executeMutation = async (mutationFn, successMsg) => {
    try {
      const res = await mutationFn();
      if (successMsg) toast.success(successMsg);
      return res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
      throw err;
    }
  };

  return {
    data,
    loading,
    error,
    fetchDashboardStats,
    fetchUsers,
    executeMutation
  };
}
