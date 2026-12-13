export type CategoryId =
  | 'all'
  | 'oil-packs'
  | 'toner-shampoo'
  | 'rosemary'
  | 'skincare'
  | 'tools'
  | 'combos'
  | 'hair'
  | 'skin'
  | 'raw-herbs';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: "hair" | "skin" | "tools" | "raw-herbs";
  image: string;
  description?: string;
  inStock?: boolean;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  description: string;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  priceBdt: number;
  compareAtBdt?: number;
  volumeOrWeight: string;
  benefitNote: string;
  keyIngredients: string;
  imageUrl: string;
  imageAlt: string;
  imageFocalPosition?: string;
  isCombo?: boolean;
  comboContents?: string[];
  inStock: boolean;
  featured?: boolean;
}

export interface BagItem {
  product: ProductItem;
  qty: number;
}

export type DeliveryZone = 'inside_dhaka' | 'outside_dhaka';

export type OrderStatus = 'pending' | 'confirmed' | 'delivered' | 'cancelled';

export interface OrderDraft {
  customerName: string;
  phone: string;
  address: string;
  deliveryZone: DeliveryZone;
  notes?: string;
}

export interface OrderSubmission {
  orderNumber: string;
  items: {
    productId: string;
    sku: string;
    name: string;
    unitPriceBdt: number;
    qty: number;
  }[];
  subtotalBdt: number;
  deliveryFeeBdt: number;
  totalBdt: number;
  customer: OrderDraft;
  paymentMethod: 'COD' | 'WhatsApp';
  status?: OrderStatus;
  createdAt: string;
}

export interface StoreConfig {
  brandName: string;
  brandShort: string;
  tagline: string;
  currencySymbol: string;
  whatsappPhone: string;
  deliveryFees: {
    inside_dhaka: number;
    outside_dhaka: number;
  };
  freeDeliveryThresholdBdt: number;
}

/**
 * অ্যাডমিন সিস্টেম ও ব্যাকএন্ড ইন্টিগ্রেশনের জন্য রিপোজিটরি কনট্র্যাক্ট।
 */
export interface StoreRepository {
  getProducts: () => Promise<ProductItem[]>;
  saveProducts: (products: ProductItem[]) => Promise<void>;
  resetProducts: () => Promise<ProductItem[]>;
  getBrandName: () => Promise<string>;
  saveBrandName: (name: string) => Promise<void>;
  getOrders: () => Promise<OrderSubmission[]>;
  submitOrder: (
    order: OrderSubmission
  ) => Promise<{ ok: boolean; orderNumber: string }>;
  updateOrderStatus: (orderNumber: string, status: OrderStatus) => Promise<void>;
}
