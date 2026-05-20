import Link from 'next/link';
import { Card, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import LikeButton from './LikeButton';
import { useState } from 'react';
import api from '../../lib/api';
import useAuth from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../lib/utils';
import { MapPin, MessageCircle, Share2, MoreHorizontal, UserPlus, UserMinus } from 'lucide-react';

export default function PostCard({ post }) {
  const { user } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  
  // Deterministic initial state: check if current user ID is in author's followers
  const [isFollowing, setIsFollowing] = useState(
    post.author?.followers?.includes(user?._id) || false
  );

  if (!post) return null;

  const isSelf = user?._id === post.author?._id;

  const handleFollow = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please login to follow users');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isFollowing ? 'unfollow' : 'follow';
      await api.post(`/profiles/${post.author._id}/${endpoint}`);
      setIsFollowing(!isFollowing);
      toast.success(isFollowing ? `Unfollowed ${post.author.name}` : `Following ${post.author.name}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  const isTruncated = post.content?.length > 250;
  const displayContent = isTruncated ? post.content.substring(0, 250) + '...' : post.content;

  return (
    <Card className="mb-6 hover:shadow-md transition-shadow">
      <CardContent className="p-0">
        
        {/* Header */}
        <div className="p-5 flex items-center justify-between border-b border-gray-50 dark:border-gray-700">
          <div className="flex items-center space-x-3 cursor-pointer">
            <Link href={`/profiles/${post.author?._id}`}>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-200 dark:from-primary-800 to-orange-100 dark:to-orange-900 flex items-center justify-center font-bold text-primary-700 dark:text-primary-300">
                {post.author?.name?.charAt(0) || 'U'}
              </div>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <Link href={`/profiles/${post.author?._id}`}>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white hover:text-primary-600">
                    {post.author?.name || 'Unknown User'}
                  </h3>
                </Link>
                {!isSelf && (
                  <button 
                    onClick={handleFollow}
                    disabled={loading}
                    className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full transition-colors ${
                      isFollowing 
                        ? 'bg-gray-100 text-gray-500 hover:bg-gray-200' 
                        : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
                    }`}
                  >
                    {loading ? '...' : (isFollowing ? 'Unfollow' : 'Follow')}
                  </button>
                )}
              </div>
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                <span>{formatDate(post.createdAt)}</span>
                {post.location?.city && (
                  <>
                    <span className="mx-1.5">•</span>
                    <MapPin className="w-3 h-3 mr-0.5" />
                    <span>{post.location.city}, {post.location.country}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <button className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 p-1">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5">
          <Link href={`/posts/${post._id}`}>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              {post.title}
            </h2>
          </Link>
          
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4 whitespace-pre-wrap">
            {displayContent}
            {isTruncated && (
              <Link href={`/posts/${post._id}`} className="text-primary-600 dark:text-primary-400 font-medium ml-1 hover:underline">
                Read more
              </Link>
            )}
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags?.map(tag => (
               <Badge key={tag} variant="secondary" className="font-normal lowercase">#{tag}</Badge>
            ))}
          </div>

          {/* Media Grid/Carousel Preview (Only showing first image natively in card for space) */}
          {post.media?.length > 0 && (
            <div className="relative rounded-xl overflow-hidden mb-4 bg-gray-100 dark:bg-gray-700 max-h-96">
              {post.media[0].type === 'video' ? (
                 <video src={post.media[0].url} className="w-full h-full object-cover" controls playsInline />
              ) : (
                <img src={post.media[0].url} alt="Post media" className="w-full h-full object-cover" />
              )}
              {post.media.length > 1 && (
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-bold">
                  1 / {post.media.length}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Bar */}
        <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-between">
          <div className="flex space-x-6">
            <LikeButton 
              targetId={post._id} 
              targetType="post" 
              initialLikes={post.likesCount || 0}
              initialHasLiked={post.hasLiked || false}
            />
            
            <Link href={`/posts/${post._id}#comments`} className="flex items-center space-x-1.5 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm font-medium">{post.commentsCount || 0}</span>
            </Link>
          </div>
          
          <button className="flex items-center space-x-1.5 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            <Share2 className="w-5 h-5" />
            <span className="text-sm font-medium hidden sm:inline">Share</span>
          </button>
        </div>

        {/* Short Comment Preview */}
        {post.recentComments?.length > 0 && (
          <div className="px-5 pb-5 pt-2 bg-gray-50 dark:bg-gray-800/50">
            <div className="space-y-2 mb-2">
              {post.recentComments.slice(0, 2).map((comment, i) => (
                <div key={i} className="text-sm">
                  <span className="font-bold text-gray-900 dark:text-white mr-2">{comment.author?.name || 'User'}</span>
                  <span className="text-gray-700 dark:text-gray-300">{comment.content}</span>
                </div>
              ))}
            </div>
            {post.commentsCount > 2 && (
              <Link href={`/posts/${post._id}`} className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 font-medium">
                View all {post.commentsCount} comments
              </Link>
            )}
          </div>
        )}

      </CardContent>
    </Card>
  );
}
