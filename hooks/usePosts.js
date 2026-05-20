'use client';
import { useState, useCallback, useMemo } from 'react';
import postService from '../lib/services/postService';
import { useToast } from '../context/ToastContext';

export default function usePosts(params = {}) {
  // Stabilize params object to prevent infinite re-renders when passed as an inline literal
  const initialParams = useMemo(() => params, [JSON.stringify(params)]);
  
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const toast = useToast();

  const fetchPosts = useCallback(async (params = initialParams, pageNum = 1, append = false) => {
    setLoading(true);
    setError(null);
    try {
      const response = await postService.getPosts({ ...params, page: pageNum });
      const posts = response.data || [];
      
      setData(prev => append ? [...prev, ...posts] : posts);
      setPage(pageNum);
      setHasMore(posts.length > 0); // basic boolean check, actual API might use meta.pages
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, [initialParams]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchPosts(initialParams, page + 1, true);
    }
  }, [loading, hasMore, page, fetchPosts, initialParams]);

  const likePost = async (id) => {
    try {
      // Optimistic upate
      setData(prev => prev.map(post => {
        if (post._id === id) {
          const isLiked = post.isLikedByMe;
          return {
            ...post,
            isLikedByMe: !isLiked,
            likesCount: isLiked ? post.likesCount - 1 : post.likesCount + 1
          };
        }
        return post;
      }));
      // Server action
      await postService.likePost(id);
    } catch (err) {
      // Revert if failed (simplified: just refetch)
      fetchPosts(initialParams, 1, false);
      toast.error('Failed to update reaction');
    }
  };

  const createPost = async (postData) => {
     try {
       const res = await postService.createPost(postData);
       setData(prev => [res.data, ...prev]);
       toast.success('Post published!');
       return res.data;
     } catch (err) {
       toast.error(err.response?.data?.message || 'Failed to create post');
       throw err;
     }
  };

  const refetch = useCallback(() => fetchPosts(initialParams, 1, false), [fetchPosts, initialParams]);

  return {
    data,
    loading,
    error,
    refetch,
    loadMore,
    hasMore,
    likePost,
    createPost
  };
}
