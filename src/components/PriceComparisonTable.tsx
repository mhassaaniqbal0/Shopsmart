
const priceData = [
  {
    platform: "Daraz",
    price: "Rs. 249,999",
    rating: 4.7,
    delivery: "2–4 days",
    sellerRating: 4.8,
    link: "#",
    iconColor: "bg-blue-500",
    label: "D",
    isBestDeal: false,
  },
  {
    platform: "Temu",
    price: "Rs. 239,999",
    rating: 4.5,
    delivery: "3–5 days",
    sellerRating: 4.3,
    link: "#",
    iconColor: "bg-red-500",
    label: "T",
    isBestDeal: false,
  },
  {
    platform: "OLX",
    price: "Rs. 199,999",
    rating: 4.2,
    delivery: "Pickup",
    sellerRating: 3.9,
    link: "#",
    iconColor: "bg-green-500",
    label: "O",
    isBestDeal: true,
  },
];

export default function PriceComparisonTable() {
  return (
    <div className="overflow-x-auto bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent mb-2">
          Price Comparison
        </h2>
        <p className="text-gray-600 text-sm">Compare prices across different platforms</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
              <th className="px-6 py-4 text-left font-semibold rounded-tl-lg">Platform</th>
              <th className="px-6 py-4 text-left font-semibold">Price</th>
              <th className="px-6 py-4 text-left font-semibold">Rating</th>
              <th className="px-6 py-4 text-left font-semibold">Delivery Time</th>
              <th className="px-6 py-4 text-left font-semibold">Seller Rating</th>
              <th className="px-6 py-4 text-center font-semibold rounded-tr-lg">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {priceData.map((item, idx) => (
              <tr
                key={idx}
                className={`hover:bg-gray-50 transition-colors ${
                  item.isBestDeal ? "bg-accent-50 border-l-4 border-accent-500" : ""
                }`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`${item.iconColor} text-white font-bold rounded-lg w-10 h-10 flex items-center justify-center shadow-md`}>
                      {item.label}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{item.platform}</div>
                      {item.isBestDeal && (
                        <span className="inline-block mt-1 bg-gradient-to-r from-accent-500 to-accent-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                          Best Deal
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`font-bold text-lg ${
                      item.isBestDeal ? "text-accent-700" : "text-gray-900"
                    }`}
                  >
                    {item.price}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-500">⭐</span>
                    <span className="font-medium text-gray-700">{item.rating}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-700">{item.delivery}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-500">⭐</span>
                    <span className="font-medium text-gray-700">{item.sellerRating}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block px-4 py-2 bg-gradient-to-r from-primary-600 to-secondary-600 text-white font-semibold rounded-lg hover:from-primary-700 hover:to-secondary-700 transition-all shadow-md hover:shadow-lg text-sm"
                  >
                    Visit Store
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
