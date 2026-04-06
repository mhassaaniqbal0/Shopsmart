export interface SellerReview {
  _id: string;
  user: {
    _id: string;
    name: string;
    username: string;
  };
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface Seller {
  _id: string;
  name: string;
  platform: "Daraz" | "Telemart" | "Other";
  description?: string;
  logo?: string;
  internalRating: number;
  reviewCount: number;
  externalRating: {
    source: string;
    rating: number;
    url: string;
    lastUpdated: string;
  };
  trustScore: number;
  badges: string[];
}
