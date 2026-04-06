import React from 'react';
import { Shield, CheckCircle, Award, TrendingUp } from 'lucide-react';

interface SellerBadgeProps {
  badges: string[];
}

const SellerBadge: React.FC<SellerBadgeProps> = ({ badges }) => {
  if (!badges || badges.length === 0) return null;

  const getBadgeIcon = (badge: string) => {
    switch (badge) {
      case "Top Rated": return <Award size={12} />;
      case "Verified": return <CheckCircle size={12} />;
      case "Trusted": return <Shield size={12} />;
      case "Rising Star": return <TrendingUp size={12} />;
      default: return <Shield size={12} />;
    }
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case "Top Rated": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Verified": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Trusted": return "bg-green-100 text-green-800 border-green-200";
      case "Rising Star": return "bg-purple-100 text-purple-800 border-purple-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {badges.map((badge, index) => (
        <span 
          key={index} 
          className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium border ${getBadgeColor(badge)}`}
        >
          {getBadgeIcon(badge)}
          {badge}
        </span>
      ))}
    </div>
  );
};

export default SellerBadge;
