import { useGetFeaturedProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ui/ProductCard";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { data: products, isLoading } = useGetFeaturedProducts();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[calc(100vh-64px)] w-full flex items-center justify-center bg-muted overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="/images/hero-1.png" 
            alt="Luxury washroom cleaning" 
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        </div>
        
        <div className="relative z-10 container px-4 md:px-6 flex flex-col items-center text-center space-y-6">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-serif text-5xl md:text-7xl font-medium text-white max-w-3xl leading-tight"
          >
            The Ritual of Clean
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-white/90 max-w-xl font-light"
          >
            Elevate your washroom with our plant-based, luxury-fragranced essentials.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Button asChild size="lg" className="rounded-none bg-white text-black hover:bg-white/90 uppercase tracking-wider font-semibold px-8 mt-4">
              <Link href="/products">Shop the Collection</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 mb-16 text-center">
          <h2 className="font-serif text-3xl md:text-4xl">Signature Essentials</h2>
          <p className="text-muted-foreground max-w-[600px]">Discover the products that define the Taza me experience. Formulated for efficacy, designed for display.</p>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="animate-pulse space-y-4">
                <div className="bg-muted aspect-[3/4] w-full" />
                <div className="h-4 bg-muted w-2/3" />
                <div className="h-4 bg-muted w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
            {products?.slice(0, 4).map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Value Props */}
      <section className="bg-card py-24 text-card-foreground">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-secondary/10 text-secondary">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="font-serif text-xl">Eco-Conscious</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Thoughtfully sourced ingredients in recyclable packaging that respects our planet.</p>
            </div>
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-secondary/10 text-secondary">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="font-serif text-xl">Luxury Fragrance</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Developed by master perfumers to transform routine cleaning into an aromatic escape.</p>
            </div>
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-secondary/10 text-secondary">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" /></svg>
              </div>
              <h3 className="font-serif text-xl">Uncompromising Efficacy</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Formulated to clean powerfully and safely without harsh industrial chemicals.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
