import { useGetProduct, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Minus, Plus, Star } from "lucide-react";
import { motion } from "framer-motion";

export default function ProductDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [quantity, setQuantity] = useState(1);
  
  const queryClient = useQueryClient();
  const { data: product, isLoading } = useGetProduct(id);
  const addToCart = useAddToCart();

  if (isLoading) {
    return <div className="container px-4 py-24 text-center">Loading...</div>;
  }

  if (!product) {
    return <div className="container px-4 py-24 text-center">Product not found.</div>;
  }

  const handleAddToCart = () => {
    addToCart.mutate(
      { data: { productId: product.id, quantity } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast.success("Added to cart");
        },
        onError: () => {
          toast.error("Please login to add to cart");
        }
      }
    );
  };

  return (
    <div className="container px-4 py-12 md:px-6">
      <div className="grid md:grid-cols-2 gap-12 lg:gap-24">
        {/* Product Image */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative aspect-[3/4] bg-muted"
        >
          {product.badge && (
            <span className="absolute top-4 right-4 z-10 bg-primary text-primary-foreground text-xs uppercase tracking-wider px-3 py-1.5 font-medium">
              {product.badge}
            </span>
          )}
          <img 
            src={product.imageUrl || "/images/product-2.png"} 
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Product Info */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col justify-center py-8"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  className={`w-4 h-4 ${star <= product.rating ? "fill-secondary text-secondary" : "fill-muted text-muted"}`} 
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
          </div>

          <h1 className="font-serif text-4xl md:text-5xl tracking-tight mb-2">{product.name}</h1>
          
          <div className="flex items-center gap-3 mb-8">
            <span className="text-2xl">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <span className="text-lg text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
            )}
          </div>

          <div className="prose prose-sm text-muted-foreground mb-8">
            <p>{product.description}</p>
            {product.ingredients && (
              <div className="mt-4">
                <strong>Key Ingredients:</strong> {product.ingredients}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 mb-8">
            <div className="flex items-center border border-input">
              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-none h-12 w-12"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-none h-12 w-12"
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <Button 
              className="h-12 flex-1 rounded-none bg-primary text-primary-foreground hover:bg-primary/90 uppercase tracking-wider font-medium"
              onClick={handleAddToCart}
              disabled={!product.inStock || addToCart.isPending}
            >
              {addToCart.isPending ? "Adding..." : product.inStock ? "Add to Cart" : "Out of Stock"}
            </Button>
          </div>

          <div className="border-t pt-8 space-y-4 text-sm text-muted-foreground">
            <div className="flex justify-between border-b pb-4">
              <span>Category</span>
              <span className="text-foreground capitalize">{product.category}</span>
            </div>
            <div className="flex justify-between pb-4">
              <span>Shipping</span>
              <span className="text-foreground">Free shipping on orders over $150</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
