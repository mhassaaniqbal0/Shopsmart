import { api } from "../lib/api";
import type { Deal, PricePoint, SearchResult } from "../types/Product";

export const searchService = {
  search: async (q: string, signal?: AbortSignal) =>
    (await api.get<SearchResult>("/search", { params: { q }, signal })).data,
  deals: async () => (await api.get<{ items: Deal[] }>("/deals")).data.items,
  priceHistory: async (url: string) =>
    (await api.get<PricePoint[]>("/price-history", { params: { url } })).data,
};
