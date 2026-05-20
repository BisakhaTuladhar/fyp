'use client';
import { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, Smile } from 'lucide-react';

export default function MessageInput({ onSend, onTypingStatusChange, disabled = false }) {
  const [content, setContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim() || disabled) return;

    onSend({ content });
    setContent('');
    
    // Immediately stop typing
    setIsTyping(false);
    onTypingStatusChange(false);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    // Refocus for continuity
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'; // Reset size
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleContentChange = (e) => {
    setContent(e.target.value);
    
    // Auto-resize logic
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
    }

    // Typing throttle logic
    if (!isTyping) {
      setIsTyping(true);
      onTypingStatusChange(true);
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      onTypingStatusChange(false);
    }, 2000);
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  return (
    <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-3 sm:px-6 sm:py-4 transition-colors">
      <form 
        onSubmit={handleSubmit}
        className="flex items-end space-x-2 sm:space-x-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-2xl p-1 sm:p-2 focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500 transition-all shadow-sm"
      >
        <div className="flex px-1 pb-1">
          <button type="button" className="p-2 text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors shrink-0">
            <ImageIcon className="w-5 h-5" />
          </button>
          <button type="button" className="p-2 text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors shrink-0 hidden sm:block">
            <Smile className="w-5 h-5" />
          </button>
        </div>

        <textarea
          ref={inputRef}
          value={content}
          onChange={handleContentChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={disabled}
          className="flex-1 max-h-[120px] min-h-[40px] bg-transparent border-none focus:ring-0 resize-none py-2.5 px-2 text-[15px] sm:text-base text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 overflow-y-auto"
          rows={1}
        />

        <button 
          type="submit" 
          disabled={!content.trim() || disabled}
          className="p-3 mb-1 mr-1 rounded-full bg-primary-600 text-white hover:bg-primary-700 disabled:bg-primary-300 disabled:cursor-not-allowed transition-colors shrink-0 flex items-center justify-center shadow-md shadow-primary-500/30"
        >
          <Send className="w-5 h-5 ml-0.5" />
        </button>
      </form>
      
      <div className="flex justify-between mt-1 px-4">
        <span className="text-[10px] text-gray-400">Press Enter to send, Shift+Enter for newline</span>
        {content.length > 400 && (
          <span className="text-[10px] text-orange-500 font-medium">{content.length}/500</span>
        )}
      </div>
    </div>
  );
}
