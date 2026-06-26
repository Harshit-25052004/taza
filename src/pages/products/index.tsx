import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ui/ProductCard";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Products() {
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState("");

  const { data: products, isLoading } = useListProducts({ category, search });
  const { data: categories } = useListCategories();

  const hasFilters = !!category || !!search;

  const sidebarBtn = (label: string, count: number | undefined, active: boolean, onClick: () => void) => (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between py-2.5 px-3 text-sm transition-all duration-150 text-left border-l-2",
        active
          ? "border-l-[#1A1A1A] text-foreground font-semibold bg-[#F5F3EF]"
          : "border-l-transparent text-muted-foreground hover:text-foreground hover:border-l-[#ccc]",
      )}
    >
      <span>{label}</span>
      {count !== undefined && (
        <span className={cn("text-[11px]", active ? "opacity-60" : "opacity-40")}>
          {count}
        </span>
      )}
    </button>
  );

  return (
    <div className="container px-4 py-12 md:px-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl md:text-4xl mb-2">The Collection</h1>
        <p className="text-muted-foreground text-sm">
          Elevate your washroom with our signature essentials.
        </p>
      </div>

      {/* Main layout: sidebar on lg+, stacked on mobile */}
      <div className="flex gap-10">

        {/* ── LEFT SIDEBAR (large screens only) ── */}
        <aside className="hidden lg:flex flex-col w-52 shrink-0">
          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search..."
              className="flex h-9 w-full rounded-none border border-input bg-background px-3 py-2 pl-9 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Categories heading */}
          <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 px-3">
            Categories
          </p>

          <div className="flex flex-col gap-0.5">
            {sidebarBtn("All", undefined, !category, () => setCategory(undefined))}
            {categories?.map((cat) => (
              <div key={cat.id}>
                {sidebarBtn(
                  cat.name,
                  cat.productCount,
                  category === cat.name,
                  () => setCategory(category === cat.name ? undefined : cat.name),
                )}
              </div>
            ))}
          </div>

          {/* Clear */}
          <AnimatePresence>
            {hasFilters && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => { setCategory(undefined); setSearch(""); }}
                className="mt-4 mx-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-3 w-3" /> Clear filters
              </motion.button>
            )}
          </AnimatePresence>
        </aside>

        {/* ── RIGHT CONTENT ── */}
        <div className="flex-1 min-w-0">

          {/* Mobile: search + scrollable pills */}
          <div className="lg:hidden mb-6 space-y-3">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search products..."
                className="flex h-10 w-full rounded-none border border-input bg-background px-3 py-2 pl-9 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex gap-2 items-center overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4">
              <button
                onClick={() => setCategory(undefined)}
                className={cn(
                  "shrink-0 inline-flex items-center h-8 px-4 text-xs font-medium border transition-all duration-150 rounded-none whitespace-nowrap",
                  !category
                    ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                    : "bg-background text-muted-foreground border-input hover:border-[#1A1A1A] hover:text-foreground",
                )}
              >
                All
              </button>
              {categories?.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(category === cat.name ? undefined : cat.name)}
                  className={cn(
                    "shrink-0 inline-flex items-center h-8 px-4 text-xs font-medium border transition-all duration-150 rounded-none whitespace-nowrap",
                    category === cat.name
                      ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                      : "bg-background text-muted-foreground border-input hover:border-[#1A1A1A] hover:text-foreground",
                  )}
                >
                  {cat.name}
                  <span className={cn("ml-1.5 text-[10px]", category === cat.name ? "opacity-70" : "opacity-50")}>
                    ({cat.productCount})
                  </span>
                </button>
              ))}
              <AnimatePresence>
                {hasFilters && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => { setCategory(undefined); setSearch(""); }}
                    className="shrink-0 inline-flex items-center gap-1 h-8 px-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="h-3 w-3" /> Clear
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Active filter label */}
          <AnimatePresence>
            {hasFilters && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="text-xs text-muted-foreground mb-6"
              >
                {products?.length ?? 0} result{products?.length !== 1 ? "s" : ""}
                {category ? ` in ${category}` : ""}
                {search ? ` for "${search}"` : ""}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Product grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-x-6 gap-y-10">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse space-y-4">
                  <div className="bg-muted aspect-[3/4] w-full" />
                  <div className="h-4 bg-muted w-2/3" />
                  <div className="h-3 bg-muted w-1/2" />
                  <div className="h-4 bg-muted w-1/3" />
                </div>
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-x-6 gap-y-10"
            >
              <AnimatePresence>
                {products.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="py-24 text-center">
              <p className="text-muted-foreground mb-4 text-sm">No products found for this selection.</p>
              <Button
                variant="outline"
                className="rounded-none text-xs uppercase tracking-wider font-semibold"
                onClick={() => { setCategory(undefined); setSearch(""); }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
