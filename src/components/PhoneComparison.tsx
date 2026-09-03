import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import type { DarazPhone, TelemartPhone } from "../types/Phone";

interface MatchedPhone {
  name: string;
  daraz?: DarazPhone;
  telemart?: TelemartPhone;
}

const PhoneComparison: React.FC = () => {
  const [darazData, setDarazData] = useState<DarazPhone[]>([]);
  const [telemartData, setTelemartData] = useState<TelemartPhone[]>([]);
  const [matches, setMatches] = useState<MatchedPhone[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const [darazRes, telemartRes] = await Promise.all([
        fetch("/daraz_phone.csv").then((res) => res.text()),
        fetch("/telemart_phone.csv").then((res) => res.text()),
      ]);

      const darazParsed = Papa.parse<DarazPhone>(darazRes, {
        header: true,
        skipEmptyLines: true,
      }).data;

      const telemartParsed = Papa.parse<TelemartPhone>(telemartRes, {
        header: true,
        skipEmptyLines: true,
      }).data;

      setDarazData(darazParsed);
      setTelemartData(telemartParsed);

      const matched: MatchedPhone[] = [];

      darazParsed.forEach((d) => {
        const firstToken = (d.product_name || "").split(" ")[0]?.toLowerCase();
        if (!firstToken) return;
        const match = telemartParsed.find((a) => a.product_name?.toLowerCase().includes(firstToken));
        if (match) {
          matched.push({
            name: d.product_name,
            daraz: d,
            telemart: match,
          });
        }
      });

      setMatches(matched);
      setLoading(false);
    };

    loadData();
  }, []);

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
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-3 text-slate-900">Mobile Phone Price Comparison</h1>
          <p className="text-slate-600">Compare prices from Daraz vs Telemart</p>
        </div>

        {matches.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
            <p className="text-xl text-slate-800 mb-2 font-semibold">No matching products found</p>
            <p className="text-slate-600">Run the phone scraper to generate CSV data</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="px-6 py-4 text-left font-semibold rounded-tl-lg">Product</th>
                    <th className="px-6 py-4 text-center font-semibold">
                      <div className="flex items-center justify-center gap-2">
                        <span className="bg-white/10 text-white px-3 py-1 rounded-lg text-sm font-bold">D</span>
                        <span>Daraz</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-center font-semibold rounded-tr-lg">
                      <div className="flex items-center justify-center gap-2">
                        <span className="bg-white/10 text-white px-3 py-1 rounded-lg text-sm font-bold">T</span>
                        <span>Telemart</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {matches.map((m, idx) => {
                    const darazPrice = m.daraz?.price ? parseFloat(m.daraz.price.replace(/[^\d.]/g, "")) : Infinity;
                    const telemartPrice = m.telemart?.price ? parseFloat(m.telemart.price.replace(/[^\d.]/g, "")) : Infinity;
                    const bestDeal = darazPrice < telemartPrice ? "daraz" : "telemart";

                    return (
                      <tr key={idx} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-6 font-semibold text-gray-900 w-1/4">
                          <div className="max-w-xs">
                            {m.name.length > 80 ? `${m.name.slice(0, 80)}...` : m.name}
                          </div>
                        </td>
                        <td className="px-6 py-6 w-1/3">
                          {m.daraz && (
                            <div
                              className={`p-4 rounded-xl border-2 ${
                                bestDeal === "daraz" ? "bg-accent-50 border-accent-300" : "bg-gray-50 border-gray-200"
                              }`}
                            >
                              {bestDeal === "daraz" && (
                                <span className="inline-block mb-2 bg-primary-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
                                  Best Deal
                                </span>
                              )}
                              <div className="bg-white rounded-lg p-2 mb-3 flex items-center justify-center">
                                {m.daraz.image ? (
                                  <img
                                    src={m.daraz.image}
                                    alt={m.daraz.product_name}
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
                                  {m.daraz.price}
                                  {m.daraz.discount && (
                                    <span className="text-sm text-gray-500 ml-2">{m.daraz.discount}</span>
                                  )}
                                </p>
                                {m.daraz.delivery_time && (
                                  <p className="text-sm text-gray-600">Delivery: {m.daraz.delivery_time}</p>
                                )}
                                {m.daraz.seller && (
                                  <p className="text-sm text-gray-600">Seller: {m.daraz.seller}</p>
                                )}
                                <a
                                  href={m.daraz.phone}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-block mt-3 w-full text-center px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors shadow-sm text-sm"
                                >
                                  View on Daraz
                                </a>
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-6 w-1/3">
                          {m.telemart && (
                            <div
                              className={`p-4 rounded-xl border-2 ${
                                bestDeal === "telemart"
                                  ? "bg-accent-50 border-accent-300"
                                  : "bg-gray-50 border-gray-200"
                              }`}
                            >
                              {bestDeal === "telemart" && (
                                <span className="inline-block mb-2 bg-primary-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
                                  Best Deal
                                </span>
                              )}
                              <div className="bg-white rounded-lg p-2 mb-3 flex items-center justify-center">
                                {m.telemart.image ? (
                                  <img
                                    src={m.telemart.image}
                                    alt={m.telemart.product_name}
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
                                  {m.telemart.price}
                                  {m.telemart.discount && (
                                    <span className="text-sm text-gray-500 ml-2">{m.telemart.discount}</span>
                                  )}
                                </p>
                                {m.telemart.delivery_time && (
                                  <p className="text-sm text-gray-600">Delivery: {m.telemart.delivery_time}</p>
                                )}
                                {m.telemart.seller && (
                                  <p className="text-sm text-gray-600">Seller: {m.telemart.seller}</p>
                                )}
                                <a
                                  href={m.telemart.phone}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-block mt-3 w-full text-center px-4 py-2 bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800 transition-colors shadow-sm text-sm"
                                >
                                  View on Telemart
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
    </div>
  );
};

export default PhoneComparison;
