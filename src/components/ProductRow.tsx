import { formatPrice, type Product } from "../types/Product";
import ProductImage from "./ProductImage";

const CONDITION = { new: "", used: "Used", "non-pta": "Non-PTA" };

export default function ProductRow({ product, onOpen }: { product: Product; onOpen: () => void }) {
  const [best, next] = product.offers;
  const wins = !!next && product.saving > 0;
  return (
    <li>
      <button
        onClick={onOpen}
        className="w-full grid grid-cols-[64px_1fr] md:grid-cols-[80px_1fr_320px] items-center gap-x-4 md:gap-x-6 gap-y-3 p-4 text-left hover:bg-page transition-colors duration-150 focus-visible:-outline-offset-2"
      >
        <ProductImage src={product.image} className="h-16 w-16 md:h-20 md:w-20" />
        <div className="min-w-0">
          <h3 className="font-medium leading-6 line-clamp-2">{product.title}</h3>
          {CONDITION[product.condition] && <p className="mt-1 text-sm text-ink-3">{CONDITION[product.condition]}</p>}
          {wins && (
            <p className="mt-1 text-sm font-medium text-good">
              {formatPrice(product.saving)} less at {best.store}
            </p>
          )}
        </div>
        <ul className="col-span-2 md:col-span-1 space-y-2 tabular-nums">
          {product.offers.map((o, i) => (
            <li key={o.url} className="flex items-center justify-between gap-3">
              <span className="text-sm text-ink-2">{o.store}</span>
              <span className="flex items-center gap-3">
                {o.oldPrice && <s className="text-sm text-ink-3 whitespace-nowrap">{formatPrice(o.oldPrice)}</s>}
                <span className={wins && i === 0 ? "price-tag" : `pr-3 whitespace-nowrap ${wins ? "text-ink-2" : "font-medium"}`}>
                  {formatPrice(o.price)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </button>
    </li>
  );
}
