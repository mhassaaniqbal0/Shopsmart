import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import type { Product } from "../types/Product";
import PriceChart from "../components/PriceChart";
import { useAuth } from "../context/AuthContext";


export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const { recordPurchase, promoteProduct } = useAuth();

  useEffect(() => {
    // Simulate fetching product by ID
    setProduct({
      id: "1",
      name: "iPhone 13",
      image: "https://i.imgur.com/iphone.jpg",
      platformPrices: [
        { platform: "Daraz", price: "Rs 220,000", link: "#",rating:4.5, deliveryTime:"2 days", stockAvailable:true },
        { platform: "OLX", price: "Rs 215,000", link: "#",rating:5, deliveryTime:"2 days", stockAvailable:true },
      ],
      description: "Latest Apple iPhone 13 with A15 Bionic chip.",
      summary: "The iPhone 13 is the latest smartphone from Apple.",
    });
  }, [id]);

  if (!product) return <div className="min-h-screen bg-slate-50 p-6 text-slate-700">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="max-w-6xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-6 md:p-8">
        <div className="flex flex-col md:flex-row gap-8">
<img
  src={product.image}
  alt={product.name}
  className="w-full max-w-xs md:max-w-sm lg:max-w-md mx-auto rounded-xl border border-slate-200 bg-slate-50 p-4"
/>

 <div className="flex-1">
          <h1 className="text-3xl font-bold mb-4 text-slate-900">{product.name}</h1>
          <ul className="mb-4 space-y-1 text-slate-700">
            {product.platformPrices.map((p) => (
              <li key={p.platform}>
                <span className="font-medium">{p.platform}:</span> {p.price}
              </li>
            ))}
          </ul>

          {/* Placeholder Price Prediction */}
          <div className="mt-4 text-primary-700 font-semibold">
            Suggestion: Best time to buy now.
          </div>
          
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              onClick={() => recordPurchase()}
              className="bg-primary-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-primary-700 transition-colors shadow-sm"
            >
              Simulate Purchase
            </button>
            <button
              onClick={async () => {
                  if (product?.id && await promoteProduct(100, product.id)) {
                      alert("Product Promoted successfully!");
                  }
              }}
              className="bg-slate-900 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-slate-800 transition-colors shadow-sm"
            >
              Promote Product (100 Coins)
            </button>
          </div>
        </div>
      </div>

      {/* Price Chart Placeholder */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-3 text-slate-900">Price History</h2>
        <PriceChart />
      </div>

      {/* Reviews */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-2 text-slate-900">Reviews</h2>
        
      </div>
      </div>
    </div>
  );
}
