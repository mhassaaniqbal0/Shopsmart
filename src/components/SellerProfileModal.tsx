import React, { useState, useEffect } from 'react';
import { X, ExternalLink, MessageSquare } from 'lucide-react';
import type { Seller, SellerReview } from '../types/Seller';
import { getSellerReviews, addSellerReview } from '../services/sellerService';
import SellerRating from './SellerRating';
import SellerBadge from './SellerBadge';
import { useAuth } from '../context/AuthContext';

interface SellerProfileModalProps {
  seller: Seller;
  isOpen: boolean;
  onClose: () => void;
}

const SellerProfileModal: React.FC<SellerProfileModalProps> = ({ seller, isOpen, onClose }) => {
  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews'>('overview');
  
  // Review Form State
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { token, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isOpen && seller._id) {
      loadReviews();
    }
  }, [isOpen, seller]);

  const loadReviews = async () => {
    setLoading(true);
    const data = await getSellerReviews(seller._id, seller.platform, seller.name);
    setReviews(data);
    setLoading(false);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    
    setSubmitting(true);
    try {
      await addSellerReview(seller._id, rating, comment, token);
      await loadReviews();
      setRating(0);
      setComment("");
      setActiveTab('reviews');
    } catch (error) {
      console.error("Failed to submit review", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-xl">
        
        {/* Header */}
        <div className="p-4 border-b flex justify-between items-start bg-gray-50">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{seller.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-gray-500">{seller.platform}</span>
              <div className="h-1 w-1 rounded-full bg-gray-300"></div>
              <SellerRating rating={seller.internalRating} count={seller.reviewCount} size={14} />
            </div>
            <SellerBadge badges={seller.badges} />
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <button 
            className={`flex-1 py-3 text-sm font-medium ${activeTab === 'overview' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`flex-1 py-3 text-sm font-medium ${activeTab === 'reviews' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews ({seller.reviewCount})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'overview' ? (
            <div className="space-y-6">
              {/* Trust Score Card */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-blue-900">Trust Score</h3>
                  <p className="text-sm text-blue-700">Aggregated from internal & external sources</p>
                </div>
                <div className="text-3xl font-bold text-blue-600">{seller.trustScore.toFixed(1)}<span className="text-lg text-blue-400">/5</span></div>
              </div>

              {/* External Ratings */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <ExternalLink size={16} /> External Ratings
                </h3>
                {seller.externalRating.rating > 0 ? (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{seller.externalRating.source}</p>
                      <a href={seller.externalRating.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline">
                        View Source
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="px-2 py-1 bg-green-100 text-green-800 rounded font-bold">
                        {seller.externalRating.rating}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No external ratings found.</p>
                )}
              </div>

              {/* Submit Review CTA */}
              {isAuthenticated ? (
                 <div className="border rounded-lg p-4 bg-gray-50">
                   <h3 className="font-semibold mb-2">Rate this Seller</h3>
                   <form onSubmit={handleSubmitReview}>
                     <div className="flex gap-2 mb-3">
                       {[1, 2, 3, 4, 5].map((star) => (
                         <button
                           key={star}
                           type="button"
                           onClick={() => setRating(star)}
                           className="focus:outline-none transition-transform hover:scale-110"
                         >
                           <Star
                             size={24}
                             className={`${star <= rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
                           />
                         </button>
                       ))}
                     </div>
                     <textarea
                       className="w-full p-2 border rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                       rows={3}
                       placeholder="Share your experience with this seller..."
                       value={comment}
                       onChange={(e) => setComment(e.target.value)}
                       required
                     />
                     <button 
                       type="submit" 
                       disabled={submitting || rating === 0}
                       className="mt-2 w-full bg-blue-600 text-white py-2 rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                     >
                       {submitting ? "Submitting..." : "Submit Review"}
                     </button>
                   </form>
                 </div>
              ) : (
                <div className="text-center p-4 bg-gray-50 rounded border border-dashed">
                  <p className="text-sm text-gray-500">Please login to rate this seller.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {loading ? (
                <p className="text-center text-gray-500 py-4">Loading reviews...</p>
              ) : reviews.length > 0 ? (
                reviews.map((review) => (
                  <div key={review._id} className="border-b pb-4 last:border-0">
                    <div className="flex justify-between mb-1">
                      <span className="font-medium text-sm">{review.user.name || review.user.username || "User"}</span>
                      <span className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={12}
                          className={`${star <= review.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-gray-600">{review.comment}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare size={32} className="mx-auto mb-2 opacity-20" />
                  <p>No reviews yet. Be the first to review!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerProfileModal;
