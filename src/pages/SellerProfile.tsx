import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Star, ShieldCheck, MessageSquare, ExternalLink, ArrowLeft, Store, BadgeCheck, ThumbsUp } from "lucide-react";
import { getSellerByName, getSellerReviews } from "../services/sellerService";
import type { Seller, SellerReview } from "../types/Seller";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function SellerProfile() {
  const { platform, name } = useParams<{ platform: string; name: string }>();
  const navigate = useNavigate();
  const [seller, setSeller] = useState<Seller | null>(null);
  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (name && platform) {
        setLoading(true);
        try {
          // Decode the name if it was URL encoded
          const decodedName = decodeURIComponent(name);
          const sellerData = await getSellerByName(decodedName, platform);
          setSeller(sellerData);
          
          const reviewsData = await getSellerReviews(sellerData._id, platform, sellerData.name);
          setReviews(reviewsData);
        } catch (error) {
          console.error("Failed to load seller profile", error);
        } finally {
          setLoading(false);
        }
      }
    };
    loadData();
  }, [name, platform]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col justify-center items-center p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Seller Not Found</h2>
          <button 
            onClick={() => navigate(-1)}
            className="text-primary-600 hover:underline flex items-center gap-2"
          >
            <ArrowLeft size={20} /> Go Back
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb / Back */}
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 mb-6 transition-colors"
        >
          <ArrowLeft size={18} /> Back to Product
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Seller Info & Trust Score */}
          <div className="lg:col-span-1 space-y-6">
            {/* Seller Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                  <Store size={32} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 leading-tight">{seller.name}</h1>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                      {seller.platform}
                    </span>
                    {seller.badges?.includes("Verified") && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                        <BadgeCheck size={12} /> Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-gradient-to-br from-primary-50 to-blue-50 p-5 rounded-xl border border-blue-100">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm font-medium text-blue-900 uppercase tracking-wide">Trust Score</p>
                      <p className="text-xs text-blue-600/80 mt-1">Calculated reliability</p>
                    </div>
                    <div className="bg-white/80 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-blue-700 shadow-sm">
                      {seller.trustScore}/5.0
                    </div>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-blue-600">{seller.trustScore.toFixed(1)}</span>
                    <span className="text-lg text-blue-400 font-medium">/ 5</span>
                  </div>
                  <div className="mt-3 h-2 w-full bg-blue-200/50 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-primary-600 rounded-full" 
                      style={{ width: `${(seller.trustScore / 5) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 text-center">
                    <div className="text-2xl font-bold text-gray-800">{seller.reviewCount}</div>
                    <div className="text-xs text-gray-500 uppercase font-medium">Reviews</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 text-center">
                    <div className="text-2xl font-bold text-gray-800">{seller.internalRating}</div>
                    <div className="text-xs text-gray-500 uppercase font-medium">Avg Rating</div>
                  </div>
                </div>
              </div>
            </div>

            {/* External Ratings (Trustpilot Style Module) */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <ExternalLink size={18} className="text-gray-400" />
                  External Reputation
                </h3>
              </div>
              
              {seller.externalRating && seller.externalRating.rating > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-500 rounded flex items-center justify-center text-white font-bold text-xl">
                        ★
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 leading-none">{seller.externalRating.source}</p>
                        <a 
                          href={seller.externalRating.url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-xs text-green-700 hover:underline mt-1 block"
                        >
                          Verify Source
                        </a>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-green-700">{seller.externalRating.rating}</div>
                      <div className="text-xs text-green-600">Excellent</div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 text-center">
                    Rating synced from {seller.externalRating.source} on {new Date(seller.externalRating.lastUpdated).toLocaleDateString()}
                  </p>
                </div>
              ) : (
                <div className="text-center py-6 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                  <p className="text-gray-500 text-sm">No external reputation data available.</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Detailed Reviews */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Seller Reviews</h2>
                  <p className="text-sm text-gray-500">
                    Reviews from {seller.platform} and verified buyers
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <select className="text-sm border-gray-200 rounded-lg shadow-sm focus:border-primary-500 focus:ring-primary-500">
                    <option>Most Recent</option>
                    <option>Highest Rated</option>
                    <option>Lowest Rated</option>
                  </select>
                </div>
              </div>

              <div className="divide-y divide-gray-100">
                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <div key={review._id} className="p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-500 font-bold text-sm">
                            {review.user.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 text-sm">{review.user.name}</h4>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <span>Verified Purchase</span>
                              <span>•</span>
                              <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        {/* Platform Badge on Review */}
                        <div className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded font-medium">
                          Verified Buyer
                        </div>
                      </div>

                      <div className="flex items-center gap-1 mb-3">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={16}
                            className={`${
                              star <= review.rating 
                                ? "fill-yellow-400 text-yellow-400" 
                                : "fill-gray-200 text-gray-200"
                            }`}
                          />
                        ))}
                      </div>

                      <p className="text-gray-700 leading-relaxed text-sm">
                        {review.comment}
                      </p>

                      <div className="mt-4 flex items-center gap-4">
                        <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors">
                          <ThumbsUp size={14} /> Helpful
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                      <MessageSquare size={32} />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-1">No reviews yet</h3>
                    <p className="text-gray-500 text-sm">Be the first to share your experience with this seller.</p>
                  </div>
                )}
              </div>
              
              {reviews.length > 0 && (
                <div className="p-4 border-t border-gray-100 bg-gray-50 text-center">
                  <button className="text-primary-600 font-medium text-sm hover:underline">
                    Load More Reviews
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
