export interface Offer {
  storeId: string;
  store: string;
  title: string;
  url: string;
  image: string;
  price: number;
  oldPrice: number | null;
  rating: number | null;
  inStock: boolean;
}

export interface Deal extends Offer {
  discount: number;
}

export interface Product {
  id: string;
  title: string;
  image: string;
  condition: "new" | "used" | "non-pta";
  accessory: boolean;
  lowestPrice: number;
  saving: number;
  offers: Offer[]; // cheapest first
}

export interface SearchResult {
  query: string;
  products: Product[];
  stores: { id: string; name: string; ok: boolean; count: number }[];
  fetchedAt: string;
}

export interface PricePoint {
  day: string;
  price: number;
}

export const formatPrice = (n: number) => `Rs. ${Math.round(n).toLocaleString("en-PK")}`;
