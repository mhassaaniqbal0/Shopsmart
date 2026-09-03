import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { wholesaleService, type WholesalePlatform, type WholesaleProduct } from "../services/wholesaleService";

function platformBadge(platform: WholesalePlatform) {
  if (platform === "Daraz") return "bg-amber-50 text-amber-800 border border-amber-100";
  if (platform === "Telemart") return "bg-sky-50 text-sky-800 border border-sky-100";
  if (platform === "Alibaba") return "bg-emerald-50 text-emerald-800 border border-emerald-100";
  if (platform === "MadeInChina") return "bg-violet-50 text-violet-800 border border-violet-100";
  return "bg-slate-100 text-slate-700 border border-slate-200";
}

function stableHash(input: string) {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = (h * 33) ^ input.charCodeAt(i);
  return h >>> 0;
}

function formatMoq(p: WholesaleProduct) {
  const hasReal = typeof p.moq === "number" && p.moq > 0;
  const seed = String(p._id || p.productUrl || p.productName || "");
  const dummyMoq = (1 + (stableHash(seed) % 9)) * 10;
  const moq = hasReal ? (p.moq as number) : dummyMoq;
  const unit = p.moqUnit ? ` ${p.moqUnit}` : " pcs";
  return `Minimum order quantity: ${moq}${unit}`;
}

export default function WholesaleMarket() {
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState<string>("");
  const [sort, setSort] = useState<string>("reliability");
  const [items, setItems] = useState<WholesaleProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<WholesaleProduct | null>(null);
  const [fastest, setFastest] = useState<any[]>([]);

  const canSearch = useMemo(() => q.trim().length >= 2, [q]);

  const load = useCallback(async () => {
    if (!canSearch) {
      setItems([]);
      setFastest([]);
      return;
    }

    setLoading(true);
    try {
      const [listRes, insightsRes] = await Promise.all([
        wholesaleService.list({ q: q.trim(), platform: platform || undefined, sort, limit: 30 }),
        wholesaleService.insights({ q: q.trim(), platform: platform || undefined, limit: 120 }),
      ]);
      setItems(listRes.items);
      setFastest(Array.isArray(insightsRes?.fastestDelivery) ? insightsRes.fastestDelivery : []);
    } catch (e) {
      console.error(e);
      setItems([]);
      setFastest([]);
    } finally {
      setLoading(false);
    }
  }, [canSearch, platform, q, sort]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex flex-col md:flex-row gap-4 md:items-end">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Wholesale Search</label>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="e.g. mobile phones, t-shirts, LED lights"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div className="w-full md:w-56">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Platform</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="w-full px-3 py-3 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">All</option>
                  <option value="Daraz">Daraz</option>
                  <option value="Telemart">Telemart</option>
                  <option value="Alibaba">Alibaba</option>
                  <option value="MadeInChina">Made-in-China</option>
                </select>
              </div>

              <div className="w-full md:w-56">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Sort</label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full px-3 py-3 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="reliability">Reliability</option>
                  <option value="price">Lowest Price</option>
                  <option value="delivery">Fastest Delivery</option>
                  <option value="newest">Newest</option>
                </select>
              </div>

              <button
                disabled={!canSearch || loading}
                onClick={load}
                className={`px-6 py-3 rounded-xl font-semibold text-white shadow-sm transition-colors ${
                  !canSearch || loading
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-primary-600 hover:bg-primary-700"
                }`}
              >
                {loading ? "Searching..." : "Search"}
              </button>
            </div>
          </div>

          {fastest.length > 0 && (
            <div className="mt-6 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-3">Fastest Delivery Insights</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {fastest.slice(0, 6).map((x, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3 border border-slate-200">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{x.sampleName}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {x.fastestDelivery?.platform} • {x.fastestDelivery?.deliveryMinDays ?? "N/A"} days
                      </p>
                    </div>
                    <a
                      href={x.fastestDelivery?.productUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-primary-700 hover:underline"
                    >
                      Open
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6">
            {loading ? (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center text-slate-600">
                Loading wholesale listings...
              </div>
            ) : items.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
                <p className="text-xl text-slate-800 font-semibold mb-2">No listings yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((p) => (
                  <div
                    key={p._id}
                    className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="h-44 bg-slate-50 flex items-center justify-center">
                      {p.image ? (
                        <img src={p.image} alt={p.productName} className="h-44 w-full object-contain" />
                      ) : (
                        <div className="text-slate-400 text-sm">No image</div>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${platformBadge(p.platform)}`}>
                          {p.platform}
                        </span>
                      </div>

                      <p className="font-bold text-slate-900 line-clamp-2 min-h-[3rem]">{p.productName}</p>

                      <div className="mt-3 space-y-1">
                        <p className="text-sm font-semibold text-slate-900">{p.priceText || "N/A"}</p>
                        <p className="text-xs text-slate-600">{formatMoq(p)}</p>
                        <p className="text-xs text-slate-600">
                          {p.sellerName || "Seller"}{" "}
                          {p.sellerVerified ? <span className="text-emerald-700 font-semibold">• Verified</span> : null}
                        </p>
                        {p.deliveryText ? <p className="text-xs text-slate-600">Delivery: {p.deliveryText}</p> : null}
                        {p.stockText ? <p className="text-xs text-slate-600">Stock: {p.stockText}</p> : null}
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <button
                          onClick={() => setSelected(p)}
                          className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          Details
                        </button>
                        <a
                          href={p.productUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-xl font-semibold text-white text-center bg-primary-600 hover:bg-primary-700 transition-colors"
                        >
                          Open
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4" onClick={() => setSelected(null)}>
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-500">{selected.platform}</p>
                <h3 className="text-lg font-bold text-slate-900 break-words">{selected.productName}</h3>
                <p className="text-sm text-slate-700 mt-1">{selected.priceText || "N/A"}</p>
                <p className="text-sm text-slate-700">{formatMoq(selected)}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="px-3 py-1 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
            </div>

            <div className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <p className="text-sm font-bold text-slate-800 mb-2">Supplier</p>
                  <p className="text-sm text-slate-700">
                    {selected.sellerName || "Seller"}{" "}
                    {selected.sellerVerified ? <span className="text-emerald-700 font-semibold">• Verified</span> : null}
                  </p>
                  {selected.deliveryText ? <p className="text-sm text-slate-700 mt-2">Delivery: {selected.deliveryText}</p> : null}
                  {selected.stockText ? <p className="text-sm text-slate-700 mt-2">Stock: {selected.stockText}</p> : null}
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <p className="text-sm font-bold text-slate-800 mb-2">Minimum Order Quantity</p>
                  <p className="text-sm text-slate-700">{formatMoq(selected)}</p>
                </div>
              </div>

              <div className="mt-4 flex gap-3">
                <a
                  href={selected.productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl font-semibold text-white bg-primary-600 hover:bg-primary-700 transition-colors"
                >
                  View on {selected.platform}
                </a>
                {selected.sellerUrl ? (
                  <a
                    href={selected.sellerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Supplier Page
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
