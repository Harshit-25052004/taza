export function Footer() {
  return (
    <footer className="border-t bg-card text-card-foreground">
      <div className="container px-4 py-12 md:px-6 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-4">
          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-bold tracking-tight">Taza me</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Elevating the washroom ritual with luxurious, plant-based cleaning essentials.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider">Shop</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="/products" className="hover:text-primary transition-colors">All Products</a></li>
              <li><a href="/products?category=fragrance" className="hover:text-primary transition-colors">Fragrances</a></li>
              <li><a href="/products?category=kits" className="hover:text-primary transition-colors">Kits & Bundles</a></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider">About</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="/about" className="hover:text-primary transition-colors">Our Story</a></li>
              <li><a href="/sustainability" className="hover:text-primary transition-colors">Sustainability</a></li>
              <li><a href="/faq" className="hover:text-primary transition-colors">FAQ</a></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider">Join the Inner Circle</h4>
            <p className="text-sm text-muted-foreground">Subscribe to receive updates, access to exclusive deals, and more.</p>
            <form className="flex gap-2">
              <input type="email" placeholder="Enter your email address" className="flex h-10 w-full rounded-none border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" />
              <button type="submit" className="inline-flex items-center justify-center rounded-none bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Subscribe
              </button>
            </form>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 md:flex-row">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Taza me. All rights reserved.</p>
          <div className="flex gap-4 text-muted-foreground">
            <a href="#" className="hover:text-primary"><span className="sr-only">Instagram</span>IG</a>
            <a href="#" className="hover:text-primary"><span className="sr-only">Twitter</span>TW</a>
            <a href="#" className="hover:text-primary"><span className="sr-only">Pinterest</span>PT</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
