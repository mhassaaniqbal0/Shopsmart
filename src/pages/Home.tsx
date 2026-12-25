import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import ProductImage from "../components/ProductImage";
import ProductModal from "../components/ProductModal";
import SearchBar from "../components/SearchBar";
import { errorMessage } from "../lib/api";
import { searchService } from "../services/searchService";
import { formatPrice, type Deal, type Product, type SearchResult } from "../types/Product";

// These stores don't allow automated price checks, so we link to their own search.
const LINK_OUT = [
  { name: "Daraz", url: (q: string) => `https://www.daraz.pk/catalog/?q=${q}` },
  { name: "Telemart", url: (q: string) => `https://www.telemart.pk/search?q=${q}` },
  { name: "OLX", url: (q: string) => `https://www.olx.com.pk/items/q-${q}` },
];

type Sort = "best" | "low" | "high" | "saving";
type State = { status: "loading" } | { status: "error"; message: string } | { status: "done"; result: SearchResult };

const Skeletons = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" aria-hidden>
    {Array.from({ length: 8 }, (_, i) => (
      <div key={i} className="h-80 rounded-xl bg-slate-200/60 animate-pulse" />
    ))}
  </div>
);

function Deals() {
  const [deals, setDeals] = useState<Deal[] | null>(null);
  useEffect(() => {
    let active = true;
    searchService
      .deals()
      .then((d) => active && setDeals(d))
      .catch(() => active && setDeals([]));
    return () => {
      active = false;
    };
  }, []);

  if (deals?.length === 0) return null;
  return (
    <section>
      <h2 className="text-2xl font-bold">Marked down right now</h2>
      <p className="text-slate-600 mt-1 mb-6">Discounts as shown by the stores themselves.</p>
      {!deals ? (
        <Skeletons />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {deals.map((d) => (
            <a
              key={d.url}
              href={d.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-xl border border-slate-200 hover:border-primary-300 hover:shadow-md transition overflow-hidden"
            >
              <ProductImage src={d.image} className="h-44 p-4 border-b border-slate-100" />
              <div className="p-4">
                <h3 className="font-semibold line-clamp-2">{d.title}</h3>
                <p className="mt-2">
                  <span className="font-bold">{formatPrice(d.price)}</span>
                  <s className="ml-2 text-sm text-slate-400">{formatPrice(d.oldPrice!)}</s>
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {d.store}, <span className="font-semibold text-emerald-700">{d.discount}% off</span>
                </p>
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}

function Results({ result }: { result: SearchResult }) {
  const [selected, setSelected] = useState<Product | null>(null);
  const [sort, setSort] = useState<Sort>("best");
  const [store, setStore] = useState("");
  const [comparedOnly, setComparedOnly] = useState(false);

  const compared = result.products.filter((p) => p.offers.length > 1).length;
  const down = result.stores.filter((s) => !s.ok).map((s) => s.name);

  const products = useMemo(() => {
    const list = result.products.filter(
      (p) => (!store || p.offers.some((o) => o.storeId === store)) && (!comparedOnly || p.offers.length > 1)
    );
    if (sort === "low") list.sort((a, b) => a.lowestPrice - b.lowestPrice);
    if (sort === "high") list.sort((a, b) => b.lowestPrice - a.lowestPrice);
    if (sort === "saving") list.sort((a, b) => b.saving - a.saving);
    return list;
  }, [result, sort, store, comparedOnly]);

  const select = "border border-slate-300 rounded-lg bg-white px-3 py-2 text-sm";
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold break-words">Results for "{result.query}"</h2>
          <p className="text-slate-600 mt-1">
            {result.products.length} products, {compared} found in more than one store
          </p>
        </div>
        {result.products.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            {compared > 0 && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={comparedOnly} onChange={(e) => setComparedOnly(e.target.checked)} />
                In several stores only
              </label>
            )}
            <select aria-label="Store" className={select} value={store} onChange={(e) => setStore(e.target.value)}>
              <option value="">All stores</option>
              {result.stores.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.count})</option>
              ))}
            </select>
            <select aria-label="Sort by" className={select} value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="best">Best match</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="saving">Biggest saving</option>
            </select>
          </div>
        )}
      </div>

      {down.length > 0 && (
        <p className="mb-6 px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          {down.join(" and ")} didn't respond, so these results are incomplete.
        </p>
      )}

      {products.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onOpen={() => setSelected(p)} />
          ))}
        </div>
      ) : (
        <p className="py-12 text-center text-slate-600">Nothing matched. Try fewer words, or check the stores below.</p>
      )}
      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}

export default function Home() {
  const [params, setParams] = useSearchParams();
  const query = (params.get("q") || "").trim();
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    setState({ status: "loading" });
    searchService
      .search(query, controller.signal)
      .then((result) => setState({ status: "done", result }))
      .catch((e) => {
        if (!controller.signal.aborted) setState({ status: "error", message: errorMessage(e, "Search failed. Please try again.") });
      });
    return () => controller.abort();
  }, [query, attempt]);

  useEffect(() => {
    document.title = query ? `${query} prices | ShopSmart` : "ShopSmart | Compare prices in Pakistan";
  }, [query]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6">
        <div className={`max-w-3xl mx-auto text-center ${query ? "py-6" : "py-14 sm:py-20"}`}>
          {!query && (
            <>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Same product. Which store is cheaper?</h1>
              <p className="mt-4 mb-8 text-lg text-slate-600">Search once to compare live prices from Shophive and iShopping.</p>
            </>
          )}
          <SearchBar value={query} onSearch={(q) => setParams({ q })} />
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {!query ? (
          <Deals />
        ) : state.status === "loading" ? (
          <>
            <p role="status" className="mb-6 text-slate-600">Checking the stores for "{query}"...</p>
            <Skeletons />
          </>
        ) : state.status === "error" ? (
          <div role="alert" className="py-12 text-center">
            <p className="font-semibold">{state.message}</p>
            <button onClick={() => setAttempt((n) => n + 1)} className="mt-4 px-5 py-2.5 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">
              Try again
            </button>
          </div>
        ) : (
          <Results key={state.result.query} result={state.result} />
        )}

        {query && (
          <aside className="mt-12 pt-6 border-t border-slate-200">
            <h2 className="font-semibold">Check these stores yourself</h2>
            <p className="text-sm text-slate-600 mt-1">They don't allow automated price checks.</p>
            <div className="flex flex-wrap gap-3 mt-3">
              {LINK_OUT.map((s) => (
                <a
                  key={s.name}
                  href={s.url(encodeURIComponent(query))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold hover:bg-slate-50"
                >
                  {s.name} <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden />
                </a>
              ))}
            </div>
          </aside>
        )}
      </main>
      <Footer />
    </div>
  );
}
