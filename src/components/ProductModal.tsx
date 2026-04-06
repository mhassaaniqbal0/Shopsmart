import type { Product } from "../types/Product";
import WishlistButton from "./WishlistButton";
import { useAuth } from "../context/AuthContext";

interface Props {
  product: Product | null;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: Props) {
  const { recordPurchase, promoteProduct, isAuthenticated } = useAuth();

  if (!product) return null;

  // Find the lowest price
  const prices = product.platformPrices.map((p) => {
    const numeric = parseInt(p.price.replace(/[^\d]/g, ""));
    return { ...p, numeric };
  });
  const lowestPrice = Math.min(...prices.map((p) => p.numeric));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 transition-all"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-8 mb-6">
            <div className="w-full md:w-1/3 flex-shrink-0">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 flex items-center justify-center h-64 md:h-80">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="mt-4 space-y-3">
                <WishlistButton productId={product?.id} />
                
                {isAuthenticated ? (
                  <>
                    <button
                      onClick={() => recordPurchase()}
                      className="w-full bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors shadow-md flex items-center justify-center gap-2"
                    >
                      <span>🛍️</span> Simulate Purchase
                    </button>

                    <button
                      onClick={async () => {
                          if (product?.id && await promoteProduct(100, product.id)) {
                              alert("Product Promoted successfully!");
                          }
                      }}
                      className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors shadow-md flex items-center justify-center gap-2"
                    >
                      <span>🚀</span> Promote (100 Coins)
                    </button>
                  </>
                ) : (
                  <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-600 mb-2">Login to earn coins & rewards!</p>
                    <a href="/login" className="text-primary-600 font-semibold text-sm hover:underline">Sign In Now</a>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1">
              <h2 className="text-3xl font-bold text-gray-900 mb-3">{product.name}</h2>

              {product.description && (
                <p className="text-gray-600 mb-4 leading-relaxed">{product.description}</p>
              )}

              {product.summary && (
                <div className="bg-gradient-to-r from-primary-50 to-secondary-50 border-l-4 border-primary-500 p-4 mb-6 rounded-lg">
                  <div className="flex items-start gap-2">
                    <span className="text-2xl">💡</span>
                    <div>
                      <p className="font-semibold text-primary-900 mb-1">Quick Insight</p>
                      <p className="text-sm text-gray-700">{product.summary}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Available Offers</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
                    <th className="px-4 py-3 text-left font-semibold rounded-tl-lg">Platform</th>
                    <th className="px-4 py-3 text-left font-semibold">Price</th>
                    <th className="px-4 py-3 text-left font-semibold">Rating</th>
                    <th className="px-4 py-3 text-left font-semibold">Delivery</th>
                    <th className="px-4 py-3 text-left font-semibold">Stock</th>
                    <th className="px-4 py-3 text-center font-semibold rounded-tr-lg">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {prices.map((p, index) => {
                    const isBestDeal = p.numeric === lowestPrice;
                    return (
                      <tr
                        key={p.platform}
                        className={`hover:bg-gray-50 transition-colors ${
                          isBestDeal ? "bg-accent-50" : ""
                        }`}
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs font-bold px-3 py-1 rounded-full ${
                                p.platform === "Daraz"
                                  ? "bg-blue-100 text-blue-700"
                                  : p.platform === "Telemart"
                                  ? "bg-purple-100 text-purple-700"
                                  : "bg-gray-200 text-gray-700"
                              }`}
                            >
                              {p.platform}
                            </span>
                            {isBestDeal && (
                              <span className="bg-gradient-to-r from-accent-500 to-accent-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                                Best Deal
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`font-bold ${
                              isBestDeal ? "text-accent-700 text-lg" : "text-gray-900"
                            }`}
                          >
                            {p.price}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          {p.rating ? (
                            <div className="flex items-center gap-1">
                              <span className="text-yellow-500">⭐</span>
                              <span className="font-medium">{p.rating}</span>
                            </div>
                          ) : (
                            <span className="text-gray-400">N/A</span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-gray-600">
                          {p.deliveryTime || "N/A"}
                        </td>
                        <td className="px-4 py-4">
                          {p.stockAvailable ? (
                            <span className="inline-flex items-center gap-1 text-green-600 font-medium">
                              <span>✓</span> In Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-red-600 font-medium">
                              <span>✗</span> Out of Stock
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-center">
                          <a
                            href={p.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block px-4 py-2 bg-gradient-to-r from-primary-600 to-secondary-600 text-white font-semibold rounded-lg hover:from-primary-700 hover:to-secondary-700 transition-all shadow-md hover:shadow-lg"
                          >
                            Visit Store
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
