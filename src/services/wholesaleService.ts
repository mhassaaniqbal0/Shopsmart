import axios from "axios";

const API_BASE = "http://localhost:5000/api";

export type WholesalePlatform = "Alibaba" | "Daraz" | "Telemart" | "MadeInChina";

export interface TierPrice {
  minQty: number;
  maxQty?: number | null;
  priceMin?: number | null;
  priceMax?: number | null;
  priceText: string;
}

export interface WholesaleProduct {
  _id: string;
  platform: WholesalePlatform;
  sourceQuery: string;
  productName: string;
  normalizedName: string;
  productUrl: string;
  image: string;
  currency: string;
  priceMin: number | null;
  priceMax: number | null;
  priceText: string;
  moq: number | null;
  moqUnit: string;
  tierPrices: TierPrice[];
  sellerName: string;
  sellerUrl: string;
  sellerVerified: boolean;
  rating: number | null;
  reviewsCount: number | null;
  deliveryText: string;
  deliveryMinDays: number | null;
  deliveryMaxDays: number | null;
  inStock: boolean | null;
  stockText: string;
  reliabilityScore: number;
  updatedAt: string;
}

export interface WholesaleListResponse {
  items: WholesaleProduct[];
  total: number;
  page: number;
  limit: number;
}

export const wholesaleService = {
  list: async (params: { q?: string; platform?: string; sort?: string; page?: number; limit?: number }) => {
    const res = await axios.get<WholesaleListResponse>(`${API_BASE}/wholesale/products`, { params });
    return res.data;
  },

  insights: async (params: { q?: string; platform?: string; limit?: number }) => {
    const res = await axios.get(`${API_BASE}/wholesale/insights`, { params });
    return res.data;
  },
};
