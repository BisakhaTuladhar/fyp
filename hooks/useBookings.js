'use client';
import { useState, useCallback, useMemo } from 'react';
import bookingService from '../lib/services/bookingService';
import { useToast } from '../context/ToastContext';

export default function useBookings(params = {}) {
  // Stabilize params object to prevent infinite re-renders when passed as an inline literal
  const initialParams = useMemo(() => params, [JSON.stringify(params)]);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();

  const fetchBookings = useCallback(async (params = initialParams) => {
    setLoading(true);
    setError(null);
    try {
      const response = await bookingService.getBookings(params);
      setData(response.data || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load bookings';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [initialParams, toast]);

  const createBooking = async (bookingData) => {
    try {
      const res = await bookingService.createBooking(bookingData);
      setData(prev => [res.data, ...prev]);
      toast.success('Booking created successfully');
      return res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create booking');
      throw err;
    }
  };

  const cancelBooking = async (id, reason) => {
    try {
      const res = await bookingService.cancelBooking(id, reason);
      setData(prev => prev.map(b => b._id === id ? res.data : b));
      toast.success('Booking cancelled');
      return res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking');
      throw err;
    }
  };

  const refetch = useCallback(() => fetchBookings(initialParams), [fetchBookings, initialParams]);

  return {
    data,
    loading,
    error,
    refetch,
    createBooking,
    cancelBooking
  };
}
