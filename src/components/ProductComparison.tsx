import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import type { AlibabaLaptop, DarazLaptop } from "../types/Laptop";
// import { DarazLaptop, AlibabaLaptop } from "../types/Laptop";

interface MatchedProduct {
  name: string;
  daraz?: DarazLaptop;
  alibaba?: AlibabaLaptop;
}

const ProductComparison: React.FC = () => {
  const [darazData, setDarazData] = useState<DarazLaptop[]>([]);
  const [alibabaData, setAlibabaData] = useState<AlibabaLaptop[]>([]);
  const [matches, setMatches] = useState<MatchedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const [darazRes, alibabaRes] = await Promise.all([
        fetch("/daraz_laptop.csv").then((res) => res.text()),
        fetch("/alibaba_laptop.csv").then((res) => res.text()),
      ]);

      const darazParsed = Papa.parse<DarazLaptop>(darazRes, {
        header: true,
        skipEmptyLines: true,
      }).data;

      const alibabaParsed = Papa.parse<AlibabaLaptop>(alibabaRes, {
        header: true,
        skipEmptyLines: true,
      }).data;

      setDarazData(darazParsed);
      setAlibabaData(alibabaParsed);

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

  if (loading) return <p className="text-center mt-6">Loading comparison...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-center mb-8">
        💻 Laptop Price Comparison (Daraz vs Alibaba)
      </h1>

      {matches.length === 0 ? (
        <p className="text-center text-gray-500">
          No matching products found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300 rounded-lg">
            <thead className="bg-pink-100">
              <tr>
                <th className="py-3 px-4 border">Product</th>
                <th className="py-3 px-4 border text-pink-600">Daraz</th>
                <th className="py-3 px-4 border text-pink-600">Alibaba</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((m, idx) => (
                <tr key={idx} className="border hover:bg-gray-50">
                  <td className="p-4 border font-semibold w-1/4">
                    {m.name.slice(0, 80)}...
                  </td>
                  <td className="p-4 border w-1/3">
                    {m.daraz && (
                      <div>
                        <img
                          src={m.daraz.image}
                          alt={m.daraz.product_name}
                          className="h-28 mx-auto mb-2"
                        />
                        <p>
                          💰 <strong>{m.daraz.price}</strong>{" "}
                          <span className="text-gray-500">{m.daraz.discount}</span>
                        </p>
                        <p>🚚 {m.daraz.delivery_time}</p>
                        <p>🏪 {m.daraz.seller}</p>
                        <a
                          href={m.daraz.laptop}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-pink-500 underline"
                        >
                          View on Daraz
                        </a>
                      </div>
                    )}
                  </td>
                  <td className="p-4 border w-1/3">
                    {m.alibaba && (
                      <div>
                        {m.alibaba.image ? (
                          <img
                            src={m.alibaba.image}
                            alt={m.alibaba.product_name}
                            className="h-28 mx-auto mb-2"
                          />
                        ) : (
                          <div className="h-28 flex items-center justify-center text-gray-400 bg-gray-100">
                            No image
                          </div>
                        )}
                        <p>
                          💰 <strong>{m.alibaba.price}</strong>
                        </p>
                        <p>🚚 {m.alibaba.delivery_time}</p>
                        <p>🏪 {m.alibaba.seller}</p>
                        <a
                          href={m.alibaba.laptop}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-pink-500 underline"
                        >
                          View on Alibaba
                        </a>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ProductComparison;
