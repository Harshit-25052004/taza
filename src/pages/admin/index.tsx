import { useGetStoreSummary, useListProducts, useDeleteProduct, getListProductsQueryKey, getGetStoreSummaryQueryKey } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { formatPrice } from "@/lib/utils";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  if (user && user.role !== "admin") {
    setLocation("/");
    return null;
  }

  const { data: summary, isLoading: isLoadingSummary } = useGetStoreSummary();
  const { data: products, isLoading: isLoadingProducts } = useListProducts();
  const deleteProduct = useDeleteProduct();

  if (isLoadingSummary || isLoadingProducts) {
    return <div className="container px-4 py-24 text-center">Loading dashboard...</div>;
  }

  if (!summary || !products) {
    return <div className="container px-4 py-24 text-center">Failed to load data</div>;
  }

  const handleDeleteProduct = (id: number) => {
    if (confirm("Are you sure you want to delete this product?")) {
      deleteProduct.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetStoreSummaryQueryKey() });
            toast.success("Product deleted");
          },
          onError: () => toast.error("Failed to delete product")
        }
      );
    }
  };

  return (
    <div className="container px-4 py-12 md:px-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-3xl">Admin Portal</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div className="border bg-card p-6">
          <div className="text-muted-foreground text-sm uppercase tracking-wider mb-2">Total Revenue</div>
          <div className="text-3xl font-serif">{formatPrice(summary.totalRevenue)}</div>
        </div>
        <div className="border bg-card p-6">
          <div className="text-muted-foreground text-sm uppercase tracking-wider mb-2">Total Orders</div>
          <div className="text-3xl font-serif">{summary.totalOrders}</div>
        </div>
        <div className="border bg-card p-6">
          <div className="text-muted-foreground text-sm uppercase tracking-wider mb-2">Products</div>
          <div className="text-3xl font-serif">{summary.totalProducts}</div>
        </div>
        <div className="border bg-card p-6">
          <div className="text-muted-foreground text-sm uppercase tracking-wider mb-2">Customers</div>
          <div className="text-3xl font-serif">{summary.totalUsers}</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-xl">Products</h2>
            <Button asChild size="sm" className="rounded-none">
              <Link href="/admin/products/new">Add Product</Link>
            </Button>
          </div>
          
          <div className="border bg-card overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground text-xs uppercase tracking-wider border-b">
                <tr>
                  <th className="p-4 font-medium">Product</th>
                  <th className="p-4 font-medium">Category</th>
                  <th className="p-4 font-medium">Price</th>
                  <th className="p-4 font-medium">Stock</th>
                  <th className="p-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.map(product => (
                  <tr key={product.id} className="hover:bg-muted/30">
                    <td className="p-4 font-medium flex items-center gap-3">
                      <img src={product.imageUrl || "/images/product-1.png"} alt={product.name} className="w-10 h-10 object-cover bg-muted" />
                      {product.name}
                    </td>
                    <td className="p-4 capitalize">{product.category}</td>
                    <td className="p-4">{formatPrice(product.price)}</td>
                    <td className="p-4">
                      {product.inStock ? 
                        <span className="text-green-600 font-medium">In Stock</span> : 
                        <span className="text-destructive font-medium">Out of Stock</span>
                      }
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <Button variant="ghost" size="sm" asChild className="h-8">
                        <Link href={`/admin/products/${product.id}/edit`}>Edit</Link>
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 text-destructive" onClick={() => handleDeleteProduct(product.id)}>
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="font-serif text-xl mb-6">Recent Orders</h2>
          <div className="border bg-card divide-y">
            {summary.recentOrders.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground text-sm">No recent orders</div>
            ) : (
              summary.recentOrders.map(order => (
                <div key={order.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <Link href={`/orders/${order.id}`} className="font-medium hover:text-primary">Order #{order.id}</Link>
                      <div className="text-xs text-muted-foreground">{format(new Date(order.createdAt), "MMM d, yyyy")}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{formatPrice(order.total)}</div>
                      <div className="text-xs capitalize text-muted-foreground">{order.status}</div>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {order.shippingAddress.fullName} • {order.items.length} item(s)
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
