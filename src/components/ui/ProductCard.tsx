import { Link, useLocation } from "wouter";
import { Product, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { useWishlist } from "@/lib/wishlist";
import { useAuth } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cn, formatPrice } from "@/lib/utils";
import { useState } from "react";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { user } = useAuth();
  const { toggle, isWishlisted } = useWishlist();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const addToCart = useAddToCart();
  const [addedFeedback, setAddedFeedback] = useState(false);

  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast("Please sign in to add items to your cart", {
        action: { label: "Sign In", onClick: () => setLocation("/login") },
      });
      return;
    }
    addToCart.mutate(
      { data: { productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          setAddedFeedback(true);
          toast.success(`${product.name.split("—")[0].trim()} added to cart`);
          setTimeout(() => setAddedFeedback(false), 1500);
        },
        onError: () => {
          toast.error("Could not add to cart. Please try again.");
        },
      },
    );
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product.id);
    if (wishlisted) {
      toast("Removed from wishlist");
    } else {
      toast.success("Saved to wishlist", {
        action: { label: "View", onClick: () => setLocation("/wishlist") },
      });
    }
  };

  const fullStars = Math.round(product.rating);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="group relative flex flex-col gap-3"
    >
      {/* Image container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F5F0E8]">
        <Link href={`/products/${product.id}`} className="block w-full h-full">
          {product.badge && (
            <span className="absolute top-2 left-2 z-10 bg-[#1A1A1A] text-white text-[9px] uppercase tracking-widest px-2 py-1 font-medium">
              {product.badge}
            </span>
          )}
          {!product.inStock && (
            <span className="absolute top-2 right-2 z-10 bg-muted text-muted-foreground text-[9px] uppercase tracking-widest px-2 py-1 font-medium">
              Sold Out
            </span>
          )}
          <img
            src={product.imageUrl}
            alt={product.name}
            className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        {/* Wishlist button — always visible on mobile, hover on desktop */}
        <button
          onClick={handleWishlist}
          className={cn(
            "absolute top-2 right-2 z-10 p-1.5 rounded-full transition-all duration-200",
            "opacity-100 md:opacity-0 md:group-hover:opacity-100",
            wishlisted
              ? "bg-white text-rose-500"
              : "bg-white/80 backdrop-blur-sm text-muted-foreground hover:text-rose-500",
          )}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
        >
          <Heart className={cn("h-4 w-4", wishlisted && "fill-rose-500")} />
        </button>

        {/* Add to Cart overlay — slides up on hover */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
          <button
            onClick={handleAddToCart}
            disabled={addToCart.isPending || !product.inStock}
            className={cn(
              "w-full py-3 text-xs uppercase tracking-widest font-semibold transition-colors duration-200",
              addedFeedback
                ? "bg-[#C9A84C] text-white"
                : "bg-[#1A1A1A] text-white hover:bg-[#333]",
              !product.inStock && "bg-muted text-muted-foreground cursor-not-allowed",
            )}
          >
            {!product.inStock
              ? "Out of Stock"
              : addedFeedback
                ? "Added"
                : addToCart.isPending
                  ? "Adding..."
                  : "Add to Cart"}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1.5 px-0.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-base font-medium leading-snug tracking-tight flex-1">
            <Link
              href={`/products/${product.id}`}
              className="hover:text-[#C9A84C] transition-colors duration-200"
            >
              {product.name}
            </Link>
          </h3>
        </div>

        <p className="text-xs text-muted-foreground line-clamp-1 leading-relaxed">
          {product.description}
        </p>

        {/* Stars */}
        <div className="flex items-center gap-1">
          <div className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "h-3 w-3",
                  i < fullStars
                    ? "fill-[#C9A84C] text-[#C9A84C]"
                    : "fill-muted text-muted",
                )}
              />
            ))}
          </div>
          <span className="text-[10px] text-muted-foreground">({product.reviewCount})</span>
        </div>

        {/* Price row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          {/* Mobile Add-to-Cart (always visible, no hover needed) */}
          <button
            onClick={handleAddToCart}
            disabled={addToCart.isPending || !product.inStock}
            className={cn(
              "md:hidden p-1.5 rounded-full transition-colors duration-200",
              addedFeedback
                ? "bg-[#C9A84C] text-white"
                : "bg-[#1A1A1A] text-white hover:bg-[#333]",
              !product.inStock && "bg-muted text-muted-foreground",
            )}
            aria-label="Add to cart"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
