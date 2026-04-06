import axios from 'axios';

const API_BASE = 'http://localhost:5000/api/wishlist';

export type WishlistItem = {
  productId: string;
  productName: string;
  price: string;
  image: string;
  platform: 'daraz' | 'alibaba';
  addedAt: string;
}

export type Wishlist = {
  _id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  shareToken?: string;
  products: WishlistItem[];
  createdAt: string;
  user?: {
    firstName: string;
    lastName: string;
  };
}

export const wishlistService = {
  getUserWishlists: async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(API_BASE, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return res.data;
    } catch (error) {
      console.error('Error fetching wishlists:', error);
      return [];
    }
  },

  createWishlist: async (data: { name: string; description?: string; isPublic: boolean }) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(API_BASE, data, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return res.data;
    } catch (error) {
      console.error('Error creating wishlist:', error);
      throw error;
    }
  },

  deleteWishlist: async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE}/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (error) {
      console.error('Error deleting wishlist:', error);
      throw error;
    }
  },

  addProduct: async (wishlistId: string, product: Omit<WishlistItem, 'addedAt'>) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_BASE}/${wishlistId}/products`, product, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return res.data;
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      throw error;
    }
  },

  removeProduct: async (wishlistId: string, productId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.delete(`${API_BASE}/${wishlistId}/products/${productId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return res.data;
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      throw error;
    }
  },

  getSharedWishlist: async (token: string) => {
    try {
      const res = await axios.get(`${API_BASE}/shared/${token}`);
      return res.data;
    } catch (error) {
      console.error('Error fetching shared wishlist:', error);
      throw error;
    }
  }
};
