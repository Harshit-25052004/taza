// Local type definitions — mirrors the shape of the original generated API
// schemas, so every page component keeps working unchanged.

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number | null;
  category: string;
  imageUrl: string;
  badge?: string | null;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  featured?: boolean;
  ingredients?: string | null;
  createdAt?: string;
}

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  originalPrice?: number | null;
  category: string;
  imageUrl: string;
  badge?: string | null;
  inStock?: boolean;
  featured?: boolean;
  ingredients?: string | null;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  productCount: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  discount?: number;
  total: number;
  itemCount: number;
}

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Address {
  fullName: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string | null;
}

export interface Order {
  id: number;
  userId: number;
  items: OrderItem[];
  subtotal: number;
  discount?: number;
  total: number;
  status: string;
  paymentMethod?: string;
  paymentId?: string | null;
  shippingAddress: Address;
  createdAt: string;
}

export interface OrderInput {
  shippingAddress: Address;
  paymentMethod: string;
  couponCode?: string | null;
}

export interface DummyCard {
  number: string;
  expiry: string;
  cvc: string;
  name: string;
}

export interface CheckoutInput {
  shippingAddress: Address;
  card: DummyCard;
  couponCode?: string | null;
}

export interface CheckoutResult {
  success: boolean;
  orderId: number;
  paymentId: string;
  message: string;
}

export interface Review {
  id: number;
  productId: number | null;
  authorName: string;
  authorAvatar?: string | null;
  rating: number;
  comment: string;
  featured: boolean;
  createdAt: string;
}

export interface ReviewInput {
  productId: number;
  rating: number;
  comment: string;
  authorName: string;
}

export interface StoreSummary {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  totalUsers: number;
  recentOrders: Order[];
  topProducts: Product[];
}

export interface HealthStatus {
  status: string;
}

export type ListProductsParams = {
  category?: string;
  search?: string;
  featured?: boolean;
};

export type ListReviewsParams = {
  productId?: number;
  featured?: boolean;
};

/** Mirrors the shape of the old ApiError, so existing `err?.data?.error` checks keep working. */
export class MockApiError extends Error {
  readonly data: { error: string };
  constructor(message: string) {
    super(message);
    this.name = "MockApiError";
    this.data = { error: message };
  }
}
