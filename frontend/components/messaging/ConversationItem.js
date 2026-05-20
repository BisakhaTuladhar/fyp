'use client';
import { classNames } from '../../lib/utils';
import { Check, CheckCheck } from 'lucide-react';

export default function ConversationItem({ conversation, isSelected, onClick, currentUserId }) {
  if (!conversation) return null;

  // Find the other participant
  const otherParticipant = conversation.participants?.find(p => p._id !== currentUserId) || {};
  const lastMessage = conversation.lastMessage;
  
  // Format relative time (e.g. 2m ago, Yesterday) safely using basic JS logic for standalone isolation
  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  return (
    <div 
      onClick={onClick}
      className={classNames(
        'px-4 py-3 flex items-center cursor-pointer transition-colors border-b border-gray-50 dark:border-gray-700',
        isSelected ? 'bg-primary-50 dark:bg-primary-900/30 hover:bg-primary-100 dark:hover:bg-primary-900/50' : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'
      )}
    >
      <div className="relative flex-shrink-0">
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary-200 dark:from-primary-800 to-indigo-100 dark:to-indigo-900 flex items-center justify-center font-bold text-primary-700 dark:text-primary-300 text-lg">
          {otherParticipant.name?.charAt(0) || 'U'}
        </div>
        {otherParticipant.isOnline && (
          <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 ring-2 ring-white dark:ring-gray-800" />
        )}
      </div>

      <div className="ml-3 flex-1 overflow-hidden">
        <div className="flex justify-between items-baseline mb-0.5">
          <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate">
            {otherParticipant.name || 'Unknown User'}
          </h4>
          <span className="text-xs text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0">
            {formatTime(lastMessage?.createdAt)}
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <p className={classNames(
            "text-sm truncate pr-2 flex-1",
            conversation.unreadCount > 0 ? "text-gray-900 dark:text-white font-semibold" : "text-gray-500 dark:text-gray-400"
          )}>
            {lastMessage?.sender === currentUserId && (
               <span className="inline-block mr-1">
                 {lastMessage.read ? <CheckCheck className="w-3.5 h-3.5 text-blue-500 inline" /> : <Check className="w-3.5 h-3.5 text-gray-400 inline" />}
               </span>
            )}
            {lastMessage?.content || "Tap to start chatting"}
          </p>
          
          {conversation.unreadCount > 0 && (
            <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-primary-600 font-medium text-white text-[10px] flex-shrink-0">
              {conversation.unreadCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
