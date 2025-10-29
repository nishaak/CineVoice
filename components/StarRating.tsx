import React from 'react';
import { StarIcon } from './Icons';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
}

const StarRating: React.FC<StarRatingProps> = ({ rating, maxRating = 5 }) => {
  const fullStars = Math.floor(rating);
  
  return (
    <div className="flex items-center">
      {[...Array(maxRating)].map((_, index) => (
        <StarIcon
          key={index}
          className={`w-5 h-5 ${index < fullStars ? 'text-yellow-400' : 'text-gray-600'}`}
        />
      ))}
    </div>
  );
};

export default StarRating;
