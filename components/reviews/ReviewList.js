'use client';
import ReviewCard from './ReviewCard';
import StarRating from './StarRating';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';

export default function ReviewList({ reviews = [], averageRating = 0, totalReviews = 0 }) {
  if (reviews.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-gray-500">
          No reviews yet. Check back after someone completes an experience.
        </CardContent>
      </Card>
    );
  }

  // Pre-calculate rating distributions mapping 1 through 5
  const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => {
    const rounded = Math.round(r.rating);
    if(ratingCounts[rounded] !== undefined) {
      ratingCounts[rounded] += 1;
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Guest Reviews</CardTitle>
      </CardHeader>
      
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-8 p-6">
        {/* Left Side: Summary */}
        <div className="col-span-1">
          <div className="flex flex-col items-center justify-center h-full bg-gray-50 rounded-xl p-6 border border-gray-100">
            <div className="text-5xl font-extrabold text-gray-900 mb-2">
              {averageRating.toFixed(1)}
            </div>
            <StarRating rating={averageRating} size="lg" />
            <div className="text-sm text-gray-500 mt-2 font-medium">
              Based on {totalReviews} reviews
            </div>
            
            <div className="w-full mt-6 space-y-2">
              {[5, 4, 3, 2, 1].map(stars => {
                const count = ratingCounts[stars];
                const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                
                return (
                  <div key={stars} className="flex items-center text-sm">
                    <span className="w-4 font-medium text-gray-700">{stars}</span>
                    <StarRating rating={1} max={1} size="sm" />
                    <div className="flex-1 mx-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-yellow-400 rounded-full" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-gray-500 text-xs">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: List */}
        <div className="col-span-1 md:col-span-2">
          <div className="space-y-2">
            {reviews.map((review, i) => (
              <ReviewCard key={review._id || i} review={review} />
            ))}
          </div>
          {reviews.length < totalReviews && (
            <div className="mt-6 flex justify-center">
              <Button variant="outline" size="sm">Load More Reviews</Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
