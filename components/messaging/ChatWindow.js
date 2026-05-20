'use client';
import { useEffect, useRef, useState } from 'react';
import ChatHeader from './ChatHeader';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import { Loader } from '../ui/Loader';
import { MessageSquareOff } from 'lucide-react';
import api from '../../lib/api';

export default function ChatWindow({ 
  conversationId, 
  currentUserId, 
  otherUser, 
  onBack, 
  isMobile,
  socketContext 
}) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  
  const bottomRef = useRef(null);
  
  // Realtime hook references
  const { newMessage, typingUsers, startTyping, stopTyping, sendMessage, markRead } = socketContext || {};
  const isTyping = typingUsers?.[conversationId]?.includes(otherUser?._id);

  // Fetch initial messages when ID changes
  useEffect(() => {
    let active = true;
    const fetchHistory = async () => {
      if (!conversationId) return;
      setLoading(true);
      try {
        const res = await api.get(`/messages/conversations/${conversationId}`);
        // Assume backend returns paginated array, oldest first (or newest first, if newest, we gotta reverse)
        // Usually newest first to parse limit: 50. Let's assume we map backwards if array[0] is newest.
        let msgs = res.data.data;
        if (msgs.length > 0 && new Date(msgs[0].createdAt) > new Date(msgs[msgs.length - 1].createdAt)) {
          msgs = msgs.reverse();
        }
        if (active) setMessages(msgs);
        
        // Notify socket they are read natively
        if (markRead && msgs.filter(m => !m.read && m.sender !== currentUserId).length > 0) {
          markRead(conversationId, msgs.map(m => m._id));
        }
        
      } catch (err) {
        // Suppress on UX but might handle global toast
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchHistory();
    return () => { active = false; };
  }, [conversationId, markRead, currentUserId]);

  // Handle incoming realtime message
  useEffect(() => {
    if (newMessage && newMessage.conversationId === conversationId) {
      setMessages(prev => {
        // Check for duplicates (optimistic UI might push first)
        if (prev.find(m => m._id === newMessage._id || m.clientId === newMessage.clientId)) {
          return prev;
        }
        return [...prev, newMessage];
      });
      // Mark read implicitly if we are focused
      if (newMessage.sender !== currentUserId && markRead) {
        markRead(conversationId, [newMessage._id]);
      }
    }
  }, [newMessage, conversationId, currentUserId, markRead]);

  // Auto-scroll logic loosely tightly
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSendMessage = async ({ content }) => {
    const clientId = `tmp_${Date.now()}`;
    
    const optimisticMessage = {
      _id: clientId,
      clientId,
      conversationId,
      sender: { _id: currentUserId }, // Mock population
      content,
      createdAt: new Date().toISOString(),
      read: false
    };

    setMessages(prev => [...prev, optimisticMessage]);
    setSending(true);

    try {
      // Typically if socketContext exists we just emit.
      // Emitters handle DB sync remotely.
      if (sendMessage) {
         sendMessage({
           conversationId,
           recipientId: otherUser?._id,
           content,
           clientId
         });
      } else {
         // Fallback to REST if socket broken
         const res = await api.post(`/messages/conversations/${conversationId}`, { content });
         setMessages(prev => prev.map(m => m.clientId === clientId ? res.data.data : m));
      }
    } catch (err) {
      setMessages(prev => prev.filter(m => m.clientId !== clientId));
    } finally {
      setSending(false);
    }
  };

  const handleTypingStatus = (isTyping) => {
    if (isTyping && startTyping) {
      startTyping(conversationId, otherUser?._id);
    } else if (!isTyping && stopTyping) {
      stopTyping(conversationId, otherUser?._id);
    }
  };

  // Group messages by date conditionally (Optional but nice UX)
  // For brevity here, rendering linear blocks.
  
  if (!conversationId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 bg-[url('/pattern.png')] bg-repeat bg-[length:100px_100px] opacity-90 hidden sm:flex transition-colors">
         <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur p-8 rounded-3xl shadow-sm text-center border border-white dark:border-gray-700 max-w-sm">
           <MessageSquareOff className="w-16 h-16 mx-auto text-primary-200 dark:text-primary-800 mb-4" />
           <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Your Messages</h3>
           <p className="text-sm text-gray-500 dark:text-gray-400">Pick a conversation from the sidebar to chat with verified locals and travelers.</p>
         </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-100 dark:bg-gray-900 relative overflow-hidden transition-colors">
      
      <ChatHeader 
        otherUser={otherUser} 
        onBack={onBack} 
        isMobile={isMobile} 
      />
      
      {/* Background patterned overlay logic */}
      <div className="absolute inset-0 z-0 bg-gray-100 dark:bg-gray-900 opacity-60 pointer-events-none transition-colors" style={{ backgroundImage: "radial-gradient(#d1d5db 1px, transparent 1px)", backgroundSize: '24px 24px' }}></div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 relative z-10 w-full flex flex-col hide-scrollbar">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm z-20">
            <Loader size="md" />
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-end">
             {messages.length === 0 && (
               <div className="text-center py-10 my-auto">
                 <p className="bg-white/80 dark:bg-gray-800/80 inline-block px-4 py-2 rounded-full text-xs font-bold text-gray-500 dark:text-gray-400 shadow-sm border border-gray-100 dark:border-gray-700 backdrop-blur-sm text-center">
                    This is the very beginning of your journey with {otherUser?.name}. Say hi! Let them know your arrival.
                 </p>
               </div>
             )}
             
             {messages.map((msg, index) => {
               // Render actual message
               const isOwnContext = msg.sender === currentUserId || msg.sender?._id === currentUserId;
               return <MessageBubble key={msg._id || index} message={msg} isOwnContext={isOwnContext} />;
             })}
             
             {isTyping && <TypingIndicator />}
             <div ref={bottomRef} className="h-1 shrink-0" />
          </div>
        )}
      </div>

      <div className="relative z-10 shrink-0">
        <MessageInput 
          onSend={handleSendMessage} 
          onTypingStatusChange={handleTypingStatus}
          disabled={loading || sending}
        />
      </div>
    </div>
  );
}
