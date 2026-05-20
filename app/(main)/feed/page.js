'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import PostCard from '../../../components/content/PostCard';
import StoryCapsule from '../../../components/content/StoryCapsule';
import { Loader } from '../../../components/ui/Loader';
import usePosts from '../../../hooks/usePosts';
import { useToast } from '../../../context/ToastContext';
import useAuth from '../../../hooks/useAuth';

export default function CulturalFeedPage() {
  const { user } = useAuth();
  const toast = useToast();
  
  const [activeTab, setActiveTab] = useState('all');

  const { data: posts, loading, loadMore, hasMore, refetch } = usePosts({
    type: activeTab === 'cultural_posts' ? 'cultural_post' : activeTab === 'story_capsules' ? 'story_capsule' : undefined,
    following: activeTab === 'following' ? 'true' : undefined
  });

  // Track if we're currently loading more
  const [loadingMore, setLoadingMore] = useState(false);

  const observer = useRef();
  const lastPostElementRef = useCallback(node => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setLoadingMore(true);
        loadMore();
        setTimeout(() => setLoadingMore(false), 500); // Debounce visual loader natively
      }
    });
    
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore, loadMore]);

  useEffect(() => {
    refetch();
  }, [activeTab, refetch]);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Cultural Feed</h1>
        <p className="text-gray-600 dark:text-gray-400">Discover stories, recipes, and traditions from locals worldwide.</p>
      </div>

      {user && (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 mb-6 flex items-center space-x-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-700">
            {user.name?.charAt(0) || 'U'}
          </div>
          <Link href="/posts/create" className="flex-1">
            <div className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-gray-500 dark:text-gray-300 rounded-full py-2.5 px-4 text-sm font-medium">
              Share something about your culture...
            </div>
          </Link>
        </div>
      )}

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg mb-6 overflow-x-auto hide-scrollbar transition-colors">
        {['all', 'cultural_posts', 'story_capsules'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md whitespace-nowrap transition-all ${
              activeTab === tab 
                ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {tab.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
          </button>
        ))}
        {user && (
           <button
             onClick={() => setActiveTab('following')}
             className={`flex-1 py-2 px-4 text-sm font-medium rounded-md whitespace-nowrap transition-all ${
               activeTab === 'following' 
                 ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600' 
                 : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
             }`}
           >
             Following
           </button>
        )}
      </div>

      {/* Feed Content */}
      <div className="space-y-6">
        {loading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="h-64 bg-white dark:bg-gray-800 rounded-xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 animate-pulse p-4">
               <div className="flex space-x-3 mb-4">
                 <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                 <div className="flex-1 py-1"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-2"></div><div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/5"></div></div>
               </div>
               <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
            </div>
          ))
        ) : posts.length > 0 ? (
          posts.map((post, index) => {
            const isLast = posts.length === index + 1;
            const elementRef = isLast ? lastPostElementRef : null;
            
            return (
              <div key={post._id} ref={elementRef}>
                {post.type === 'story_capsule' ? (
                  <StoryCapsule post={post} />
                ) : (
                  <PostCard post={post} />
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-400 font-medium">No posts found in this category.</p>
          </div>
        )}
        
        {loadingMore && (
          <div className="py-6 flex justify-center">
            <Loader size="md" />
          </div>
        )}
        
        {!hasMore && posts.length > 0 && (
          <div className="text-center py-8 text-sm text-gray-400 dark:text-gray-500 font-medium">
             You've reached the end of the feed.
          </div>
        )}
      </div>
    </div>
  );
}
