import { useMutation, useQuery, type UseMutationOptions, type UseQueryOptions } from "@tanstack/react-query";
import * as mock from "./db";
import type {
  Product,
  ProductInput,
  Category,
  User,
  AuthResponse,
  Cart,
  Order,
  Review,
  StoreSummary,
  HealthStatus,
  ListProductsParams,
  ListReviewsParams,
  Address,
  DummyCard,
  CheckoutResult,
} from "./types";

export * from "./types";
export { setAuthTokenGetter, setBaseUrl } from "./db";

type QueryOpt<T> = { query?: Partial<UseQueryOptions<T, Error, T>> };
type MutOpt<TData, TVars> = { mutation?: Partial<UseMutationOptions<TData, Error, TVars>> };

// ---------------------------------------------------------------------------
// Query keys (kept so existing queryClient.invalidateQueries calls work)
// ---------------------------------------------------------------------------

export const getHealthCheckQueryKey = () => ["/api/healthz"] as const;
export const getListProductsQueryKey = (params?: ListProductsParams) => ["/api/products", ...(params ? [params] : [])] as const;
export const getGetFeaturedProductsQueryKey = () => ["/api/products/featured"] as const;
export const getGetProductQueryKey = (id?: number) => ["/api/products", id] as const;
export const getListCategoriesQueryKey = () => ["/api/categories"] as const;
export const getGetCurrentUserQueryKey = () => ["/api/auth/me"] as const;
export const getGetCartQueryKey = () => ["/api/cart"] as const;
export const getListOrdersQueryKey = () => ["/api/orders"] as const;
export const getGetOrderQueryKey = (id?: number) => ["/api/orders", id] as const;
export const getGetStoreSummaryQueryKey = () => ["/api/stats/summary"] as const;
export const getListReviewsQueryKey = (params?: ListReviewsParams) => ["/api/reviews", ...(params ? [params] : [])] as const;

// ---------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------

export function useHealthCheck(options?: QueryOpt<HealthStatus>) {
  const query = useQuery({
    queryKey: getHealthCheckQueryKey(),
    queryFn: () => mock.healthCheck(),
    ...options?.query,
  });
  return { ...query, queryKey: getHealthCheckQueryKey() };
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export function useListProducts(params?: ListProductsParams, options?: QueryOpt<Product[]>) {
  const query = useQuery({
    queryKey: getListProductsQueryKey(params),
    queryFn: () => mock.listProducts(params),
    ...options?.query,
  });
  return { ...query, queryKey: getListProductsQueryKey(params) };
}

export function useGetFeaturedProducts(options?: QueryOpt<Product[]>) {
  const query = useQuery({
    queryKey: getGetFeaturedProductsQueryKey(),
    queryFn: () => mock.getFeaturedProducts(),
    ...options?.query,
  });
  return { ...query, queryKey: getGetFeaturedProductsQueryKey() };
}

export function useGetProduct(id: number, options?: QueryOpt<Product | null>) {
  const query = useQuery({
    queryKey: getGetProductQueryKey(id),
    queryFn: () => mock.getProduct(id),
    ...options?.query,
  });
  return { ...query, queryKey: getGetProductQueryKey(id) };
}

export function useCreateProduct(options?: MutOpt<Product, { data: ProductInput }>) {
  return useMutation({
    mutationFn: (vars: { data: ProductInput }) => mock.createProduct(vars.data),
    ...options?.mutation,
  });
}

export function useUpdateProduct(options?: MutOpt<Product, { id: number; data: ProductInput }>) {
  return useMutation({
    mutationFn: (vars: { id: number; data: ProductInput }) => mock.updateProduct(vars.id, vars.data),
    ...options?.mutation,
  });
}

export function useDeleteProduct(options?: MutOpt<void, { id: number }>) {
  return useMutation({
    mutationFn: (vars: { id: number }) => mock.deleteProduct(vars.id),
    ...options?.mutation,
  });
}

export function useListCategories(options?: QueryOpt<Category[]>) {
  const query = useQuery({
    queryKey: getListCategoriesQueryKey(),
    queryFn: () => mock.listCategories(),
    ...options?.query,
  });
  return { ...query, queryKey: getListCategoriesQueryKey() };
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export function useRegisterUser(options?: MutOpt<AuthResponse, { data: { name: string; email: string; password: string } }>) {
  return useMutation({
    mutationFn: (vars: { data: { name: string; email: string; password: string } }) =>
      mock.registerUser(vars.data.name, vars.data.email, vars.data.password),
    ...options?.mutation,
  });
}

export function useLoginUser(options?: MutOpt<AuthResponse, { data: { email: string; password: string } }>) {
  return useMutation({
    mutationFn: (vars: { data: { email: string; password: string } }) => mock.loginUser(vars.data.email, vars.data.password),
    ...options?.mutation,
  });
}

export function useLogoutUser(options?: MutOpt<{ message: string }, void>) {
  return useMutation({
    mutationFn: () => mock.logoutUser(),
    ...options?.mutation,
  });
}

export function useGetCurrentUser(options?: QueryOpt<User | null>) {
  const query = useQuery({
    queryKey: getGetCurrentUserQueryKey(),
    queryFn: () => mock.getCurrentUser(),
    ...options?.query,
  });
  return { ...query, queryKey: getGetCurrentUserQueryKey() };
}

// ---------------------------------------------------------------------------
// Cart
// ---------------------------------------------------------------------------

export function useGetCart(options?: QueryOpt<Cart>) {
  const query = useQuery({
    queryKey: getGetCartQueryKey(),
    queryFn: () => mock.getCart(),
    ...options?.query,
  });
  return { ...query, queryKey: getGetCartQueryKey() };
}

export function useAddToCart(options?: MutOpt<Cart, { data: { productId: number; quantity: number } }>) {
  return useMutation({
    mutationFn: (vars: { data: { productId: number; quantity: number } }) =>
      mock.addToCart(vars.data.productId, vars.data.quantity),
    ...options?.mutation,
  });
}

export function useUpdateCartItem(options?: MutOpt<Cart, { productId: number; data: { quantity: number } }>) {
  return useMutation({
    mutationFn: (vars: { productId: number; data: { quantity: number } }) =>
      mock.updateCartItem(vars.productId, vars.data.quantity),
    ...options?.mutation,
  });
}

export function useRemoveFromCart(options?: MutOpt<Cart, { productId: number }>) {
  return useMutation({
    mutationFn: (vars: { productId: number }) => mock.removeFromCart(vars.productId),
    ...options?.mutation,
  });
}

export function useClearCart(options?: MutOpt<Cart, void>) {
  return useMutation({
    mutationFn: () => mock.clearCart(),
    ...options?.mutation,
  });
}

// ---------------------------------------------------------------------------
// Orders / Checkout
// ---------------------------------------------------------------------------

export function useProcessCheckout(
  options?: MutOpt<CheckoutResult, { data: { shippingAddress: Address; card: DummyCard; couponCode?: string | null } }>,
) {
  return useMutation({
    mutationFn: (vars: { data: { shippingAddress: Address; card: DummyCard; couponCode?: string | null } }) =>
      mock.processCheckout(vars.data.shippingAddress, vars.data.card, vars.data.couponCode),
    ...options?.mutation,
  });
}

export function useCreateOrder(options?: MutOpt<Order, { data: { shippingAddress: Address; paymentMethod: string } }>) {
  return useMutation({
    mutationFn: (vars: { data: { shippingAddress: Address; paymentMethod: string } }) =>
      mock.createOrder(vars.data.shippingAddress, vars.data.paymentMethod),
    ...options?.mutation,
  });
}

export function useListOrders(options?: QueryOpt<Order[]>) {
  const query = useQuery({
    queryKey: getListOrdersQueryKey(),
    queryFn: () => mock.listOrders(),
    ...options?.query,
  });
  return { ...query, queryKey: getListOrdersQueryKey() };
}

export function useGetOrder(id: number, options?: QueryOpt<Order | null>) {
  const query = useQuery({
    queryKey: getGetOrderQueryKey(id),
    queryFn: () => mock.getOrder(id),
    ...options?.query,
  });
  return { ...query, queryKey: getGetOrderQueryKey(id) };
}

export function useUpdateOrderStatus(options?: MutOpt<Order, { id: number; data: { status: string } }>) {
  return useMutation({
    mutationFn: (vars: { id: number; data: { status: string } }) => mock.updateOrderStatus(vars.id, vars.data.status),
    ...options?.mutation,
  });
}

export function useGetStoreSummary(options?: QueryOpt<StoreSummary>) {
  const query = useQuery({
    queryKey: getGetStoreSummaryQueryKey(),
    queryFn: () => mock.getStoreSummary(),
    ...options?.query,
  });
  return { ...query, queryKey: getGetStoreSummaryQueryKey() };
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

export function useListReviews(params?: ListReviewsParams, options?: QueryOpt<Review[]>) {
  const query = useQuery({
    queryKey: getListReviewsQueryKey(params),
    queryFn: () => mock.listReviews(params),
    ...options?.query,
  });
  return { ...query, queryKey: getListReviewsQueryKey(params) };
}

export function useCreateReview(
  options?: MutOpt<Review, { data: { productId: number; rating: number; comment: string; authorName: string } }>,
) {
  return useMutation({
    mutationFn: (vars: { data: { productId: number; rating: number; comment: string; authorName: string } }) =>
      mock.createReview(vars.data.productId, vars.data.rating, vars.data.comment, vars.data.authorName),
    ...options?.mutation,
  });
}
