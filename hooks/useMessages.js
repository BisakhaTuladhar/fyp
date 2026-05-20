'use client';
import { useState, useCallback, useEffect } from 'react';
import messageService from '../lib/services/messageService';
import { useSocket } from './useSocket';

export default function useMessages(initialConversationId = null) {
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState([]); // Messages of active conversation
  const [loadingConv, setLoadingConv] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const { socket } = useSocket();

  const fetchConversations = useCallback(async () => {
    setLoadingConv(true);
    try {
      const res = await messageService.getConversations();
      setConversations(res.data || []);
    } catch (err) {
      console.error('Failed to load conversations', err);
    } finally {
      setLoadingConv(false);
    }
  }, []);

  const fetchMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;
    setLoadingChat(true);
    try {
      const res = await messageService.getMessages(conversationId);
      setActiveChat(res.data || []);
      
      // Implicitly mark read
      // In a real app we'd trigger a read loop here
    } catch (err) {
      console.error('Failed to load messages', err);
    } finally {
      setLoadingChat(false);
    }
  }, []);

  // Listen for socket incoming messages broadly mapping to state
  useEffect(() => {
    if (!socket) return;
    
    const handleNewMessage = (msg) => {
      // If it belongs to active chat, push it natively
      setActiveChat(prev => {
         if (prev.length > 0 && prev[0].conversationId === msg.conversationId) {
            // checking if it already exists (optimistic deduplication)
            if (prev.find(m => m._id === msg._id)) return prev;
            return [...prev, msg];
         }
         return prev;
      });
      // Always update conversation list snippet
      setConversations(prev => {
         return prev.map(c => {
           if (c._id === msg.conversationId) {
             return { ...c, lastMessage: msg, unreadCount: c.unreadCount + 1 };
           }
           return c;
         }).sort((a, b) => new Date(b.lastMessage?.createdAt || 0) - new Date(a.lastMessage?.createdAt || 0));
      });
    };

    socket.on('receive_message', handleNewMessage);
    return () => socket.off('receive_message', handleNewMessage);
  }, [socket]);

  const sendMessage = async (conversationId, payload) => {
    // Generate optimistic ID
    const optimisticMessage = {
      _id: 'temp_' + Date.now(),
      conversationId,
      senderId: 'me', // simplistic mockup
      content: payload.content,
      createdAt: new Date().toISOString(),
      status: 'sending'
    };
    
    setActiveChat(prev => [...prev, optimisticMessage]);
    
    try {
      const res = await messageService.sendMessage(conversationId, payload);
      // Replace optimistic with real
      setActiveChat(prev => prev.map(m => m._id === optimisticMessage._id ? res.data : m));
    } catch (err) {
      // Mark optimistic as failed
      setActiveChat(prev => prev.map(m => m._id === optimisticMessage._id ? { ...m, status: 'failed' } : m));
    }
  };

  return {
    conversations,
    activeChat,
    loadingConv,
    loadingChat,
    fetchConversations,
    fetchMessages,
    sendMessage
  };
}
