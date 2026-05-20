'use client';
import { useState } from 'react';
import { Star, StarHalf } from 'lucide-react';
import { classNames } from '../../lib/utils';

export default function StarRating({ 
  rating = 0, 
  max = 5, 
  interactive = false, 
  onChange, 
  size = 'md', 
  showNumber = false 
}) {
  const [hoverRating, setHoverRating] = useState(0);

  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-8 h-8'
  };

  const currentDisplay = interactive ? (hoverRating || rating) : rating;

  const handleMouseEnter = (index) => {
    if (!interactive) return;
    setHoverRating(index);
  };

  const handleMouseLeave = () => {
    if (!interactive) return;
    setHoverRating(0);
  };

  const handleClick = (index) => {
    if (!interactive) return;
    if (onChange) onChange(index);
  };

  return (
    <div className="flex items-center space-x-1">
      <div 
        className={classNames('flex', interactive ? 'cursor-pointer' : '')}
        onMouseLeave={handleMouseLeave}
      >
        {[...Array(max)].map((_, i) => {
          const index = i + 1;
          const isFilled = index <= Math.floor(currentDisplay);
          const isHalf = !isFilled && index === Math.ceil(currentDisplay) && currentDisplay % 1 !== 0;

          return (
            <div
              key={i}
              onMouseEnter={() => handleMouseEnter(index)}
              onClick={() => handleClick(index)}
              className="relative"
            >
              {isHalf ? (
                <div className="relative">
                  <Star className={classNames('text-gray-300', sizes[size])} />
                  <div className="absolute inset-0 overflow-hidden w-1/2">
                    <Star className={classNames('text-yellow-400 fill-current', sizes[size])} />
                  </div>
                </div>
              ) : (
                <Star 
                  className={classNames(
                    sizes[size],
                    isFilled ? 'text-yellow-400 fill-current' : 'text-gray-300',
                    interactive ? 'hover:scale-110 transition-transform' : ''
                  )} 
                />
              )}
            </div>
          );
        })}
      </div>
      {showNumber && (
        <span className="text-sm font-medium text-gray-700 ml-1">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
