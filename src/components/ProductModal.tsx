import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { searchService } from "../services/searchService";
import { formatPrice, type PricePoint, type Product } from "../types/Product";
import AddToWishlist from "./AddToWishlist";
import ProductImage from "./ProductImage";

const PriceChart = lazy(() => import("./PriceChart"));

export default function ProductModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [history, setHistory] = useState<PricePoint[]>([]);
  const best = product.offers[0];

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    let active = true;
    searchService
      .priceHistory(best.url)
      .then((h) => active && setHistory(h))
      .catch(() => {}); // history is a bonus; the offers still show without it
    return () => {
      active = false;
    };
  }, [best.url]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
      aria-label={product.title}
      className="w-full max-w-2xl max-h-[90vh] rounded-2xl p-0 backdrop:bg-slate-900/50"
    >
      <div className="p-5 sm:p-6">
        <div className="flex gap-4">
          {product.image && <ProductImage src={product.image} className="w-24 h-24 sm:w-32 sm:h-32 shrink-0" />}
          <h2 className="flex-1 min-w-0 text-lg sm:text-xl font-bold text-slate-900">{product.title}</h2>
          <button
            onClick={() => dialog.current?.close()}
            aria-label="Close"
            className="self-start p-2 -m-2 text-slate-500 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
          {product.offers.map((o, i) => (
            <li key={o.url} className="py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">
                  {o.store}
                  {i === 0 && product.offers.length > 1 && <span className="ml-2 text-sm text-emerald-700">Lowest price</span>}
                </p>
                <p className="text-sm text-slate-500 break-words">{o.title}</p>
                {!o.inStock && <p className="text-sm font-semibold text-red-700">Out of stock</p>}
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold whitespace-nowrap">{formatPrice(o.price)}</span>
                <a
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700"
                >
                  Visit <ExternalLink className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </li>
          ))}
        </ul>

        <section className="mt-6">
          <h3 className="font-semibold mb-2">Price history at {best.store}</h3>
          {history.length > 1 ? (
            <Suspense fallback={<div className="h-48" />}>
              <PriceChart data={history} />
            </Suspense>
          ) : (
            <p className="text-sm text-slate-500">
              Not enough data yet. ShopSmart records the price each day someone searches for this product.
            </p>
          )}
        </section>

        <div className="mt-6">
          <AddToWishlist offer={best} />
        </div>
      </div>
    </dialog>
  );
}
