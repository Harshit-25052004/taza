import { createContext, useContext, useState, useCallback, useEffect } from "react";

const WISHLIST_KEY = "taza_wishlist";

interface WishlistContextType {
  wishlistIds: Set<number>;
  toggle: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  count: number;
}

const WishlistContext = createContext<WishlistContextType | null>(null);

function readStorage(): Set<number> {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as number[]);
  } catch {
    return new Set();
  }
}

function writeStorage(ids: Set<number>) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify([...ids]));
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(readStorage);

  useEffect(() => {
    writeStorage(wishlistIds);
  }, [wishlistIds]);

  const toggle = useCallback((productId: number) => {
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  }, []);

  const isWishlisted = useCallback(
    (productId: number) => wishlistIds.has(productId),
    [wishlistIds],
  );

  return (
    <WishlistContext.Provider
      value={{ wishlistIds, toggle, isWishlisted, count: wishlistIds.size }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
