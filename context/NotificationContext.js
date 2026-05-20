'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { useSocket } from './SocketContext';
import useAuth from '../hooks/useAuth';
import api from '../lib/api';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [unreadCounts, setUnreadCounts] = useState({
    messages: 0,
    alerts: 0
  });
  
  const { socket } = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setUnreadCounts({ messages: 0, alerts: 0 });
      return;
    }

    // Initial fetch from backend if user exists
    const fetchCounts = async () => {
      try {
        // Mocking endpoint hitting 'me' or dedicated unread route
        // const res = await api.get('/notifications/unread');
        // setUnreadCounts(res.data);
      } catch (err) {
        console.error("Failed to fetch notification counts", err);
      }
    };
    fetchCounts();

  }, [user]);

  useEffect(() => {
    if (!socket || !user) return;

    // Listen for incoming messages globally
    const handleNewMessage = () => {
       setUnreadCounts(prev => ({ ...prev, messages: prev.messages + 1 }));
    };

    socket.on('receive_message', handleNewMessage);
    
    // In a real app we'd also listen for 'read_receipts' to decrement
    return () => socket.off('receive_message', handleNewMessage);
  }, [socket, user]);

  const clearMessages = () => setUnreadCounts(prev => ({ ...prev, messages: 0 }));
  const clearAlerts = () => setUnreadCounts(prev => ({ ...prev, alerts: 0 }));

  return (
    <NotificationContext.Provider value={{ unreadCounts, clearMessages, clearAlerts }}>
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotification = () => useContext(NotificationContext);
