export interface ProductVariant {
  name: string;
  hex: string;
  filter: string;
  stock: number;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  name: string;
  category:
    | 'Tees'
    | 'Overshirts'
    | 'Hoodies'
    | 'Cargos'
    | 'Denim'
    | 'Shirts & Knits';
  audience: 'Teens' | 'Men' | 'Teens & Men';
  priceInr: number;
  compareAtInr: number | null;
  gsm: string;
  fit: string;
  fabric: string;
  description: string;
  imageUrl: string;
  baseFilter: string;
  variants: ProductVariant[];
  sizes: string[];
  stockCount: number;
  featured: boolean;
  active: boolean;
}

export interface CartItem {
  key: string;
  productId: number;
  slug: string;
  name: string;
  category: string;
  priceInr: number;
  imageUrl: string;
  variantName: string;
  variantHex: string;
  variantFilter: string;
  size: string;
  quantity: number;
}

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  name: string;
  phone: string;
  defaultAddress: string;
  defaultCity: string;
  defaultPincode: string;
  preferredStore: string;
  role: 'customer' | 'admin' | string;
  createdAt?: string;
}

export interface OrderItemRecord {
  id: number;
  orderId: number;
  productId: number | null;
  productSlug: string;
  productName: string;
  variantName: string;
  variantHex: string;
  size: string;
  unitPriceInr: number;
  quantity: number;
  imageUrl: string;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  userId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fulfillmentType: 'delivery' | 'pickup' | string;
  pickupStore: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  shippingMethod: string;
  packagingOption: string;
  giftNote: string;
  paymentMethod: 'upi' | 'card' | 'cod' | string;
  paymentRef: string;
  subtotalInr: number;
  shippingInr: number;
  packagingInr: number;
  totalInr: number;
  status: string;
  createdAt: string;
  items: OrderItemRecord[];
}

export interface AdminOverview {
  totalRevenueInr: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  pendingOrders: number;
  categoryCounts: Record<string, number>;
}
