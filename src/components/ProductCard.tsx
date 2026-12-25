import { formatPrice, type Product } from "../types/Product";
import ProductImage from "./ProductImage";

const CONDITION = { new: "", used: "Used", "non-pta": "Non-PTA" };

export default function ProductCard({ product, onOpen }: { product: Product; onOpen: () => void }) {
  const compared = product.offers.length > 1;
  return (
    <button
      onClick={onOpen}
      className="flex flex-col text-left bg-white rounded-xl border border-slate-200 hover:border-primary-300 hover:shadow-md transition overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary-500"
    >
      <ProductImage src={product.image} className="h-44 w-full p-4 border-b border-slate-100" />
      <div className="p-4 flex flex-col flex-1 w-full">
        <h3 className="font-semibold text-slate-900 line-clamp-2">{product.title}</h3>
        {CONDITION[product.condition] && (
          <p className="mt-1 text-xs font-semibold text-amber-800">{CONDITION[product.condition]}</p>
        )}
        <ul className="mt-3 space-y-1.5 flex-1">
          {product.offers.map((o, i) => (
            <li key={o.url} className="flex flex-wrap items-baseline justify-between gap-x-2">
              <span className="text-sm text-slate-600">{o.store}</span>
              <span className={`ml-auto text-right ${i === 0 ? "font-bold text-slate-900" : "text-slate-500"}`}>
                {o.oldPrice && <s className="mr-2 text-xs font-normal text-slate-500 whitespace-nowrap">{formatPrice(o.oldPrice)}</s>}
                <span className="whitespace-nowrap">{formatPrice(o.price)}</span>
              </span>
            </li>
          ))}
        </ul>
        {compared && product.saving > 0 && (
          <p className="mt-3 text-sm font-semibold text-emerald-700">
            {formatPrice(product.saving)} cheaper at {product.offers[0].store}
          </p>
        )}
      </div>
    </button>
  );
}
