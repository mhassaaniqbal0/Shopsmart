import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import ProductImage from "../components/ProductImage";
import { errorMessage } from "../lib/api";
import { wholesaleService, type WholesaleListing } from "../services/wholesaleService";

const PLATFORM = { MadeInChina: "Made-in-China", Alibaba: "Alibaba", Daraz: "Daraz", Telemart: "Telemart" };

const LIVE = [
  { name: "Made-in-China", url: (q: string) => `https://www.made-in-china.com/products-search/hot-china-products/${encodeURIComponent(q.replace(/\s+/g, "_"))}.html` },
  { name: "Alibaba", url: (q: string) => `https://www.alibaba.com/trade/search?SearchText=${encodeURIComponent(q)}` },
  { name: "Daraz", url: (q: string) => `https://www.daraz.pk/catalog/?q=${encodeURIComponent(`${q} wholesale`)}` },
];

const savedOn = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

export default function Wholesale() {
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") || "").trim();
  const [text, setText] = useState(q);
  const [platform, setPlatform] = useState("");
  const [sort, setSort] = useState("");
  const [items, setItems] = useState<WholesaleListing[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => setText(q), [q]);

  useEffect(() => {
    const controller = new AbortController();
    setItems(null);
    setError("");
    wholesaleService
      .list({ q, platform, sort }, controller.signal)
      .then(setItems)
      .catch((e) => {
        if (!controller.signal.aborted) setError(errorMessage(e, "Couldn't load the wholesale listings."));
      });
    return () => controller.abort();
  }, [q, platform, sort]);

  const select = "h-10 px-3 border border-line rounded-lg bg-white text-sm";
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <header className="on-green bg-bottle text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <h1 className="text-4xl sm:text-5xl font-medium tracking-[-0.02em]">Buying in bulk</h1>
          <p className="mt-4 mb-8 max-w-xl text-lg leading-7 text-bottle-pale">
            Start with suppliers we've saved, then run the same search live on the big wholesale sites
          </p>
          <form
            role="search"
            className="flex gap-2 max-w-3xl text-ink"
            onSubmit={(e) => {
              e.preventDefault();
              setParams(text.trim() ? { q: text.trim() } : {});
            }}
          >
            <input
              type="search"
              aria-label="Search wholesale products"
              placeholder="Rugged phone, LED light"
              maxLength={80}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="flex-1 min-w-0 h-12 px-4 rounded-lg bg-white placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-marigold"
            />
            <button className="btn h-12 px-5 text-base bg-marigold text-ink hover:bg-marigold-dark">Search</button>
          </form>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {q && (
          <section className="mb-12">
            <h2 className="text-xl font-medium">Search "{q}" live</h2>
            <p className="mt-1 text-sm text-ink-2">Current bulk prices and minimum orders, on the site itself</p>
            <div className="flex flex-wrap gap-3 mt-3">
              {LIVE.map((s) => (
                <a key={s.name} href={s.url(q)} target="_blank" rel="noopener noreferrer" className="btn-quiet">
                  {s.name} <ExternalLink className="h-4 w-4 text-ink-3" strokeWidth={1.5} aria-hidden />
                </a>
              ))}
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-medium">Saved listings</h2>
            <p className="mt-2 text-ink-2">
              {items ? `${items.length} ${items.length === 1 ? "listing" : "listings"}, prices as they were when saved` : "Prices as they were when saved"}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <select aria-label="Platform" className={select} value={platform} onChange={(e) => setPlatform(e.target.value)}>
              <option value="">Wholesale suppliers</option>
              <option value="Daraz">Daraz, single items</option>
              <option value="Telemart">Telemart, single items</option>
            </select>
            <select aria-label="Sort by" className={select} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="">Newest first</option>
              <option value="price">Lowest price</option>
            </select>
          </div>
        </div>

        {error ? (
          <p role="alert" className="py-12 text-center font-medium">{error}</p>
        ) : !items ? (
          <p role="status" className="py-12 text-ink-2">Loading listings</p>
        ) : items.length === 0 ? (
          <p className="py-12 text-ink-2">
            {q ? `No saved listings for "${q}". Try the live searches above.` : "No saved listings yet"}
          </p>
        ) : (
          <ul className="panel divide-y divide-line overflow-hidden">
            {items.map((p) => (
              <li key={p.id}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid grid-cols-[64px_1fr] md:grid-cols-[80px_1fr_200px] items-center gap-x-4 md:gap-x-6 gap-y-3 p-4 hover:bg-page transition-colors duration-150 focus-visible:-outline-offset-2"
                >
                  <ProductImage src={p.image} className="h-16 w-16 md:h-20 md:w-20" />
                  <div className="min-w-0">
                    <h3 className="font-medium leading-6 line-clamp-2">{p.title}</h3>
                    <p className="mt-1 text-sm text-ink-3">
                      {[PLATFORM[p.platform], p.supplier !== p.platform && p.supplier, p.delivery && `delivery ${p.delivery.toLowerCase()}`, `saved ${savedOn(p.savedAt)}`]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                  <div className="col-start-2 md:col-start-3 md:text-right tabular-nums">
                    <p className={p.priceText ? "font-semibold" : "text-sm text-ink-2"}>{p.priceText || "Price on site"}</p>
                    {p.moq && <p className="mt-1 text-sm text-ink-2">Minimum {p.moq.toLocaleString("en-PK")} {p.moqUnit}</p>}
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Footer />
    </div>
  );
}
