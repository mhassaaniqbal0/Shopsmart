import axios from "axios";

const API_BASE = "http://localhost:5000/api";

export interface SearchSuggestion {
  text: string;
  type: "product" | "category" | "trending";
}

export interface ImageSearchResult {
  query: string;
  products: unknown[];
  confidence: number;
}

export const searchService = {
  // Get autocomplete suggestions
  getSuggestions: async (query: string): Promise<SearchSuggestion[]> => {
    try {
      const res = await axios.get(`${API_BASE}/search/suggestions`, {
        params: { q: query },
      });
      return res.data;
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      return [];
    }
  },

  // Search products by text
  searchProducts: async (query: string) => {
    try {
      const res = await axios.get(`${API_BASE}/products/search`, {
        params: { q: query },
      });
      return res.data;
    } catch (error) {
      console.error("Error searching products:", error);
      throw error;
    }
  },

  // Search products by image
  searchByImage: async (imageFile: File): Promise<ImageSearchResult> => {
    try {
      const formData = new FormData();
      formData.append("image", imageFile);

      const res = await axios.post(`${API_BASE}/search/image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    } catch (error) {
      console.error("Error searching by image:", error);
      throw error;
    }
  },

  // Get trending products
  getTrendingProducts: async (): Promise<string[]> => {
    try {
      const res = await axios.get(`${API_BASE}/products/trending`);
      return res.data;
    } catch (error) {
      console.error("Error fetching trending products:", error);
      // Return mock data as fallback
      return [
        "iPhone 15 Pro",
        "Samsung Galaxy S24",
        "MacBook Pro M3",
        "AirPods Pro",
        "PlayStation 5",
      ];
    }
  },

  getFlashDeals: async (userId?: string): Promise<{
      flashDeals: any[];
      bestValueDeals: any[];
      limitedTimeDeals: any[];
      personalizedDeals: any[];
  }> => {
    try {
      const res = await axios.get(`${API_BASE}/flash-deals`, {
        params: userId ? { userId } : undefined,
      });
      return res.data;
    } catch (error) {
      console.error("Error fetching flash deals:", error);
      throw error;
    }
  },
};







