'use client';
import { useState, useEffect } from 'react';
import api from '../../lib/api';
import useAuth from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../lib/utils';
import CommentInput from './CommentInput';
import LikeButton from './LikeButton';
import { MessageSquare, MoreHorizontal } from 'lucide-react';
import Button from '../ui/Button';

export default function CommentSection({ targetId, targetType = 'post' }) {
  const { user } = useAuth();
  const toast = useToast();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState(null); // ID of comment being replied to

  const fetchComments = async () => {
    try {
      const res = await api.get(`/comments`, {
        params: { post: targetType === 'post' ? targetId : undefined, event: targetType === 'event' ? targetId : undefined }
      });
      // The backend returns an array of nested comments if populated, assuming flat array grouped by parent here
      setComments(res.data.data);
    } catch (err) {
      toast.error('Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (targetId) fetchComments();
  }, [targetId]);

  const handleCreateComment = async (content, parentId = null) => {
    try {
      const payload = {
        content,
        postId: targetType === 'post' ? targetId : undefined,
        event: targetType === 'event' ? targetId : undefined,
        parentComment: parentId
      };
      
      const res = await api.post('/comments', payload);
      const newComment = res.data.data;
      
      // Inject author details optimistically since backend usually returns basic obj
      newComment.author = user; 
      newComment.replies = [];

      if (parentId) {
        setComments(comments.map(c => {
          if (c._id === parentId) {
            return { ...c, replies: [...(c.replies || []), newComment] };
          }
          return c;
        }));
        setReplyingTo(null);
      } else {
        setComments([newComment, ...comments]);
      }
      
    } catch (err) {
      throw err; // Allow CommentInput to catch and stop loading state
    }
  };

  const CommentNode = ({ comment, isReply = false }) => (
    <div className={`flex space-x-3 mb-4 ${isReply ? 'ml-10 mt-4' : 'mt-6'}`}>
      <div className="flex-shrink-0">
        <div className={`rounded-full bg-gradient-to-br from-primary-100 dark:from-primary-800 to-indigo-50 dark:to-indigo-900 flex items-center justify-center font-bold text-primary-700 dark:text-primary-300 ${isReply ? 'w-6 h-6 text-xs' : 'w-10 h-10 text-sm'}`}>
          {comment.author?.name?.charAt(0) || 'U'}
        </div>
      </div>
      <div className="flex-1">
        <div className="bg-gray-50 dark:bg-gray-700 rounded-2xl px-4 py-3">
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold text-gray-900 dark:text-white text-sm">{comment.author?.name || 'Unknown User'}</span>
          </div>
          <p className="text-gray-800 dark:text-gray-200 text-sm whitespace-pre-wrap">{comment.content}</p>
        </div>
        
        <div className="flex items-center space-x-4 mt-2 px-2 text-xs font-medium text-gray-500 dark:text-gray-400">
          <span>{formatDate(comment.createdAt)}</span>
          <LikeButton 
            targetId={comment._id} 
            targetType="comment" 
            initialLikes={comment.likesCount || 0} 
            initialHasLiked={comment.hasLiked || false}
            className="text-xs space-x-1"
          />
          {!isReply && (
            <button 
              onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
              className="hover:text-primary-600 transition-colors"
            >
              Reply
            </button>
          )}
          {user?._id === comment.author?._id && (
            <button className="text-gray-400 dark:text-gray-500 hover:text-red-500 transition-colors">Delete</button>
          )}
        </div>

        {/* Reply Input Box */}
        {replyingTo === comment._id && (
          <div className="mt-4">
            <CommentInput 
              onSubmit={(content) => handleCreateComment(content, comment._id)} 
              isReply 
              autoFocus 
            />
          </div>
        )}

        {/* Nested Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 border-l-2 border-gray-100 dark:border-gray-700 pl-2">
            {comment.replies.map(reply => (
              <CommentNode key={reply._id} comment={reply} isReply />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 p-6 transition-colors">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center">
        <MessageSquare className="w-5 h-5 mr-2 text-primary-500" />
        Comments ({comments.length || 0})
      </h3>
      
      <div className="mb-8">
        <CommentInput onSubmit={(content) => handleCreateComment(content)} />
      </div>

      <div className="space-y-2">
        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex space-x-3">
                <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 animate-pulse" />
                  <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : comments.length > 0 ? (
          comments.map(comment => <CommentNode key={comment._id} comment={comment} />)
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400 font-medium">No comments yet. Be the first to share your thoughts!</p>
          </div>
        )}
      </div>
    </div>
  );
}
