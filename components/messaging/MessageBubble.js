'use client';
import { classNames } from '../../lib/utils';
import { Check, CheckCheck } from 'lucide-react';

export default function MessageBubble({ message, isOwnContext }) {
  if (!message) return null;

  // Render text cleanly safely handling basic newlines 
  const renderText = (text) => {
    return text.split('\n').map((line, i) => (
      <span key={i}>
        {line}
        {i < text.split('\n').length - 1 && <br />}
      </span>
    ));
  };
  
  // Format precisely
  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={classNames('flex w-full mb-4', isOwnContext ? 'justify-end' : 'justify-start')}>
      
      {!isOwnContext && (
        <div className="flex-shrink-0 mr-2 mt-auto mb-1">
          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-primary-200 dark:from-primary-800 to-indigo-100 dark:to-indigo-900 flex items-center justify-center font-bold text-primary-700 dark:text-primary-300 text-xs shadow-sm">
            {message.sender?.name?.charAt(0) || 'U'}
          </div>
        </div>
      )}
      
      <div className={classNames(
        'max-w-[75%] md:max-w-[65%] flex flex-col',
        isOwnContext ? 'items-end' : 'items-start'
      )}>
        <div className={classNames(
          'px-4 py-2 rounded-2xl shadow-sm relative',
          isOwnContext 
            ? 'bg-primary-600 text-white rounded-br-sm' 
            : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-sm'
        )}>
          
          {/* Media payload handling locally (if image exists) */}
          {message.media && message.media.length > 0 && (
            <div className="mb-2 -mx-2 -mt-1 rounded-t-xl overflow-hidden cursor-pointer">
              <img src={message.media[0].url} alt="Attachment" className="max-h-60 w-auto object-cover hover:opacity-90 transition-opacity" />
            </div>
          )}
          
          <p className="text-[15px] leading-relaxed break-words">
            {renderText(message.content)}
          </p>
          
          <div className={classNames(
            'flex items-center justify-end mt-1 space-x-1',
            isOwnContext ? 'text-primary-100' : 'text-gray-400 dark:text-gray-500'
          )}>
            <span className="text-[10px] uppercase font-medium">
              {formatTime(message.createdAt || new Date().toISOString())}
            </span>
            {isOwnContext && (
               <span className="ml-1">
                 {message.read ? <CheckCheck className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
               </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
