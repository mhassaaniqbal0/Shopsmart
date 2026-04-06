import { type Product } from "../types/Product";
import { useNavigate } from "react-router-dom";
import { Store, ShieldCheck, Heart, Plus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { wishlistService } from "../services/wishlistService";
import { useState, useEffect } from "react";

function formatRemainingTime(seconds: number) {
  const clamped = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hours > 0) {
    return `${hours}h ${minutes.toString().padStart(2, "0")}m`;
  }
  return `${minutes.toString().padStart(2, "0")}m ${secs
    .toString()
    .padStart(2, "0")}s`;
}

export default function ProductCard({ product }: { product: Product }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [showWishlistDropdown, setShowWishlistInput] = useState(false);
  const [wishlists, setWishlists] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (showWishlistDropdown && isAuthenticated) {
      wishlistService.getUserWishlists().then(setWishlists);
    }
  }, [showWishlistDropdown, isAuthenticated]);

  const handleAddToWishlist = async (e: React.MouseEvent, wishlistId: string) => {
    e.stopPropagation();
    setIsAdding(true);
    try {
      const platformPrice = product.platformPrices?.[0] || { price: "N/A", platform: "Daraz" };
      await wishlistService.addProduct(wishlistId, {
        productId: product.id,
        productName: product.name,
        price: platformPrice.price,
        image: product.image,
        platform: (platformPrice.platform?.toLowerCase() || 'daraz') as any
      });
      alert("Added to wishlist!");
      setShowWishlistInput(false);
    } catch (error: any) {
      alert(error.response?.data?.message || "Error adding to wishlist");
    } finally {
      setIsAdding(false);
    }
  };

  const handleSellerClick = (e: React.MouseEvent, platform: string, sellerName?: string) => {
    e.stopPropagation();
    e.preventDefault();
    const name = sellerName || `${platform} Official Store`;
    navigate(`/seller/${platform}/${encodeURIComponent(name)}`);
  };

  const prices = product.platformPrices.map((p) => {
    const numeric = parseInt(p.price.replace(/[^\d]/g, ""));
    return { ...p, numeric };
  });
  const lowestPrice = Math.min(...prices.map((p) => p.numeric));
  const bestDeal = prices.find((p) => p.numeric === lowestPrice);
  
  const isPromoted = user?.promotedProducts?.includes(product.id);

  return (
    <div className="group cursor-pointer bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-primary-200">
      <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 p-6 flex items-center justify-center h-48">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-110"
        />
        {isPromoted && (
          <span className="absolute top-3 left-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md z-10">
            🚀 Promoted
          </span>
        )}
        {bestDeal && (
          <span className="absolute top-3 left-3 bg-gradient-to-r from-accent-500 to-accent-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md z-10">
            Best Deal
          </span>
        )}

        {/* Wishlist Button */}
        {isAuthenticated && (
          <div className="absolute top-3 right-3 flex flex-col items-end z-20">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowWishlistInput(!showWishlistDropdown);
              }}
              className={`p-2 rounded-full shadow-lg transition-all ${
                showWishlistDropdown ? 'bg-primary-600 text-white' : 'bg-white text-gray-400 hover:text-primary-600'
              }`}
            >
              <Heart className={`w-5 h-5 ${showWishlistDropdown ? 'fill-current' : ''}`} />
            </button>
            
            {showWishlistDropdown && (
              <div className="mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 animate-in fade-in zoom-in-95 duration-200">
                <p className="px-4 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Add to List</p>
                {(wishlists || []).map(w => (
                  <button
                    key={w._id}
                    disabled={isAdding}
                    onClick={(e) => handleAddToWishlist(e, w._id)}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 flex items-center justify-between group"
                  >
                    <span className="truncate">{w.name}</span>
                    <Plus className="w-3 h-3 opacity-0 group-hover:opacity-100" />
                  </button>
                ))}
                {(wishlists || []).length === 0 && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); navigate('/wishlist'); }}
                    className="w-full px-4 py-2 text-left text-xs text-primary-600 font-bold hover:bg-primary-50"
                  >
                    + Create a Wishlist
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 min-h-[3.5rem]">
          {product.name}
        </h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {product.badge === "FLASH_DEAL" && (
            <span className="text-xs font-semibold bg-red-500 text-white px-2 py-1 rounded-full">
              Flash Deal
            </span>
          )}
          {product.badge === "BEST_VALUE" && (
            <span className="text-xs font-semibold bg-emerald-500 text-white px-2 py-1 rounded-full">
              Best Value
            </span>
          )}
          {product.badge === "LIMITED_TIME" && (
            <span className="text-xs font-semibold bg-orange-500 text-white px-2 py-1 rounded-full">
              Limited Time
            </span>
          )}
          {product.badge === "PERSONALIZED" && (
            <span className="text-xs font-semibold bg-indigo-500 text-white px-2 py-1 rounded-full">
              Recommended for you
            </span>
          )}
        </div>
        
        <div className="space-y-2">
          {product.platformPrices.map((p) => {
            const numeric = parseInt(p.price.replace(/[^\d]/g, ""));
            const isBestDeal = numeric === lowestPrice;
            return (
              <div
                key={p.platform}
                className={`flex flex-col p-2 rounded-lg ${
                  isBestDeal
                    ? "bg-gradient-to-r from-accent-50 to-accent-100 border border-accent-200"
                    : "bg-gray-50"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded ${
                        p.platform === "Daraz"
                          ? "bg-blue-100 text-blue-700"
                          : p.platform === "Telemart"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {p.platform}
                    </span>
                    {p.rating && (
                      <span className="text-xs text-gray-600 flex items-center">
                        ⭐ {p.rating}
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-bold ${
                      isBestDeal ? "text-accent-700 text-lg" : "text-gray-700"
                    }`}
                  >
                    {p.price}
                  </span>
                </div>
                
                {/* Seller Info */}
                <div className="mt-1 flex items-center gap-1">
                  <span className="text-[10px] text-gray-500">Sold by:</span>
                  <button 
                    onClick={(e) => handleSellerClick(e, p.platform, p.sellerName)}
                    className="flex items-center gap-1 text-[10px] font-medium text-blue-600 hover:underline hover:text-blue-800 transition-colors"
                  >
                    <Store size={10} />
                    {p.sellerName || "Official Store"}
                    <ShieldCheck size={10} className="text-green-500" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        {product.remainingTime !== undefined && product.remainingTime > 0 && (
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded-full">
              Limited offer
            </span>
            <span className="text-xs font-mono text-gray-700">
              {formatRemainingTime(product.remainingTime)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}