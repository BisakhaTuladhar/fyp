'use client';
import { useState, useCallback, useMemo } from 'react';
import guideService from '../lib/services/guideService';
import { useToast } from '../context/ToastContext';

export default function useGuides(filters = {}) {
  // Stabilize filters object to prevent infinite re-renders when passed as an inline literal
  const initialFilters = useMemo(() => filters, [JSON.stringify(filters)]);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, hasMore: true });
  const toast = useToast();

  const fetchGuides = useCallback(async (filters = initialFilters, page = 1, append = false) => {
    setLoading(true);
    setError(null);
    try {
      const response = await guideService.searchGuides({ ...filters, page, limit: pagination.limit });
      
      // Backend returns GuideProfile docs with userId populated as {name, email, avatar}
      // GuideCard expects { user: {_id, name, avatar, ...}, profile: {bio, expertise, location, ...} }
      const rawGuides = response.data || [];
      const guides = rawGuides.map(gp => ({
        user: {
          _id: gp.userId?._id || gp.userId,
          name: gp.userId?.name || 'Unknown',
          email: gp.userId?.email || '',
          avatar: gp.userId?.avatar || '',
          isVerified: gp.verificationStatus === 'verified'
        },
        profile: {
          _id: gp._id,
          bio: gp.bio,
          expertise: gp.expertise,
          languages: gp.languages,
          location: gp.location,
          availability: gp.availability,
          pricing: gp.pricing,
          hourlyRate: gp.pricing?.hourlyRate,
          averageRating: gp.averageRating,
          totalReviews: gp.totalReviews,
          totalBookings: gp.totalBookings,
          gallery: gp.gallery,
          profileVideo: gp.gallery?.[0] || null
        }
      }));
      const meta = response.pagination || { total: response.total || guides.length, page };
      
      setData(prev => append ? [...prev, ...guides] : guides);
      setPagination(prev => ({ 
         ...prev, 
         page: meta.page, 
         total: meta.total, 
         hasMore: append ? prev.hasMore : guides.length === prev.limit // simplistic assumption if total missing
      }));
    } catch (err) {
       const msg = err.response?.data?.message || 'Failed to fetch guides';
       setError(msg);
       toast.error(msg);
    } finally {
       setLoading(false);
    }
  }, [initialFilters, pagination.limit, toast]);

  const loadMore = useCallback(() => {
    if (!loading && pagination.hasMore) {
       fetchGuides(initialFilters, pagination.page + 1, true);
    }
  }, [loading, pagination, fetchGuides, initialFilters]);

  const refetch = useCallback(() => fetchGuides(initialFilters, 1, false), [fetchGuides, initialFilters]);

  return {
    data,
    loading,
    error,
    refetch,
    loadMore,
    hasMore: pagination.hasMore,
    total: pagination.total
  };
}
