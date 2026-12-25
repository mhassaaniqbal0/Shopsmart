import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import HeroTags from "../components/HeroTags";
import ProductImage from "../components/ProductImage";
import ProductModal from "../components/ProductModal";
import ProductRow from "../components/ProductRow";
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

const PAGE = 24;

const Skeletons = () => (
  <div className="panel divide-y divide-line" aria-hidden>
    {Array.from({ length: 6 }, (_, i) => (
      <div key={i} className="flex items-center gap-4 p-4">
        <div className="h-16 w-16 rounded-lg bg-raised" />
        <div className="h-4 w-1/2 rounded bg-raised" />
        <div className="ml-auto h-4 w-24 rounded bg-raised" />
      </div>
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
      <h2 className="text-3xl font-medium">Marked down right now</h2>
      <p className="mt-2 mb-6 text-ink-2">Discounts as the stores list them, not checked against past prices</p>
      {!deals ? (
        <Skeletons />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {deals.map((d) => (
            <a
              key={d.url}
              href={d.url}
              target="_blank"
              rel="noopener noreferrer"
              className="panel flex gap-4 p-4 hover:border-ink-3 transition-colors duration-150"
            >
              <ProductImage src={d.image} className="h-24 w-24" />
              <div className="min-w-0 flex flex-col">
                <h3 className="text-sm font-medium leading-5 line-clamp-2">{d.title}</h3>
                <p className="mt-1 text-sm text-ink-3">{d.store}</p>
                <p className="mt-auto pt-2 tabular-nums">
                  <span className="font-semibold">{formatPrice(d.price)}</span>
                  <s className="ml-2 text-sm text-ink-3">{formatPrice(d.oldPrice!)}</s>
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
  const [limit, setLimit] = useState(PAGE);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");

  const compared = result.products.filter((p) => p.offers.length > 1).length;
  const down = result.stores.filter((s) => !s.ok).map((s) => s.name);

  const products = useMemo(() => {
    const list = result.products.filter(
      (p) => (!store || p.offers.some((o) => o.storeId === store)) && (!comparedOnly || p.offers.length > 1) &&
        (!min || p.lowestPrice >= Number(min)) &&
        (!max || p.lowestPrice <= Number(max))
    );
    if (sort === "low") list.sort((a, b) => a.lowestPrice - b.lowestPrice);
    if (sort === "high") list.sort((a, b) => b.lowestPrice - a.lowestPrice);
    if (sort === "saving") list.sort((a, b) => b.saving - a.saving);
    return list;
  }, [result, sort, store, comparedOnly, min, max]);

  const select = "h-10 px-3 border border-line rounded-lg bg-white text-sm";
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-medium break-words">{result.query}</h2>
          <p className="text-ink-2 mt-2">
            {result.products.length} {result.products.length === 1 ? "product" : "products"}, {compared} sold by both stores
          </p>
        </div>
        {result.products.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            {compared > 0 && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-bottle" checked={comparedOnly} onChange={(e) => setComparedOnly(e.target.checked)} />
                In both stores only
              </label>
            )}
            <input type="number" min="0" inputMode="numeric" aria-label="Lowest price in rupees" placeholder="Min Rs." value={min} onChange={(e) => setMin(e.target.value)} className={`${select} w-28`} />
            <input type="number" min="0" inputMode="numeric" aria-label="Highest price in rupees" placeholder="Max Rs." value={max} onChange={(e) => setMax(e.target.value)} className={`${select} w-28`} />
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
        <p className="mb-6 px-4 py-3 rounded-lg bg-raised text-sm">
          {down.join(" and ")} didn't respond, so these results are incomplete.
        </p>
      )}

      {products.length ? (
        <>
          <ul className="panel divide-y divide-line overflow-hidden">
            {products.slice(0, limit).map((p) => (
              <ProductRow key={p.id} product={p} onOpen={() => setSelected(p)} />
            ))}
          </ul>
          {products.length > limit && (
            <button onClick={() => setLimit((n) => n + PAGE)} className="btn-quiet mt-4 w-full">
              Show more ({products.length - limit} left)
            </button>
          )}
        </>
      ) : (
        <p className="py-12 text-center text-ink-2">{result.products.length ? "No products fit these filters." : "Nothing matched. Try fewer words, or check the stores below."}</p>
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
      <header className="on-green bg-bottle text-white">
        {query ? (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
            <SearchBar value={query} onSearch={(q) => setParams({ q })} />
          </div>
        ) : (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-x-12">
            <div className="self-center pt-12 pb-10 lg:py-24">
              <h1 className="text-[40px] leading-[1.05] sm:text-6xl sm:leading-[1.04] font-medium tracking-[-0.02em]">
                Same product, two shops, two prices
              </h1>
              <p className="mt-6 mb-8 max-w-[36rem] text-lg leading-7 text-bottle-pale">
                Search once to see what Shophive and iShopping are charging for it today
              </p>
              <SearchBar value={query} onSearch={(q) => setParams({ q })} />
            </div>
            <div className="border-t-2 border-bottle-pale/30 lg:border-0 pb-12">
              <HeroTags />
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {!query ? (
          <Deals />
        ) : state.status === "loading" ? (
          <>
            <p role="status" className="mb-6 text-ink-2">Checking both stores for "{query}"</p>
            <Skeletons />
          </>
        ) : state.status === "error" ? (
          <div role="alert" className="py-12 text-center">
            <p className="font-medium">{state.message}</p>
            <button onClick={() => setAttempt((n) => n + 1)} className="btn-primary mt-4">
              Try again
            </button>
          </div>
        ) : (
          <Results key={state.result.query} result={state.result} />
        )}

        {query && (
          <aside className="mt-12">
            <h2 className="text-xl font-medium">Also worth checking</h2>
            <p className="text-sm text-ink-2 mt-1">These stores don't allow automated price checks, so search them directly</p>
            <div className="flex flex-wrap gap-3 mt-3">
              {LINK_OUT.map((s) => (
                <a
                  key={s.name}
                  href={s.url(encodeURIComponent(query))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-quiet"
                >
                  {s.name} <ExternalLink className="h-4 w-4 text-ink-3" strokeWidth={1.5} aria-hidden />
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
