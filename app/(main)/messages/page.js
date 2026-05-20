'use client';
import { useState, useEffect } from 'react';
import useAuth from '../../../hooks/useAuth';
import useMessages from '../../../hooks/useMessages';
import { useSocket } from '../../../hooks/useSocket';
import ConversationList from '../../../components/messaging/ConversationList';
import ChatWindow from '../../../components/messaging/ChatWindow';
import { Loader } from '../../../components/ui/Loader';
import { useToast } from '../../../context/ToastContext';

export default function MessagesPage() {
  const { user } = useAuth();
  const toast = useToast();
  
  const { 
    conversations, 
    loadingConv, 
    fetchConversations, 
    activeChat, 
    loadingChat, 
    fetchMessages, 
    sendMessage 
  } = useMessages();
  const { socket } = useSocket();

  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    if (user) fetchConversations();
  }, [user, fetchConversations]);

  const handleSelectConversation = (id) => {
    setSelectedId(id);
    fetchMessages(id);
  };

  if (!user || loadingConv) return <Loader fullscreen title="Loading messages..." />;

  const activeConversation = conversations.find(c => c._id === selectedId);
  const otherUser = activeConversation?.participants?.find(p => p._id !== user._id);

  // Mobile layout mapping - hide list if deeply routed
  const showList = !selectedId;
  const showChat = !!selectedId;

  return (
    <div className="flex h-[calc(100vh-64px)] -mx-4 sm:-mx-6 lg:-mx-8">
      {/* Left Sidebar */}
      <div className={`
        ${showList ? 'flex' : 'hidden md:flex'} 
        h-full w-full md:w-96 flex-shrink-0
      `}>
        <ConversationList 
          conversations={conversations}
          selectedId={selectedId}
          onSelect={handleSelectConversation}
          currentUserId={user._id}
          currentUserRole={user.role}
        />
      </div>

      {/* Main Chat Interface */}
      <div className={`
        ${showChat ? 'flex' : 'hidden md:flex'} 
        flex-1 h-full w-full
      `}>
        <ChatWindow 
          conversationId={selectedId}
          currentUserId={user._id}
          otherUser={otherUser}
          onBack={() => setSelectedId(null)}
          isMobile={true} // Triggers back button logic internally mapped conditionally
          socketContext={socket}
        />
      </div>
    </div>
  );
}
