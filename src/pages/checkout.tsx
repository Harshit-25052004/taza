import { useState, useEffect } from "react";
import { useGetCart, useProcessCheckout, getGetCartQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useSearch } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { Check, CreditCard, Lock, Package, ShoppingBag } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const COUPON_DISCOUNTS: Record<string, number> = {
  TAZAME15: 0.15,
  WELCOME10: 0.10,
};

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

function getCardBrand(number: string) {
  const n = number.replace(/\s/g, "");
  if (n.startsWith("4")) return "Visa";
  if (/^5[1-5]/.test(n)) return "Mastercard";
  if (/^3[47]/.test(n)) return "Amex";
  return "Card";
}

export default function Checkout() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const queryClient = useQueryClient();
  const { data: cart, isLoading } = useGetCart({ query: { enabled: !!user } });
  const processCheckout = useProcessCheckout();

  const urlCoupon = new URLSearchParams(search).get("coupon") ?? "";
  const appliedDiscount = COUPON_DISCOUNTS[urlCoupon] ?? 0;

  const [step, setStep] = useState(1); // 1: Address, 2: Payment, 3: Success
  const [orderResult, setOrderResult] = useState<{ orderId: number; paymentId: string } | null>(null);

  const [address, setAddress] = useState({
    fullName: user?.name ?? "",
    line1: "",
    city: "",
    state: "",
    postalCode: "",
    country: "US",
    phone: "",
  });

  useEffect(() => {
    if (user?.name) setAddress((a) => ({ ...a, fullName: user.name }));
  }, [user]);

  const [card, setCard] = useState({
    number: "4242 4242 4242 4242",
    expiry: "12/28",
    cvc: "",
    name: user?.name ?? "",
  });

  // Redirect if no user or empty cart (after load)
  if (!user) {
    return (
      <div className="container px-4 py-24 text-center max-w-md mx-auto">
        <ShoppingBag className="h-10 w-10 text-muted-foreground mx-auto mb-6" />
        <h1 className="font-serif text-3xl mb-4">Sign in to Checkout</h1>
        <p className="text-muted-foreground mb-8 text-sm">You need an account to complete your purchase.</p>
        <Button asChild className="w-full rounded-none h-11 uppercase tracking-wider text-xs font-semibold">
          <Link href="/login">Sign In</Link>
        </Button>
      </div>
    );
  }

  if (!isLoading && step !== 3 && (!cart || cart.items.length === 0)) {
    return (
      <div className="container px-4 py-24 text-center max-w-md mx-auto">
        <ShoppingBag className="h-10 w-10 text-muted-foreground mx-auto mb-6" />
        <h1 className="font-serif text-3xl mb-4">Your Cart is Empty</h1>
        <Button asChild className="w-full rounded-none h-11 uppercase tracking-wider text-xs font-semibold">
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  const subtotal = cart?.subtotal ?? 0;
  const discount = Math.round(subtotal * appliedDiscount * 100) / 100;
  const total = Math.round((subtotal - discount) * 100) / 100;

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    processCheckout.mutate(
      {
        data: {
          shippingAddress: address,
          card: { ...card, number: card.number.replace(/\s/g, "") },
          couponCode: urlCoupon || null,
        },
      },
      {
        onSuccess: (result) => {
          setOrderResult({ orderId: result.orderId, paymentId: result.paymentId });
          setStep(3);
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
        onError: (err: any) => {
          toast.error(err?.data?.error ?? "Payment failed. Please try again.");
        },
      },
    );
  };

  if (step === 3) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="container px-4 py-24 text-center max-w-lg mx-auto"
      >
        <div className="w-20 h-20 rounded-full bg-[#C9A84C]/10 border-2 border-[#C9A84C] flex items-center justify-center mx-auto mb-8">
          <Check className="w-9 h-9 text-[#C9A84C]" />
        </div>
        <h1 className="font-serif text-4xl mb-3">Thank You</h1>
        <p className="text-muted-foreground mb-2 text-sm">
          Order <span className="font-medium text-foreground">#{orderResult?.orderId}</span> confirmed
        </p>
        <p className="text-muted-foreground text-sm mb-1">
          Payment ID: <span className="font-mono text-xs">{orderResult?.paymentId}</span>
        </p>
        <p className="text-muted-foreground text-sm mb-10 leading-relaxed mt-4">
          Your order is on its way. We'll send you a confirmation with shipping details shortly.
        </p>
        <div className="flex flex-col gap-3">
          <Button asChild className="rounded-none h-11 uppercase tracking-wider text-xs font-semibold bg-[#1A1A1A] hover:bg-[#333] text-white">
            <Link href="/orders">View My Orders</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-none h-11 uppercase tracking-wider text-xs font-semibold">
            <Link href="/products">Continue Shopping</Link>
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="container px-4 py-12 md:px-6">
      <h1 className="font-serif text-3xl mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-12 gap-12">
        {/* Left: form */}
        <div className="lg:col-span-7">
          {/* Steps */}
          <div className="flex items-center gap-2 mb-8">
            {[
              { n: 1, label: "Shipping" },
              { n: 2, label: "Payment" },
            ].map(({ n, label }, idx) => (
              <div key={n} className="flex items-center gap-2">
                {idx > 0 && <div className="h-px w-10 bg-border flex-shrink-0" />}
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-colors",
                      step > n
                        ? "bg-[#C9A84C] border-[#C9A84C] text-white"
                        : step === n
                          ? "border-[#1A1A1A] text-[#1A1A1A]"
                          : "border-muted-foreground/30 text-muted-foreground",
                    )}
                  >
                    {step > n ? <Check className="h-3.5 w-3.5" /> : n}
                  </div>
                  <span
                    className={cn(
                      "text-xs uppercase tracking-widest font-semibold",
                      step >= n ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.form
                key="step1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleAddressSubmit}
                className="space-y-5"
              >
                <div className="flex items-center gap-2 mb-5">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <h2 className="font-serif text-xl">Shipping Address</h2>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-xs uppercase tracking-wider">Full Name</Label>
                  <Input
                    id="fullName"
                    required
                    className="rounded-none"
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="line1" className="text-xs uppercase tracking-wider">Address</Label>
                  <Input
                    id="line1"
                    required
                    placeholder="Street address"
                    className="rounded-none"
                    value={address.line1}
                    onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-xs uppercase tracking-wider">City</Label>
                    <Input id="city" required className="rounded-none" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state" className="text-xs uppercase tracking-wider">State</Label>
                    <Input id="state" required className="rounded-none" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="postalCode" className="text-xs uppercase tracking-wider">Postal Code</Label>
                    <Input id="postalCode" required className="rounded-none" value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country" className="text-xs uppercase tracking-wider">Country</Label>
                    <Input id="country" required className="rounded-none" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-xs uppercase tracking-wider">Phone (optional)</Label>
                  <Input id="phone" type="tel" className="rounded-none" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
                </div>
                <Button
                  type="submit"
                  className="w-full rounded-none h-12 text-xs uppercase tracking-widest font-semibold bg-[#1A1A1A] hover:bg-[#333] text-white"
                >
                  Continue to Payment
                </Button>
              </motion.form>
            )}

            {step === 2 && (
              <motion.form
                key="step2"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handlePaymentSubmit}
                className="space-y-5"
              >
                <div className="flex items-center gap-2 mb-5">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <h2 className="font-serif text-xl">Payment Details</h2>
                </div>

                {/* Visual card preview */}
                <div
                  className="relative w-full max-w-sm rounded-xl p-6 text-white mb-6 overflow-hidden"
                  style={{ background: "linear-gradient(135deg, #1A1A1A 0%, #3D3D3D 100%)", minHeight: 170 }}
                >
                  <div className="absolute top-4 right-6 text-sm font-medium opacity-80 tracking-wider">
                    {getCardBrand(card.number)}
                  </div>
                  <div className="mt-8 font-mono text-xl tracking-[0.2em] mb-4">
                    {card.number || "•••• •••• •••• ••••"}
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-[10px] uppercase tracking-widest opacity-60 mb-1">Card Holder</div>
                      <div className="text-sm font-medium tracking-wider">
                        {card.name || "YOUR NAME"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-widest opacity-60 mb-1">Expires</div>
                      <div className="text-sm font-medium font-mono">{card.expiry || "MM/YY"}</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardName" className="text-xs uppercase tracking-wider">Name on Card</Label>
                  <Input
                    id="cardName"
                    required
                    className="rounded-none"
                    value={card.name}
                    onChange={(e) => setCard({ ...card, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cardNumber" className="text-xs uppercase tracking-wider">Card Number</Label>
                  <Input
                    id="cardNumber"
                    required
                    placeholder="4242 4242 4242 4242"
                    className="rounded-none font-mono"
                    value={card.number}
                    onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                    maxLength={19}
                  />
                  <p className="text-[10px] text-muted-foreground">Test card: 4242 4242 4242 4242</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expiry" className="text-xs uppercase tracking-wider">Expiry</Label>
                    <Input
                      id="expiry"
                      required
                      placeholder="MM/YY"
                      className="rounded-none font-mono"
                      value={card.expiry}
                      onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                      maxLength={5}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cvc" className="text-xs uppercase tracking-wider">CVC</Label>
                    <Input
                      id="cvc"
                      required
                      placeholder="•••"
                      className="rounded-none font-mono"
                      value={card.cvc}
                      onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                      maxLength={4}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
                  <Lock className="h-3 w-3" />
                  <span>Your payment information is encrypted and secure</span>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-none h-12 px-6 text-xs uppercase tracking-wider font-semibold"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 rounded-none h-12 text-xs uppercase tracking-widest font-semibold bg-[#1A1A1A] hover:bg-[#333] text-white"
                    disabled={processCheckout.isPending}
                  >
                    {processCheckout.isPending ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Processing...
                      </span>
                    ) : (
                      <>Pay {formatPrice(total)}</>
                    )}
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Right: order summary */}
        <div className="lg:col-span-5">
          <div className="bg-[#F5F0E8]/40 border p-6 sticky top-24">
            <h2 className="font-serif text-xl mb-5 pb-4 border-b border-border/60">Order Summary</h2>
            <div className="space-y-4 mb-5 max-h-[280px] overflow-auto pr-1">
              {cart?.items.map((item) => (
                <div key={item.productId} className="flex gap-3">
                  <div className="w-14 h-18 bg-white shrink-0 border border-border/40">
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" style={{ height: 72 }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-snug line-clamp-2">{item.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Qty {item.quantity}</p>
                  </div>
                  <p className="text-sm font-medium shrink-0">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2 border-t border-border/60 pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Coupon ({urlCoupon})</span>
                  <span>−{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="text-green-700">Free</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-border/60 font-serif text-2xl">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
