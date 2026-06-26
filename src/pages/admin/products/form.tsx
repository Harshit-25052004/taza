import { useState, useEffect } from "react";
import { useCreateProduct, useUpdateProduct, useGetProduct, getListProductsQueryKey } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminProductForm() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const id = params.id ? parseInt(params.id, 10) : undefined;
  const isEditing = !!id;

  const queryClient = useQueryClient();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const { data: existingProduct, isLoading } = useGetProduct(id!, { query: { enabled: isEditing } });

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 0,
    originalPrice: "" as string | number,
    category: "",
    imageUrl: "",
    badge: "",
    ingredients: "",
    inStock: true,
    featured: false
  });

  useEffect(() => {
    if (existingProduct && isEditing) {
      setFormData({
        name: existingProduct.name,
        description: existingProduct.description,
        price: existingProduct.price,
        originalPrice: existingProduct.originalPrice || "",
        category: existingProduct.category,
        imageUrl: existingProduct.imageUrl,
        badge: existingProduct.badge || "",
        ingredients: existingProduct.ingredients || "",
        inStock: existingProduct.inStock,
        featured: existingProduct.featured || false
      });
    }
  }, [existingProduct, isEditing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
      badge: formData.badge || null,
      ingredients: formData.ingredients || null
    };

    if (isEditing) {
      updateProduct.mutate(
        { id, data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
            toast.success("Product updated");
            setLocation("/admin");
          },
          onError: () => toast.error("Failed to update product")
        }
      );
    } else {
      createProduct.mutate(
        { data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
            toast.success("Product created");
            setLocation("/admin");
          },
          onError: () => toast.error("Failed to create product")
        }
      );
    }
  };

  if (isEditing && isLoading) {
    return <div className="container px-4 py-24 text-center">Loading...</div>;
  }

  return (
    <div className="container px-4 py-12 md:px-6 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-3xl">{isEditing ? "Edit Product" : "New Product"}</h1>
        <Button variant="outline" onClick={() => setLocation("/admin")} className="rounded-none">Cancel</Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-card border p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="name">Product Name</Label>
            <Input id="name" required className="rounded-none bg-background" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" required className="rounded-none bg-background min-h-[100px]" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price ($)</Label>
            <Input id="price" type="number" step="0.01" required className="rounded-none bg-background" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="originalPrice">Original Price ($) - Optional</Label>
            <Input id="originalPrice" type="number" step="0.01" className="rounded-none bg-background" value={formData.originalPrice} onChange={e => setFormData({...formData, originalPrice: e.target.value})} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input id="category" required className="rounded-none bg-background" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="badge">Badge (e.g. Bestseller) - Optional</Label>
            <Input id="badge" className="rounded-none bg-background" value={formData.badge} onChange={e => setFormData({...formData, badge: e.target.value})} />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input id="imageUrl" required className="rounded-none bg-background" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} />
            <p className="text-xs text-muted-foreground">Tip: Use /images/product-1.png or /images/product-2.png for default images.</p>
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="ingredients">Key Ingredients - Optional</Label>
            <Textarea id="ingredients" className="rounded-none bg-background" value={formData.ingredients} onChange={e => setFormData({...formData, ingredients: e.target.value})} />
          </div>

          <div className="flex items-center justify-between border p-4 bg-background">
            <div className="space-y-0.5">
              <Label htmlFor="inStock">In Stock</Label>
              <div className="text-sm text-muted-foreground">Available for purchase</div>
            </div>
            <Switch id="inStock" checked={formData.inStock} onCheckedChange={c => setFormData({...formData, inStock: c})} />
          </div>

          <div className="flex items-center justify-between border p-4 bg-background">
            <div className="space-y-0.5">
              <Label htmlFor="featured">Featured</Label>
              <div className="text-sm text-muted-foreground">Show on homepage</div>
            </div>
            <Switch id="featured" checked={formData.featured} onCheckedChange={c => setFormData({...formData, featured: c})} />
          </div>
        </div>

        <Button type="submit" className="w-full rounded-none h-12 uppercase tracking-wider font-medium" disabled={createProduct.isPending || updateProduct.isPending}>
          {isEditing ? (updateProduct.isPending ? "Updating..." : "Update Product") : (createProduct.isPending ? "Creating..." : "Create Product")}
        </Button>
      </form>
    </div>
  );
}
