import { useListOrders } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { formatPrice } from "@/lib/utils";

export default function Orders() {
  const { data: orders, isLoading } = useListOrders();

  if (isLoading) {
    return <div className="container px-4 py-24 text-center">Loading orders...</div>;
  }

  return (
    <div className="container px-4 py-12 md:px-6 max-w-4xl">
      <h1 className="font-serif text-3xl mb-8">Order History</h1>

      {!orders || orders.length === 0 ? (
        <div className="text-center py-12 bg-muted">
          <p className="text-muted-foreground mb-4">You haven't placed any orders yet.</p>
          <Button asChild className="rounded-none">
            <Link href="/products">Start Shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="border bg-card">
              <div className="border-b p-4 flex flex-wrap gap-6 justify-between items-center bg-muted/30">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm">
                  <div>
                    <div className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Order Placed</div>
                    <div>{format(new Date(order.createdAt), "MMM d, yyyy")}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Total</div>
                    <div>{formatPrice(order.total)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Status</div>
                    <div className="capitalize font-medium">{order.status}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Order #</div>
                    <div>{order.id}</div>
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild className="rounded-none">
                  <Link href={`/orders/${order.id}`}>View Details</Link>
                </Button>
              </div>
              <div className="p-4 flex gap-4 overflow-x-auto">
                {order.items.map(item => (
                  <div key={item.productId} className="flex-shrink-0 w-20 h-28 bg-muted relative group">
                    <img src={item.imageUrl || "/images/product-1.png"} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
