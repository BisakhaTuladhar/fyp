'use client';
import { useState, useCallback } from 'react';
import reviewService from '../lib/services/reviewService';
import { useToast } from '../context/ToastContext';

export default function useReviews(targetId, type = 'guide') {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();

  const fetchReviews = useCallback(async () => {
    if (!targetId) return;
    setLoading(true);
    try {
      let res;
      if (type === 'guide') {
        res = await reviewService.getGuideReviews(targetId);
      } else {
        res = await reviewService.getBookingReviews(targetId);
      }
      setReviews(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  }, [targetId, type]);

  const submitReview = async (reviewData) => {
    try {
      const res = await reviewService.createReview({ ...reviewData, targetId, targetModel: type === 'guide' ? 'User' : 'Booking' });
      setReviews(prev => [res.data, ...prev]);
      toast.success('Review submitted successfully!');
      return res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
      throw err;
    }
  };

  return {
    reviews,
    loading,
    error,
    fetchReviews,
    submitReview
  };
}
