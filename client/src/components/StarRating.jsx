import React, { useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating = 0, interactive = false, onRatingChange, size = 18 }) => {
  const [hoverRating, setHoverRating] = useState(0);

  const handleClick = (value) => {
    if (interactive && onRatingChange) {
      onRatingChange(value);
    }
  };

  const handleMouseEnter = (value) => {
    if (interactive) {
      setHoverRating(value);
    }
  };

  const handleMouseLeave = () => {
    if (interactive) {
      setHoverRating(0);
    }
  };

  const renderStars = () => {
    const stars = [];
    const currentRating = hoverRating || rating;

    for (let i = 1; i <= 5; i++) {
      let isFilled = false;
      let isHalf = false;

      if (currentRating >= i) {
        isFilled = true;
      } else if (currentRating > i - 1 && currentRating < i) {
        isHalf = true;
      }

      stars.push(
        <span
          key={i}
          onClick={() => handleClick(i)}
          onMouseEnter={() => handleMouseEnter(i)}
          onMouseLeave={handleMouseLeave}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
          className={`inline-flex items-center transition-transform ${interactive ? 'hover:scale-110 duration-100' : ''}`}
        >
          {isHalf ? (
            <div style={{ width: size, height: size }} className="relative inline-block">
              <Star
                size={size}
                className="text-slate-300 fill-none absolute top-0 left-0"
              />
              <div style={{ width: '50%' }} className="absolute top-0 left-0 overflow-hidden">
                <Star
                  size={size}
                  className="text-amber-500 fill-amber-500"
                />
              </div>
            </div>
          ) : (
            <Star
              size={size}
              className={`${isFilled ? 'text-amber-500 fill-amber-500' : 'text-slate-300 fill-none'}`}
            />
          )}
        </span>
      );
    }
    return stars;
  };

  return <div className="flex gap-1">{renderStars()}</div>;
};

export default StarRating;
