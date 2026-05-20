import { formatDate } from '../../lib/utils';
import StarRating from './StarRating';

export default function ReviewCard({ review }) {
  if (!review) return null;

  return (
    <div className="py-6 border-b border-gray-100 last:border-0">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
            {review.traveler?.name ? review.traveler.name.charAt(0) : 'U'}
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">{review.traveler?.name || 'Anonymous User'}</h4>
            <div className="text-xs text-gray-500">{formatDate(review.createdAt)}</div>
          </div>
        </div>
        <div className="flex items-center">
          <StarRating rating={review.rating} size="sm" />
        </div>
      </div>
      <div className="mt-4 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
        {review.comment}
      </div>
    </div>
  );
}
