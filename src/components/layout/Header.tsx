import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useWishlist } from "@/lib/wishlist";
import { ShoppingBag, Menu, User as UserIcon, LogOut, Settings, Heart, X } from "lucide-react";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";

export function Header() {
  const { user, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const [, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: cart } = useGetCart({ query: { enabled: !!user } });

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6">
          {/* Left: hamburger (mobile) */}
          <div className="flex items-center gap-3 w-1/3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/products" className="text-sm font-medium transition-colors hover:text-[#C9A84C]">
                Shop
              </Link>
              <Link href="/wishlist" className="text-sm font-medium transition-colors hover:text-[#C9A84C]">
                Wishlist
              </Link>
            </nav>
          </div>

          {/* Center: logo */}
          <div className="flex justify-center w-1/3">
            <Link href="/" className="flex items-center">
              <span className="font-serif text-2xl font-bold tracking-tight text-primary">Taza me</span>
            </Link>
          </div>

          {/* Right: wishlist + cart + user */}
          <div className="flex items-center gap-1 justify-end w-1/3">
            {/* Wishlist */}
            <Button
              variant="ghost"
              size="icon"
              className="relative hidden md:flex"
              onClick={() => setLocation("/wishlist")}
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-medium text-white">
                  {wishlistCount > 9 ? "9+" : wishlistCount}
                </span>
              )}
            </Button>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => setLocation("/cart")}
              aria-label="Cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {cart?.itemCount ? (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                  {cart.itemCount > 9 ? "9+" : cart.itemCount}
                </span>
              ) : null}
            </Button>

            {/* User */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full" aria-label="Account">
                  <UserIcon className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {user ? (
                  <>
                    <DropdownMenuLabel className="font-normal">
                      <div className="text-xs text-muted-foreground">Signed in as</div>
                      <div className="font-medium text-sm truncate">{user.name}</div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setLocation("/orders")}>
                      My Orders
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setLocation("/wishlist")}>
                      <Heart className="mr-2 h-4 w-4" />
                      Wishlist {wishlistCount > 0 && `(${wishlistCount})`}
                    </DropdownMenuItem>
                    {user.role === "admin" && (
                      <DropdownMenuItem onClick={() => setLocation("/admin")}>
                        <Settings className="mr-2 h-4 w-4" />
                        Admin Portal
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => { logout(); setLocation("/"); }}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
                      Welcome to Taza me
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setLocation("/login")}>
                      Customer Login
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setLocation("/register")}>
                      Create Account
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setLocation("/login?admin=1")}>
                      <Settings className="mr-2 h-4 w-4" />
                      Admin Portal
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Mobile nav drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 top-16 z-40 bg-background/95 backdrop-blur flex flex-col p-6 gap-6 border-t border-border/40">
          <Link href="/products" className="font-serif text-2xl" onClick={() => setMobileOpen(false)}>
            Shop
          </Link>
          <Link href="/wishlist" className="font-serif text-2xl" onClick={() => setMobileOpen(false)}>
            Wishlist {wishlistCount > 0 && <span className="text-rose-500 text-lg">({wishlistCount})</span>}
          </Link>
          <Link href="/cart" className="font-serif text-2xl" onClick={() => setMobileOpen(false)}>
            Cart {cart?.itemCount ? <span className="text-lg">({cart.itemCount})</span> : null}
          </Link>
          <div className="border-t pt-6 space-y-3">
            {user ? (
              <>
                <p className="text-sm text-muted-foreground">Signed in as {user.name}</p>
                <Link href="/orders" className="block text-base font-medium" onClick={() => setMobileOpen(false)}>My Orders</Link>
                <button
                  className="block text-base font-medium text-destructive"
                  onClick={() => { logout(); setLocation("/"); setMobileOpen(false); }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="block text-base font-medium" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link href="/register" className="block text-base font-medium" onClick={() => setMobileOpen(false)}>Create Account</Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
