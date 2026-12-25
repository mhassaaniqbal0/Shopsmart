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
      className="w-full max-w-2xl max-h-[90vh] rounded-xl p-0 text-ink backdrop:bg-bottle-dark/60"
    >
      <div className="p-5 sm:p-6">
        <div className="flex gap-4">
          {product.image && <ProductImage src={product.image} className="w-20 h-20 sm:w-28 sm:h-28" />}
          <h2 className="flex-1 min-w-0 text-xl sm:text-2xl font-medium">{product.title}</h2>
          <button
            onClick={() => dialog.current?.close()}
            aria-label="Close"
            className="icon-btn -mt-2 -mr-2"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </button>
        </div>

        <ul className="mt-6 divide-y divide-line border-y border-line tabular-nums">
          {product.offers.map((o, i) => (
            <li key={o.url} className="py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium">{o.store}</p>
                <p className="text-sm text-ink-2 break-words">{o.title}</p>
                {!o.inStock && <p className="text-sm font-medium text-bad">Out of stock</p>}
              </div>
              <div className="flex items-center gap-4">
                <span className={i === 0 && product.saving > 0 ? "price-tag" : "pr-3 font-medium whitespace-nowrap"}>
                  {i === 0 && product.saving > 0 && <span className="sr-only">Lowest price </span>}
                  {formatPrice(o.price)}
                </span>
                <a
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  Visit <ExternalLink className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                </a>
              </div>
            </li>
          ))}
        </ul>

        <section className="mt-6">
          <h3 className="font-medium mb-2">Price history at {best.store}</h3>
          {history.length > 1 ? (
            <Suspense fallback={<div className="h-48" />}>
              <PriceChart data={history} />
            </Suspense>
          ) : (
            <p className="text-sm text-ink-2">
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
