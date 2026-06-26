import { useWishlist } from "@/lib/wishlist";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ui/ProductCard";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";

export default function Wishlist() {
  const { wishlistIds, count } = useWishlist();
  const { data: allProducts, isLoading } = useListProducts();

  const wishlistProducts = allProducts?.filter((p) => wishlistIds.has(p.id)) ?? [];

  if (count === 0) {
    return (
      <div className="container px-4 py-24 text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-[#F5F0E8] flex items-center justify-center mx-auto mb-6">
          <Heart className="h-7 w-7 text-muted-foreground" />
        </div>
        <h1 className="font-serif text-3xl mb-3">Your Wishlist</h1>
        <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
          You haven't saved any products yet. Browse our collection and tap the heart icon to save your favourites.
        </p>
        <Button asChild className="rounded-none px-8 uppercase tracking-wider text-xs font-semibold">
          <Link href="/products">Explore the Collection</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container px-4 py-12 md:px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="font-serif text-4xl mb-2">Your Wishlist</h1>
        <p className="text-muted-foreground text-sm">
          {count} {count === 1 ? "product" : "products"} saved
        </p>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse space-y-4">
              <div className="bg-muted aspect-[3/4] w-full" />
              <div className="h-4 bg-muted w-2/3" />
              <div className="h-4 bg-muted w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          {wishlistProducts.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
