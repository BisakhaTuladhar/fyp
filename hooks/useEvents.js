'use client';
import { useState, useCallback, useMemo } from 'react';
import eventService from '../lib/services/eventService';
import { useToast } from '../context/ToastContext';

export default function useEvents(params = {}) {
  // Stabilize params object to prevent infinite re-renders when passed as an inline literal
  const initialParams = useMemo(() => params, [JSON.stringify(params)]);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();

  const fetchEvents = useCallback(async (params = initialParams) => {
    setLoading(true);
    setError(null);
    try {
      const response = await eventService.getEvents(params);
      setData(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [initialParams]);

  const registerForEvent = async (id) => {
    try {
      // Server call
      await eventService.registerForEvent(id);
      
      // Update local state implicitly assuming current user is now registered
      setData(prev => prev.map(ev => {
        if (ev._id === id) {
          return {
            ...ev,
            isRegistered: true,
            attendeesCount: (ev.attendeesCount || 0) + 1
          };
        }
        return ev;
      }));
      
      toast.success('Successfully registered for event!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  const refetch = useCallback(() => fetchEvents(initialParams), [fetchEvents, initialParams]);

  return {
    data,
    loading,
    error,
    refetch,
    registerForEvent
  };
}
