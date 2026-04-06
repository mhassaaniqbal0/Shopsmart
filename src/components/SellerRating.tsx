import React from 'react';
import { Star, ShieldCheck } from 'lucide-react';

interface SellerRatingProps {
  rating: number;
  count?: number;
  showCount?: boolean;
  size?: number;
  trustScore?: number;
}

const SellerRating: React.FC<SellerRatingProps> = ({ 
  rating, 
  count, 
  showCount = true, 
  size = 16,
  trustScore
}) => {
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={`${
              star <= rating 
                ? "fill-yellow-400 text-yellow-400" 
                : "fill-gray-200 text-gray-200"
            }`}
          />
        ))}
      </div>
      {showCount && count !== undefined && (
        <span className="text-xs text-gray-500">({count})</span>
      )}
      {trustScore !== undefined && (
        <div className={`ml-2 flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold border ${
          trustScore >= 4.5 
            ? "bg-green-50 text-green-700 border-green-200" 
            : trustScore >= 4.0 
            ? "bg-blue-50 text-blue-700 border-blue-200"
            : "bg-gray-50 text-gray-700 border-gray-200"
        }`}>
          <ShieldCheck size={12} />
          <span>{trustScore.toFixed(1)}</span>
        </div>
      )}
    </div>
  );
};

export default SellerRating;
