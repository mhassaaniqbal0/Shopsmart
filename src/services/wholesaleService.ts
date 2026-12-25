import { api } from "../lib/api";

export interface WholesaleListing {
  id: string;
  platform: "MadeInChina" | "Alibaba" | "Daraz" | "Telemart";
  title: string;
  url: string;
  image: string;
  priceText: string;
  price: number | null;
  moq: number | null;
  moqUnit: string;
  supplier: string;
  delivery: string;
  savedAt: string;
}

export const wholesaleService = {
  list: async (params: { q: string; platform: string; sort: string }, signal?: AbortSignal) =>
    (await api.get<{ items: WholesaleListing[] }>("/wholesale", { params, signal })).data.items,
};
