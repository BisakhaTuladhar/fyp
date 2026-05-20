'use client';
import { createContext, useEffect, useState, useContext, useRef } from 'react';
import { io } from 'socket.io-client';
import useAuth from '../hooks/useAuth';
import { getAuthToken } from '../lib/utils'; // Assuming token getter exists

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  
  // Real-time conversation payloads
  const [newMessage, setNewMessage] = useState(null);
  const [typingUsers, setTypingUsers] = useState({});

  const socketRef = useRef(null);

  useEffect(() => {
    // Only connect if user is authenticated
    if (user && !socketRef.current) {
      const token = getAuthToken() || localStorage.getItem('token');
      
      const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000', {
        auth: {
          token
        },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
      });

      socketRef.current = newSocket;

      newSocket.on('connect', () => {
        setIsConnected(true);
        console.log('Socket connected');
      });

      newSocket.on('disconnect', () => {
        setIsConnected(false);
        console.log('Socket disconnected');
      });

      newSocket.on('message_received', (message) => {
        setNewMessage(message);
      });

      newSocket.on('typing', ({ senderId }) => {
        setTypingUsers(prev => ({
          ...prev,
          [senderId]: true // Using senderId as key
        }));
      });

      newSocket.on('stop_typing', ({ senderId }) => {
        setTypingUsers(prev => ({
          ...prev,
          [senderId]: false
        }));
      });
      
      newSocket.on('messages_read_by_recipient', ({ readerId }) => {
        // Handle read receipts globally or per conversation if needed
        console.log(`User ${readerId} has read messages`);
      });

      setSocket(newSocket);
      
      return () => {
        newSocket.disconnect();
        socketRef.current = null;
      };
    } else if (!user && socketRef.current) {
       socketRef.current.disconnect();
       socketRef.current = null;
       setSocket(null);
       setIsConnected(false);
    }
  }, [user]);

  const sendMessage = (payload) => {
    // Note: sendMessage is primarily handled via REST in this architecture, 
    // but we can use this for direct socket emissons if needed for other features.
    if (socketRef.current) {
      socketRef.current.emit('message_received', payload);
    }
  };

  const startTyping = (recipientId) => {
    if (socketRef.current) {
      socketRef.current.emit('typing', { recipientId });
    }
  };

  const stopTyping = (recipientId) => {
    if (socketRef.current) {
      socketRef.current.emit('stop_typing', { recipientId });
    }
  };

  const markRead = (senderId) => {
    if (socketRef.current) {
      socketRef.current.emit('read_messages', { senderId });
    }
  };

  const contextValue = {
    socket,
    isConnected,
    onlineUsers,
    newMessage,
    typingUsers,
    clearNewMessage: () => setNewMessage(null),
    sendMessage,
    startTyping,
    stopTyping,
    markRead
  };

  return (
    <SocketContext.Provider value={contextValue}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;

export const useSocket = () => useContext(SocketContext);
