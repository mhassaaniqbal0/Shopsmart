import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import type { AlibabaLaptop, DarazLaptop } from "../types/Laptop";
import ReviewsModal from "./ReviewsModal";
// import { DarazLaptop, AlibabaLaptop } from "../types/Laptop";

interface MatchedProduct {
  name: string;
  daraz?: DarazLaptop;
  alibaba?: AlibabaLaptop;
}

interface Review {
  product_name: string;
  user: string;
  rating: string;
  review_text: string;
  date: string;
}

const ProductComparison: React.FC = () => {
  const [darazData, setDarazData] = useState<DarazLaptop[]>([]);
  const [alibabaData, setAlibabaData] = useState<AlibabaLaptop[]>([]);
  const [matches, setMatches] = useState<MatchedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedProductReviews, setSelectedProductReviews] = useState<{ name: string; reviews: Review[] } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const [darazRes, alibabaRes, reviewsRes] = await Promise.all([
        fetch("/daraz_laptop.csv").then((res) => res.text()),
        fetch("/alibaba_laptop.csv").then((res) => res.text()),
        fetch("/daraz_reviews.csv").then((res) => res.text().catch(() => "")), // Handle missing file gracefully
      ]);

      const darazParsed = Papa.parse<DarazLaptop>(darazRes, {
        header: true,
        skipEmptyLines: true,
      }).data;

      const alibabaParsed = Papa.parse<AlibabaLaptop>(alibabaRes, {
        header: true,
        skipEmptyLines: true,
      }).data;

      const reviewsParsed = Papa.parse<Review>(reviewsRes, {
        header: true,
        skipEmptyLines: true,
      }).data;

      setDarazData(darazParsed);
      setAlibabaData(alibabaParsed);
      setReviews(reviewsParsed);

      // Simple fuzzy match by product name keywords
      const matched: MatchedProduct[] = [];

      darazParsed.forEach((d) => {
        const match = alibabaParsed.find((a) =>
          a.product_name
            ?.toLowerCase()
            .includes(d.product_name.split(" ")[0].toLowerCase())
        );

        if (match) {
          matched.push({
            name: d.product_name,
            daraz: d,
            alibaba: match,
          });
        }
      });

      setMatches(matched);
      setLoading(false);
    };

    loadData();
  }, []);

  const handleShowReviews = (productName: string) => {
    // Filter reviews that match the product name (fuzzy match)
    const productReviews = reviews.filter(r => 
      r.product_name?.toLowerCase().includes(productName.toLowerCase()) || 
      productName.toLowerCase().includes(r.product_name?.toLowerCase())
    );
    setSelectedProductReviews({ name: productName, reviews: productReviews });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
          <p className="text-gray-600">Loading comparison...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            <span className="bg-gradient-to-r from-primary-600 via-secondary-600 to-accent-600 bg-clip-text text-transparent">
              💻 Laptop Price Comparison
            </span>
          </h1>
          <p className="text-gray-600">Compare prices from Daraz vs Alibaba</p>
        </div>

        {matches.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-xl text-gray-700 mb-2">No matching products found</p>
            <p className="text-gray-500">Try adjusting your search criteria</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
                    <th className="px-6 py-4 text-left font-semibold rounded-tl-lg">Product</th>
                    <th className="px-6 py-4 text-center font-semibold">
                      <div className="flex items-center justify-center gap-2">
                        <span className="bg-blue-500 text-white px-3 py-1 rounded-lg text-sm font-bold">D</span>
                        <span>Daraz</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-center font-semibold rounded-tr-lg">
                      <div className="flex items-center justify-center gap-2">
                        <span className="bg-orange-500 text-white px-3 py-1 rounded-lg text-sm font-bold">A</span>
                        <span>Alibaba</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {matches.map((m, idx) => {
                    const darazPrice = m.daraz?.price ? parseFloat(m.daraz.price.replace(/[^\d.]/g, "")) : Infinity;
                    const alibabaPrice = m.alibaba?.price ? parseFloat(m.alibaba.price.replace(/[^\d.]/g, "")) : Infinity;
                    const bestDeal = darazPrice < alibabaPrice ? "daraz" : "alibaba";
                    
                    return (
                      <tr key={idx} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-6 font-semibold text-gray-900 w-1/4">
                          <div className="max-w-xs">
                            {m.name.length > 80 ? `${m.name.slice(0, 80)}...` : m.name}
                          </div>
                        </td>
                        <td className="px-6 py-6 w-1/3">
                          {m.daraz && (
                            <div className={`p-4 rounded-xl border-2 ${
                              bestDeal === "daraz" 
                                ? "bg-accent-50 border-accent-300" 
                                : "bg-gray-50 border-gray-200"
                            }`}>
                              {bestDeal === "daraz" && (
                                <span className="inline-block mb-2 bg-gradient-to-r from-accent-500 to-accent-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                                  Best Deal
                                </span>
                              )}
                              <div className="bg-white rounded-lg p-2 mb-3 flex items-center justify-center">
                                <img
                                  src={m.daraz.image}
                                  alt={m.daraz.product_name}
                                  className="h-32 object-contain"
                                />
                              </div>
                              <div className="space-y-2">
                                <p className="text-lg font-bold text-gray-900">
                                  💰 {m.daraz.price}
                                  {m.daraz.discount && (
                                    <span className="text-sm text-gray-500 ml-2">{m.daraz.discount}</span>
                                  )}
                                </p>
                                <p className="text-sm text-gray-600 flex items-center gap-1">
                                  <span>🚚</span> {m.daraz.delivery_time}
                                </p>
                                <p className="text-sm text-gray-600 flex items-center gap-1">
                                  <span>🏪</span> {m.daraz.seller}
                                </p>
                                <a
                                  href={m.daraz.laptop}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-block mt-3 w-full text-center px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg text-sm"
                                >
                                  View on Daraz
                                </a>
                                <button
                                  onClick={() => handleShowReviews(m.daraz!.product_name)}
                                  className="mt-2 w-full text-center px-4 py-2 bg-white text-blue-600 border border-blue-200 font-semibold rounded-lg hover:bg-blue-50 transition-all shadow-sm text-sm flex items-center justify-center gap-2"
                                >
                                  <span>⭐</span> Product Reviews
                                </button>
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-6 w-1/3">
                          {m.alibaba && (
                            <div className={`p-4 rounded-xl border-2 ${
                              bestDeal === "alibaba" 
                                ? "bg-accent-50 border-accent-300" 
                                : "bg-gray-50 border-gray-200"
                            }`}>
                              {bestDeal === "alibaba" && (
                                <span className="inline-block mb-2 bg-gradient-to-r from-accent-500 to-accent-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                                  Best Deal
                                </span>
                              )}
                              <div className="bg-white rounded-lg p-2 mb-3 flex items-center justify-center">
                                {m.alibaba.image ? (
                                  <img
                                    src={m.alibaba.image}
                                    alt={m.alibaba.product_name}
                                    className="h-32 object-contain"
                                  />
                                ) : (
                                  <div className="h-32 w-full flex items-center justify-center text-gray-400 bg-gray-100 rounded-lg">
                                    <span>No image</span>
                                  </div>
                                )}
                              </div>
                              <div className="space-y-2">
                                <p className="text-lg font-bold text-gray-900">
                                  💰 {m.alibaba.price}
                                </p>
                                <p className="text-sm text-gray-600 flex items-center gap-1">
                                  <span>🚚</span> {m.alibaba.delivery_time}
                                </p>
                                <p className="text-sm text-gray-600 flex items-center gap-1">
                                  <span>🏪</span> {m.alibaba.seller}
                                </p>
                                <a
                                  href={m.alibaba.laptop}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-block mt-3 w-full text-center px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-md hover:shadow-lg text-sm"
                                >
                                  View on Alibaba
                                </a>
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {selectedProductReviews && (
        <ReviewsModal
          productName={selectedProductReviews.name}
          reviews={selectedProductReviews.reviews}
          onClose={() => setSelectedProductReviews(null)}
        />
      )}
    </div>
  );
};

export default ProductComparison;
