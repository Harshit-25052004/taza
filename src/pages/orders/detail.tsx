import { useGetOrder } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export default function OrderDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { data: order, isLoading } = useGetOrder(id);

  if (isLoading) {
    return <div className="container px-4 py-24 text-center">Loading order...</div>;
  }

  if (!order) {
    return <div className="container px-4 py-24 text-center">Order not found.</div>;
  }

  return (
    <div className="container px-4 py-12 md:px-6 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-3xl">Order #{order.id}</h1>
        <Button variant="outline" size="sm" asChild className="rounded-none">
          <Link href="/orders">Back to Orders</Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="border bg-card">
            <div className="border-b p-4 bg-muted/30">
              <h2 className="font-serif text-lg">Items</h2>
            </div>
            <div className="divide-y">
              {order.items.map(item => (
                <div key={item.productId} className="p-4 flex gap-4">
                  <div className="w-20 h-28 bg-muted shrink-0">
                    <img src={item.imageUrl || "/images/product-1.png"} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <Link href={`/products/${item.productId}`} className="font-medium hover:text-primary transition-colors">
                      {item.name}
                    </Link>
                    <div className="text-sm text-muted-foreground mt-1">Quantity: {item.quantity}</div>
                    <div className="text-sm font-medium mt-2">{formatPrice(item.price)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="border bg-card p-4">
            <h2 className="font-serif text-lg border-b pb-2 mb-4">Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between border-t pt-2 mt-2 font-medium">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="border bg-card p-4">
            <h2 className="font-serif text-lg border-b pb-2 mb-4">Shipping Address</h2>
            <div className="text-sm text-muted-foreground space-y-1">
              <div className="font-medium text-foreground">{order.shippingAddress.fullName}</div>
              <div>{order.shippingAddress.line1}</div>
              {order.shippingAddress.line2 && <div>{order.shippingAddress.line2}</div>}
              <div>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</div>
              <div>{order.shippingAddress.country}</div>
            </div>
          </div>

          <div className="border bg-card p-4">
            <h2 className="font-serif text-lg border-b pb-2 mb-4">Order Status</h2>
            <div className="text-sm">
              <div className="mb-2"><span className="text-muted-foreground">Status:</span> <span className="capitalize font-medium">{order.status}</span></div>
              <div><span className="text-muted-foreground">Date:</span> {format(new Date(order.createdAt), "MMM d, yyyy")}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
