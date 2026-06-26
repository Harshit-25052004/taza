import { useGetCart, useUpdateCartItem, useRemoveFromCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Minus, Plus, X, ShoppingBag, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useState } from "react";

const COUPON_CODES: Record<string, number> = {
  TAZAME15: 0.15,
  WELCOME10: 0.10,
};

export default function Cart() {
  const { user } = useAuth();
  const { data: cart, isLoading } = useGetCart({ query: { enabled: !!user } });
  const queryClient = useQueryClient();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="container px-4 py-24 text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-[#F5F0E8] flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="h-7 w-7 text-muted-foreground" />
        </div>
        <h1 className="font-serif text-3xl mb-3">Your Cart</h1>
        <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
          Please sign in to view your cart and checkout.
        </p>
        <div className="flex flex-col gap-3">
          <Button asChild className="w-full rounded-none h-11 uppercase tracking-wider text-xs font-semibold">
            <Link href="/login">Sign In</Link>
          </Button>
          <Button asChild variant="outline" className="w-full rounded-none h-11 uppercase tracking-wider text-xs font-semibold">
            <Link href="/register">Create Account</Link>
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-6">
          Continue browsing as a guest?{" "}
          <Link href="/products" className="underline hover:text-foreground">
            View collection
          </Link>
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container px-4 py-24">
        <div className="animate-pulse space-y-6 max-w-2xl">
          {[1, 2].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="w-24 h-32 bg-muted" />
              <div className="flex-1 space-y-3 py-2">
                <div className="h-4 bg-muted w-2/3" />
                <div className="h-4 bg-muted w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    if (quantity < 1) {
      handleRemove(productId);
      return;
    }
    updateItem.mutate(
      { productId, data: { quantity } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) },
    );
  };

  const handleRemove = (productId: number) => {
    removeItem.mutate(
      { productId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast("Item removed from cart");
        },
      },
    );
  };

  const handleApplyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (COUPON_CODES[code]) {
      setAppliedCoupon(code);
      toast.success(`Coupon applied — ${Math.round(COUPON_CODES[code] * 100)}% off`);
    } else {
      toast.error("Invalid coupon code");
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container px-4 py-24 text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-[#F5F0E8] flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="h-7 w-7 text-muted-foreground" />
        </div>
        <h1 className="font-serif text-3xl mb-3">Your Cart is Empty</h1>
        <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
          Discover our signature essentials and elevate your washroom ritual.
        </p>
        <Button asChild className="rounded-none px-8 uppercase tracking-wider text-xs font-semibold">
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  const discountRate = appliedCoupon ? COUPON_CODES[appliedCoupon] : 0;
  const discount = Math.round(cart.subtotal * discountRate * 100) / 100;
  const total = Math.round((cart.subtotal - discount) * 100) / 100;

  return (
    <div className="container px-4 py-12 md:px-6">
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-serif text-4xl mb-8"
      >
        Your Cart
      </motion.h1>

      <div className="grid lg:grid-cols-12 gap-12">
        {/* Line items */}
        <div className="lg:col-span-8">
          <div className="hidden md:grid grid-cols-6 gap-4 border-b pb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            <div className="col-span-3">Product</div>
            <div className="col-span-1 text-center">Price</div>
            <div className="col-span-1 text-center">Qty</div>
            <div className="col-span-1 text-right">Total</div>
          </div>

          <AnimatePresence>
            <div className="divide-y">
              {cart.items.map((item) => (
                <motion.div
                  key={item.productId}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                  className="py-6 grid grid-cols-1 md:grid-cols-6 gap-4 items-center"
                >
                  <div className="col-span-3 flex gap-4">
                    <Link href={`/products/${item.productId}`} className="w-20 h-28 bg-[#F5F0E8] shrink-0 block">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="flex flex-col justify-center gap-1">
                      <Link
                        href={`/products/${item.productId}`}
                        className="font-serif text-base font-medium leading-snug hover:text-[#C9A84C] transition-colors"
                      >
                        {item.name}
                      </Link>
                      <span className="text-xs text-muted-foreground">Premium Formulation</span>
                      <button
                        className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 mt-1 w-fit transition-colors"
                        onClick={() => handleRemove(item.productId)}
                      >
                        <X className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>

                  <div className="col-span-1 md:text-center text-sm">
                    <span className="md:hidden text-xs text-muted-foreground mr-1">Price:</span>
                    {formatPrice(item.price)}
                  </div>

                  <div className="col-span-1 flex md:justify-center">
                    <div className="flex items-center border border-input w-fit">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-none h-8 w-8"
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                        disabled={updateItem.isPending}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-none h-8 w-8"
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                        disabled={updateItem.isPending}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="col-span-1 md:text-right font-medium text-sm">
                    <span className="md:hidden text-xs font-normal text-muted-foreground mr-1">Total:</span>
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>

          {/* Coupon */}
          <div className="mt-8 pt-6 border-t">
            <p className="text-xs uppercase tracking-widest font-semibold text-muted-foreground mb-3">
              Coupon Code
            </p>
            {appliedCoupon ? (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-green-700 bg-green-50 px-3 py-1.5 border border-green-200">
                  {appliedCoupon} — {Math.round(COUPON_CODES[appliedCoupon] * 100)}% off applied
                </span>
                <button
                  className="text-xs text-muted-foreground hover:text-foreground underline"
                  onClick={() => { setAppliedCoupon(null); setCoupon(""); }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex gap-2 max-w-sm">
                <input
                  type="text"
                  placeholder="Enter code (e.g. TAZAME15)"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                  className="flex-1 h-10 border border-input bg-background px-3 text-sm rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
                <Button
                  variant="outline"
                  className="rounded-none h-10 px-4 text-xs uppercase tracking-wider"
                  onClick={handleApplyCoupon}
                >
                  Apply
                </Button>
              </div>
            )}
            <p className="text-[10px] text-muted-foreground mt-2">Try: TAZAME15 or WELCOME10</p>
          </div>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-4">
          <div className="bg-[#F5F0E8]/40 border p-6 sticky top-24">
            <h2 className="font-serif text-xl mb-6 pb-4 border-b border-border/60">Order Summary</h2>
            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal ({cart.itemCount} {cart.itemCount === 1 ? "item" : "items"})</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Coupon ({appliedCoupon})</span>
                  <span>−{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="text-green-700">Free</span>
              </div>
              <div className="flex justify-between pt-4 border-t border-border/60 font-serif text-2xl">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Button
              asChild
              className="w-full rounded-none h-12 text-xs uppercase tracking-widest font-semibold bg-[#1A1A1A] hover:bg-[#333] text-white"
            >
              <Link href={`/checkout${appliedCoupon ? `?coupon=${appliedCoupon}` : ""}`}>
                Proceed to Checkout <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>

            <p className="text-[10px] text-center text-muted-foreground mt-4 leading-relaxed">
              Free shipping on all orders. Secure checkout.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
