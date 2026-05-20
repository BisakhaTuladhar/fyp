'use client';
import { useState } from 'react';
import { Search } from 'lucide-react';
import ConversationItem from './ConversationItem';

export default function ConversationList({ 
  conversations = [], 
  selectedId, 
  onSelect, 
  currentUserId,
  currentUserRole = 'traveler'
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter(conv => {
    if (!searchQuery.trim()) return true;
    
    const otherParticipant = conv.participants?.find(p => p._id !== currentUserId);
    if (!otherParticipant) return false;

    return otherParticipant.name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 w-full sm:w-80 md:w-96 flex-shrink-0 transition-colors">
      
      {/* Header & Search */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Messages</h2>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search className="h-4 w-4" />
          </div>
          <input 
            type="text" 
            placeholder="Search conversations..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-gray-50 dark:bg-gray-700 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:bg-white dark:focus:bg-gray-800 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-colors"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length > 0 ? (
          filteredConversations.map(conv => (
            <ConversationItem 
              key={conv._id}
              conversation={conv}
              isSelected={selectedId === conv._id}
              currentUserId={currentUserId}
              onClick={() => onSelect(conv._id)}
            />
          ))
        ) : (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400 text-sm space-y-2">
            <div className="text-3xl mb-3">💬</div>
            {searchQuery 
              ? <p>No conversations match your search.</p>
              : currentUserRole === 'guide'
                ? <>
                    <p className="font-semibold text-gray-700 dark:text-gray-300">No messages yet</p>
                    <p className="text-xs">Travelers who book your services can message you here. Keep your profile active!</p>
                  </>
                : <>
                    <p className="font-semibold text-gray-700 dark:text-gray-300">No messages yet</p>
                    <p className="text-xs">Start by exploring guides and sending them a message from their profile page.</p>
                  </>
            }
          </div>
        )}
      </div>

    </div>
  );
}
