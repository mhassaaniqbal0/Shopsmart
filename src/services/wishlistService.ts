import { api } from "../lib/api";

export type WishlistItem = {
  productId: string; // the listing URL
  productName: string;
  price: string;
  image: string;
  platform: string;
  addedAt: string;
};

export type Wishlist = {
  _id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  shareToken?: string;
  products: WishlistItem[];
  createdAt: string;
  user?: { name?: string; firstName?: string; lastName?: string };
};

export const wishlistService = {
  getUserWishlists: async () => (await api.get<Wishlist[]>("/wishlist")).data,
  createWishlist: async (data: { name: string; description?: string; isPublic: boolean }) =>
    (await api.post<Wishlist>("/wishlist", data)).data,
  deleteWishlist: async (id: string) => {
    await api.delete(`/wishlist/${id}`);
  },
  addProduct: async (wishlistId: string, product: Omit<WishlistItem, "addedAt">) =>
    (await api.post<Wishlist>(`/wishlist/${wishlistId}/products`, product)).data,
  removeProduct: async (wishlistId: string, productId: string) =>
    (await api.delete<Wishlist>(`/wishlist/${wishlistId}/products`, { params: { productId } })).data,
  getSharedWishlist: async (token: string) =>
    (await api.get<Wishlist>(`/wishlist/shared/${encodeURIComponent(token)}`)).data,
};
