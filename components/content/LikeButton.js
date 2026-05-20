'use client';
import { useState } from 'react';
import { Heart } from 'lucide-react';
import { classNames } from '../../lib/utils';
import api from '../../lib/api';
import useAuth from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';

export default function LikeButton({ targetId, targetType, initialLikes = 0, initialHasLiked = false, className }) {
  const { user } = useAuth();
  const toast = useToast();
  
  const [likes, setLikes] = useState(initialLikes);
  const [hasLiked, setHasLiked] = useState(initialHasLiked);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error('Sign in to interact across TreTies.');
      return;
    }

    if (isLoading) return;

    // Optimistic UI updates
    setIsLoading(true);
    setHasLiked(!hasLiked);
    setLikes(prev => hasLiked ? Math.max(0, prev - 1) : prev + 1);
    
    if (!hasLiked) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 300); // Stop animation after pop
    }

    try {
      // Different targets depending on type
      const endpoint = targetType === 'comment' 
        ? `/comments/${targetId}/like` 
        : `/posts/${targetId}/like`; // Works for both posts and events usually, or specify exact

      await api.post(endpoint);
    } catch (err) {
      // Revert Optimistic updates
      setHasLiked(hasLiked);
      setLikes(initialLikes);
      toast.error('Failed to toggle like');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggleLike}
      disabled={isLoading}
      className={classNames(
        'group flex items-center space-x-1.5 transition-colors',
        hasLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500',
        className
      )}
      aria-label={hasLiked ? 'Unlike' : 'Like'}
    >
      <div className="relative flex items-center justify-center">
        <Heart 
          className={classNames(
            'w-5 h-5 transition-transform duration-200',
            hasLiked ? 'fill-current' : 'group-hover:scale-110',
            isAnimating ? 'animate-[ping_0.3s_cubic-bezier(0,0,0.2,1)] scale-125' : ''
          )} 
        />
      </div>
      {likes > 0 && <span className="text-sm font-medium">{likes}</span>}
    </button>
  );
}
