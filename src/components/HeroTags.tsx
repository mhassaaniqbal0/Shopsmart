import { useEffect, useState } from "react";
import { searchService } from "../services/searchService";
import { formatPrice, type Offer } from "../types/Product";
import HangingTag from "./HangingTag";

const EXAMPLE = "AirPods Pro 3";
const STORES = ["Shophive", "iShopping"];

// A real comparison, fetched live. If it can't load, the tags stay unpriced rather than showing a made-up number.
export default function HeroTags() {
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    searchService
      .search(EXAMPLE, controller.signal)
      .then((r) => setOffers(r.products.find((p) => p.offers.length > 1 && !p.accessory)?.offers.slice(0, 2) ?? []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const [low, high] = offers;
  const priced = low && high && low.price < high.price;
  const tags = priced ? [high, low] : STORES.map((store) => ({ store, url: "", price: 0 }));

  return (
    <div className="flex justify-center gap-4 sm:gap-8">
      {tags.map((t, i) => {
        const lowest = !!priced && i === 1;
        return (
          <HangingTag key={i} string={i ? "h-24 lg:h-52" : "h-12 lg:h-28"} tilt={i ? "rotate-1" : "-rotate-2"} lowest={lowest}>
            <p className="text-sm font-medium">{t.store}</p>
            <p className="text-sm text-ink-2">{EXAMPLE}</p>
            {priced ? (
              <p className="mt-6 font-display text-2xl sm:text-[32px] leading-none font-semibold tabular-nums whitespace-nowrap">
                {formatPrice(t.price)}
              </p>
            ) : (
              <div className="mt-6 h-6 sm:h-8 border-b-2 border-dotted border-ink/30" aria-hidden />
            )}
            <p className="mt-3 pt-3 border-t border-ink/15 text-sm">
              {lowest ? (
                <a href={t.url} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">
                  {formatPrice(high.price - low.price)} less
                </a>
              ) : (
                <span className="text-ink-2">{priced ? "Same product" : "Live price"}</span>
              )}
            </p>
          </HangingTag>
        );
      })}
    </div>
  );
}
