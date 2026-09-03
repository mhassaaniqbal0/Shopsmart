export interface DarazPhone {
  phone: string;
  product_name: string;
  price: string;
  discount: string;
  delivery_time: string;
  seller: string;
  image: string;
}

export interface AliExpressPhone {
  phone: string;
  product_name: string;
  price: string;
  discount: string;
  delivery_time: string;
  seller: string;
  image: string;
}

export type AlibabaPhone = AliExpressPhone;
export type TelemartPhone = AliExpressPhone;
