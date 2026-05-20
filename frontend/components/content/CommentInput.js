'use client';
import { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import Button from '../ui/Button';

export default function CommentInput({ onSubmit, isReply = false, autoFocus = false }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || !user || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSubmit(content);
      setContent('');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center border border-gray-100 dark:border-gray-600">
        <p className="text-sm text-gray-500 dark:text-gray-400">Sign in to leave a comment.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-3">
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center font-bold text-primary-700 dark:text-primary-300 text-sm">
            {user.name?.charAt(0) || 'U'}
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <textarea
            rows={isReply ? 2 : 3}
            className="block w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-3 resize-none"
            placeholder={isReply ? "Write a reply..." : "Add a comment..."}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isSubmitting}
            autoFocus={autoFocus}
          />
        </div>
      </div>
      <div className="flex justify-end">
        <Button 
          type="submit" 
          size="sm" 
          disabled={!content.trim() || isSubmitting}
          isLoading={isSubmitting}
        >
          {isReply ? 'Reply' : 'Post Comment'}
        </Button>
      </div>
    </form>
  );
}
