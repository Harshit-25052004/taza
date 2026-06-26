import { seedProducts, seedReviews } from "./seed";
import { MockApiError } from "./types";
import type {
  Product,
  ProductInput,
  Category,
  Review,
  Order,
  OrderItem,
  CartItem,
  Cart,
  Address,
  DummyCard,
  CheckoutResult,
  AuthResponse,
  StoreSummary,
  User,
} from "./types";

const STORAGE_KEY = "taza_mock_db_v1";

interface StoredUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  createdAt: string;
}

interface DbShape {
  products: Product[];
  reviews: Review[];
  users: StoredUser[];
  carts: Record<string, CartItem[]>;
  orders: Order[];
  nextIds: { products: number; users: number; orders: number; reviews: number };
}

function freshDb(): DbShape {
  return {
    products: seedProducts(),
    reviews: seedReviews(),
    users: [
      { id: 1, name: "Taza Admin", email: "admin@tazame.com", password: "admin123", role: "admin", createdAt: new Date().toISOString() },
      { id: 2, name: "Demo Customer", email: "demo@tazame.com", password: "demo1234", role: "customer", createdAt: new Date().toISOString() },
    ],
    carts: {},
    orders: [],
    nextIds: { products: 9, users: 3, orders: 1001, reviews: 5 },
  };
}

let db: DbShape | null = null;

function load(): DbShape {
  if (db) return db;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      db = JSON.parse(raw) as DbShape;
      return db;
    }
  } catch {
    // fall through to fresh db
  }
  db = freshDb();
  save();
  return db;
}

function save() {
  if (!db) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // storage full / unavailable — ignore, mock data just won't persist
  }
}

function delay<T>(value: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function toUser(u: StoredUser): User {
  return { id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt };
}

function calcCart(items: CartItem[]): Cart {
  const subtotal = Math.round(items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100;
  return {
    items,
    subtotal,
    discount: 0,
    total: subtotal,
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
  };
}

// ---------------------------------------------------------------------------
// Auth token helpers — a token is just base64 JSON, no signature needed since
// nothing ever leaves the browser.
// ---------------------------------------------------------------------------

export function generateToken(userId: number, role: string): string {
  return btoa(JSON.stringify({ userId, role }));
}

export function verifyToken(token: string | null | undefined): { userId: number; role: string } | null {
  if (!token) return null;
  try {
    const data = JSON.parse(atob(token));
    if (typeof data.userId === "number") return { userId: data.userId, role: data.role };
    return null;
  } catch {
    return null;
  }
}

let authTokenGetter: (() => Promise<string | null> | string | null) | null = null;

export function setAuthTokenGetter(getter: typeof authTokenGetter): void {
  authTokenGetter = getter;
}

export function setBaseUrl(_url: string | null): void {
  // No-op: this is a fully static site, there is no remote API to point at.
}

async function currentUserId(): Promise<number> {
  if (!authTokenGetter) return -1;
  const token = await authTokenGetter();
  const payload = verifyToken(token);
  return payload ? payload.userId : -1;
}

async function currentUserPayload(): Promise<{ userId: number; role: string } | null> {
  if (!authTokenGetter) return null;
  const token = await authTokenGetter();
  return verifyToken(token);
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export async function listProducts(params?: { category?: string; search?: string; featured?: boolean }): Promise<Product[]> {
  const d = load();
  let results = d.products;
  if (params?.category) results = results.filter((p) => p.category === params.category);
  if (params?.search) {
    const q = params.search.toLowerCase();
    results = results.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }
  if (params?.featured !== undefined) results = results.filter((p) => !!p.featured === params.featured);
  return delay([...results]);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const d = load();
  return delay(d.products.filter((p) => p.featured).slice(0, 6));
}

export async function getProduct(id: number): Promise<Product | null> {
  const d = load();
  return delay(d.products.find((p) => p.id === id) ?? null);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const d = load();
  const product: Product = {
    id: d.nextIds.products++,
    name: input.name,
    description: input.description,
    price: input.price,
    originalPrice: input.originalPrice ?? null,
    category: input.category,
    imageUrl: input.imageUrl,
    badge: input.badge ?? null,
    rating: 0,
    reviewCount: 0,
    inStock: input.inStock ?? true,
    featured: input.featured ?? false,
    ingredients: input.ingredients ?? null,
    createdAt: new Date().toISOString(),
  };
  d.products.push(product);
  save();
  return delay(product);
}

export async function updateProduct(id: number, input: ProductInput): Promise<Product> {
  const d = load();
  const idx = d.products.findIndex((p) => p.id === id);
  if (idx === -1) throw new MockApiError("Product not found");
  d.products[idx] = {
    ...d.products[idx],
    name: input.name,
    description: input.description,
    price: input.price,
    originalPrice: input.originalPrice ?? null,
    category: input.category,
    imageUrl: input.imageUrl,
    badge: input.badge ?? null,
    inStock: input.inStock ?? true,
    featured: input.featured ?? false,
    ingredients: input.ingredients ?? null,
  };
  save();
  return delay(d.products[idx]);
}

export async function deleteProduct(id: number): Promise<void> {
  const d = load();
  d.products = d.products.filter((p) => p.id !== id);
  save();
  return delay(undefined);
}

export async function listCategories(): Promise<Category[]> {
  const d = load();
  const map: Record<string, number> = {};
  for (const p of d.products) map[p.category] = (map[p.category] || 0) + 1;
  return delay(
    Object.entries(map).map(([name, count], idx) => ({
      id: idx + 1,
      name,
      slug: name.toLowerCase().replace(/\s+/g, "-"),
      productCount: count,
    })),
  );
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function registerUser(name: string, email: string, password: string): Promise<AuthResponse> {
  const d = load();
  if (d.users.some((u) => u.email === email)) {
    throw new MockApiError("Email already in use");
  }
  const user: StoredUser = { id: d.nextIds.users++, name, email, password, role: "customer", createdAt: new Date().toISOString() };
  d.users.push(user);
  save();
  return delay({ user: toUser(user), token: generateToken(user.id, user.role) });
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const d = load();
  const user = d.users.find((u) => u.email === email);
  if (!user || user.password !== password) {
    throw new MockApiError("Invalid credentials");
  }
  return delay({ user: toUser(user), token: generateToken(user.id, user.role) });
}

export async function logoutUser(): Promise<{ message: string }> {
  return delay({ message: "Logged out successfully" }, 50);
}

export async function getCurrentUser(): Promise<User | null> {
  const payload = await currentUserPayload();
  if (!payload) return null;
  const d = load();
  const user = d.users.find((u) => u.id === payload.userId);
  return delay(user ? toUser(user) : null, 100);
}

// ---------------------------------------------------------------------------
// Cart
// ---------------------------------------------------------------------------

export async function getCart(): Promise<Cart> {
  const userId = await currentUserId();
  const d = load();
  const items = userId > 0 ? d.carts[userId] ?? [] : [];
  return delay(calcCart(items));
}

export async function addToCart(productId: number, quantity: number): Promise<Cart> {
  const userId = await currentUserId();
  if (userId <= 0) throw new MockApiError("Please sign in to add items to your cart");
  const d = load();
  const product = d.products.find((p) => p.id === productId);
  if (!product) throw new MockApiError("Product not found");

  const items = [...(d.carts[userId] ?? [])];
  const idx = items.findIndex((i) => i.productId === productId);
  if (idx >= 0) {
    items[idx] = { ...items[idx], quantity: items[idx].quantity + quantity };
  } else {
    items.push({ productId, name: product.name, price: product.price, quantity, imageUrl: product.imageUrl });
  }
  d.carts[userId] = items;
  save();
  return delay(calcCart(items));
}

export async function updateCartItem(productId: number, quantity: number): Promise<Cart> {
  const userId = await currentUserId();
  if (userId <= 0) throw new MockApiError("Not signed in");
  const d = load();
  let items = [...(d.carts[userId] ?? [])];
  if (quantity <= 0) {
    items = items.filter((i) => i.productId !== productId);
  } else {
    const idx = items.findIndex((i) => i.productId === productId);
    if (idx >= 0) items[idx] = { ...items[idx], quantity };
  }
  d.carts[userId] = items;
  save();
  return delay(calcCart(items));
}

export async function removeFromCart(productId: number): Promise<Cart> {
  const userId = await currentUserId();
  if (userId <= 0) throw new MockApiError("Not signed in");
  const d = load();
  const items = (d.carts[userId] ?? []).filter((i) => i.productId !== productId);
  d.carts[userId] = items;
  save();
  return delay(calcCart(items));
}

export async function clearCart(): Promise<Cart> {
  const userId = await currentUserId();
  const d = load();
  if (userId > 0) d.carts[userId] = [];
  save();
  return delay(calcCart([]));
}

// ---------------------------------------------------------------------------
// Checkout / Orders
// ---------------------------------------------------------------------------

function processDummyCard(card: DummyCard): { success: true; paymentId: string } | { success: false; error: string } {
  const cleanNumber = card.number.replace(/\s/g, "");
  if (cleanNumber === "4000000000000002") {
    return { success: false, error: "Card declined" };
  }
  const randomHex = Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  return { success: true, paymentId: "pi_dummy_" + randomHex };
}

export async function processCheckout(shippingAddress: Address, card: DummyCard, couponCode?: string | null): Promise<CheckoutResult> {
  const userId = await currentUserId();
  const d = load();
  const items = userId > 0 ? d.carts[userId] ?? [] : [];
  if (items.length === 0) throw new MockApiError("Cart is empty");

  const paymentResult = processDummyCard(card);
  if (!paymentResult.success) throw new MockApiError(paymentResult.error);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  let discount = 0;
  if (couponCode === "TAZAME15") discount = subtotal * 0.15;
  if (couponCode === "WELCOME10") discount = subtotal * 0.1;
  const total = Math.round((subtotal - discount) * 100) / 100;

  const order: Order = {
    id: d.nextIds.orders++,
    userId: userId > 0 ? userId : 1,
    items: items as OrderItem[],
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    total,
    status: "confirmed",
    paymentMethod: "card",
    paymentId: paymentResult.paymentId,
    shippingAddress,
    createdAt: new Date().toISOString(),
  };
  d.orders.unshift(order);
  if (userId > 0) d.carts[userId] = [];
  save();

  return delay(
    {
      success: true,
      orderId: order.id,
      paymentId: paymentResult.paymentId,
      message: "Payment successful! Your order has been confirmed.",
    },
    500,
  );
}

export async function createOrder(shippingAddress: Address, paymentMethod?: string): Promise<Order> {
  const userId = await currentUserId();
  if (userId <= 0) throw new MockApiError("Not signed in");
  const d = load();
  const items = d.carts[userId] ?? [];
  if (items.length === 0) throw new MockApiError("Cart is empty");

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const order: Order = {
    id: d.nextIds.orders++,
    userId,
    items: items as OrderItem[],
    subtotal: Math.round(subtotal * 100) / 100,
    discount: 0,
    total: Math.round(subtotal * 100) / 100,
    status: "confirmed",
    paymentMethod: paymentMethod || "card",
    paymentId: null,
    shippingAddress,
    createdAt: new Date().toISOString(),
  };
  d.orders.unshift(order);
  d.carts[userId] = [];
  save();
  return delay(order);
}

export async function listOrders(): Promise<Order[]> {
  const payload = await currentUserPayload();
  const d = load();
  if (!payload) return delay([]);
  const orders = payload.role === "admin" ? d.orders : d.orders.filter((o) => o.userId === payload.userId);
  return delay(orders.slice(0, 50));
}

export async function getOrder(id: number): Promise<Order | null> {
  const d = load();
  return delay(d.orders.find((o) => o.id === id) ?? null);
}

export async function updateOrderStatus(id: number, status: string): Promise<Order> {
  const d = load();
  const idx = d.orders.findIndex((o) => o.id === id);
  if (idx === -1) throw new MockApiError("Order not found");
  d.orders[idx] = { ...d.orders[idx], status };
  save();
  return delay(d.orders[idx]);
}

export async function getStoreSummary(): Promise<StoreSummary> {
  const d = load();
  const totalOrders = d.orders.length;
  const totalRevenue = Math.round(d.orders.reduce((sum, o) => sum + o.total, 0) * 100) / 100;
  return delay({
    totalOrders,
    totalRevenue,
    totalProducts: d.products.length,
    totalUsers: d.users.length,
    recentOrders: d.orders.slice(0, 5),
    topProducts: d.products.filter((p) => p.featured).slice(0, 5),
  });
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

export async function listReviews(params?: { productId?: number; featured?: boolean }): Promise<Review[]> {
  const d = load();
  let results = d.reviews;
  if (params?.productId !== undefined) results = results.filter((r) => r.productId === params.productId);
  if (params?.featured !== undefined) results = results.filter((r) => r.featured === params.featured);
  return delay([...results]);
}

export async function createReview(productId: number, rating: number, comment: string, authorName: string): Promise<Review> {
  const d = load();
  const review: Review = {
    id: d.nextIds.reviews++,
    productId,
    authorName,
    authorAvatar: null,
    rating,
    comment,
    featured: false,
    createdAt: new Date().toISOString(),
  };
  d.reviews.push(review);
  save();
  return delay(review);
}

export async function healthCheck() {
  return delay({ status: "ok" }, 20);
}
