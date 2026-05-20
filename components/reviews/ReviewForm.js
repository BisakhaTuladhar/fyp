'use client';
import { useState } from 'react';
import StarRating from './StarRating';
import Button from '../ui/Button';

export default function ReviewForm({ onSubmit, loading = false, onCancel }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please provide a rating');
      return;
    }
    if (comment.trim().length < 10) {
      setError('Please write at least 10 characters in your review');
      return;
    }
    
    setError('');
    onSubmit({ rating, comment });
  };

  return (
    <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Leave a Review</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Overall Rating</label>
          <StarRating 
            rating={rating} 
            interactive={true} 
            onChange={setRating} 
            size="lg" 
          />
        </div>

        <div>
          <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
            Share your experience
          </label>
          <textarea
            id="comment"
            rows={4}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-3"
            placeholder="What was the highlight of your journey?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>

        <div className="flex justify-end space-x-3 pt-2">
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
          )}
          <Button type="submit" isLoading={loading}>
            Submit Review
          </Button>
        </div>
      </form>
    </div>
  );
}
