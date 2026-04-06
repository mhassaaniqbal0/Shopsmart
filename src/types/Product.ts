export interface PlatformPrice {
  platform: string;
  price: string;
  link: string;
  rating: number;
  deliveryTime: string;
  stockAvailable: boolean;
  sellerName?: string;
}

export interface Product {
  id: string;
  name: string;
  image: string;
  description: string;
  summary: string;
  platformPrices: PlatformPrice[];
  badge?: "FLASH_DEAL" | "BEST_VALUE" | "LIMITED_TIME" | "PERSONALIZED";
  dealType?: string;
  discountPercentage?: number;
  remainingTime?: number;
  expiryTime?: string;
  isBestValue?: boolean;
}
