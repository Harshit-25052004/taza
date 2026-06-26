import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Switch, Route } from "wouter";
import { WishlistProvider } from "@/lib/wishlist";
import Home from "@/pages/home";
import Products from "@/pages/products/index";
import ProductDetail from "@/pages/products/detail";
import Cart from "@/pages/cart";
import Checkout from "@/pages/checkout";
import Wishlist from "@/pages/wishlist";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import Orders from "@/pages/orders/index";
import OrderDetail from "@/pages/orders/detail";
import AdminDashboard from "@/pages/admin/index";
import AdminProductForm from "@/pages/admin/products/form";
import NotFound from "@/pages/not-found";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background font-sans text-foreground">
      <Header />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export function AppRoutes() {
  return (
    <WishlistProvider>
      <AppLayout>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/products" component={Products} />
          <Route path="/products/:id" component={ProductDetail} />
          <Route path="/cart" component={Cart} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/wishlist" component={Wishlist} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/orders" component={Orders} />
          <Route path="/orders/:id" component={OrderDetail} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/products/new" component={AdminProductForm} />
          <Route path="/admin/products/:id/edit" component={AdminProductForm} />
          <Route component={NotFound} />
        </Switch>
      </AppLayout>
    </WishlistProvider>
  );
}
