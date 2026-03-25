import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { useCreateProduct, useUpdateProduct, useGetProduct, useListCategories } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Plus, X } from "lucide-react";
import { Link } from "wouter";

export default function AdminProductForm() {
  const { slug } = useParams<{ slug: string }>();
  const isEdit = !!slug;
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: product, isLoading: loadingProduct } = useGetProduct(slug || "", { query: { enabled: isEdit } });
  const { data: categories, isLoading: loadingCategories } = useListCategories();

  const createMutation = useCreateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product created successfully" });
        setLocation("/admin/products");
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Error", description: err.message });
      }
    }
  });

  const updateMutation = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product updated successfully" });
        setLocation("/admin/products");
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Error", description: err.message });
      }
    }
  });

  const [formData, setFormData] = useState({
    slug: "",
    englishName: "",
    banglaName: "",
    shortDescription: "",
    description: "",
    price: "",
    discountPrice: "",
    stock: "100",
    categoryId: "null",
    weight: "",
    images: [] as string[],
    benefits: [] as string[],
    ingredients: "",
    usageInstructions: "",
    featured: false,
    bestSeller: false,
    active: true,
  });

  const [imageUrl, setImageUrl] = useState("");
  const [benefit, setBenefit] = useState("");

  useEffect(() => {
    if (product && isEdit) {
      setFormData({
        slug: product.slug,
        englishName: product.englishName,
        banglaName: product.banglaName,
        shortDescription: product.shortDescription,
        description: product.description,
        price: product.price.toString(),
        discountPrice: product.discountPrice ? product.discountPrice.toString() : "",
        stock: product.stock.toString(),
        categoryId: product.categoryId ? product.categoryId.toString() : "null",
        weight: product.weight || "",
        images: product.images || [],
        benefits: product.benefits || [],
        ingredients: product.ingredients || "",
        usageInstructions: product.usageInstructions || "",
        featured: product.featured,
        bestSeller: product.bestSeller,
        active: product.active,
      });
    }
  }, [product, isEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      price: Number(formData.price),
      discountPrice: formData.discountPrice ? Number(formData.discountPrice) : null,
      stock: Number(formData.stock),
      categoryId: formData.categoryId === "null" ? null : Number(formData.categoryId),
      tags: [],
    };

    if (isEdit) {
      updateMutation.mutate({ slug, data: payload });
    } else {
      createMutation.mutate({ data: payload });
    }
  };

  const addImage = () => {
    if (imageUrl) {
      setFormData(prev => ({ ...prev, images: [...prev.images, imageUrl] }));
      setImageUrl("");
    }
  };

  const addBenefit = () => {
    if (benefit) {
      setFormData(prev => ({ ...prev, benefits: [...prev.benefits, benefit] }));
      setBenefit("");
    }
  };

  const removeArrayItem = (key: 'images' | 'benefits', index: number) => {
    setFormData(prev => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index)
    }));
  };

  if (isEdit && loadingProduct) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/products">
          <Button variant="outline" size="icon" className="rounded-full"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-lg font-bold mb-4">Basic Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>English Name *</Label>
                <Input required value={formData.englishName} onChange={e => setFormData({...formData, englishName: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Bangla Name *</Label>
                <Input required value={formData.banglaName} onChange={e => setFormData({...formData, banglaName: e.target.value})} className="font-sans" />
              </div>
            </div>

            {!isEdit && (
              <div className="space-y-2">
                <Label>URL Slug * (kebab-case)</Label>
                <Input required value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} placeholder="e.g. sundarban-honey-500g" />
              </div>
            )}

            <div className="space-y-2">
              <Label>Short Description *</Label>
              <Textarea required value={formData.shortDescription} onChange={e => setFormData({...formData, shortDescription: e.target.value})} />
            </div>

            <div className="space-y-2">
              <Label>Full Description *</Label>
              <Textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="min-h-[150px]" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Price (৳) *</Label>
                <Input required type="number" min="0" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Discount Price (৳)</Label>
                <Input type="number" min="0" value={formData.discountPrice} onChange={e => setFormData({...formData, discountPrice: e.target.value})} placeholder="Optional" />
              </div>
              <div className="space-y-2">
                <Label>Stock *</Label>
                <Input required type="number" min="0" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} />
              </div>
            </div>
          </div>

          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-lg font-bold mb-4">Product Details</h2>
            
            <div className="space-y-2">
              <Label>Ingredients</Label>
              <Textarea value={formData.ingredients} onChange={e => setFormData({...formData, ingredients: e.target.value})} />
            </div>

            <div className="space-y-2">
              <Label>Usage Instructions</Label>
              <Textarea value={formData.usageInstructions} onChange={e => setFormData({...formData, usageInstructions: e.target.value})} />
            </div>
            
            <div className="space-y-2">
              <Label>Benefits</Label>
              <div className="flex gap-2">
                <Input value={benefit} onChange={e => setBenefit(e.target.value)} placeholder="Add a benefit..." onKeyDown={e => {if(e.key==='Enter'){e.preventDefault(); addBenefit()}}}/>
                <Button type="button" onClick={addBenefit} variant="secondary"><Plus className="w-4 h-4"/></Button>
              </div>
              {formData.benefits.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {formData.benefits.map((b, i) => (
                    <li key={i} className="flex justify-between items-center bg-secondary/50 px-3 py-2 rounded-lg">
                      <span className="text-sm">{b}</span>
                      <button type="button" onClick={() => removeArrayItem('benefits', i)} className="text-destructive"><X className="w-4 h-4"/></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-6">
            <h2 className="text-lg font-bold">Organization</h2>
            
            <div className="space-y-2">
              <Label>Category</Label>
              {!loadingCategories && (
                <Select value={formData.categoryId} onValueChange={(v) => setFormData({...formData, categoryId: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="null">None</SelectItem>
                    {categories?.map(c => (
                      <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            
            <div className="space-y-2">
              <Label>Weight / Size</Label>
              <Input value={formData.weight} onChange={e => setFormData({...formData, weight: e.target.value})} placeholder="e.g. 500g, 1kg" />
            </div>
            
            <div className="pt-4 space-y-4 border-t border-border">
              <div className="flex items-center space-x-2">
                <Checkbox id="active" checked={formData.active} onCheckedChange={(c) => setFormData({...formData, active: !!c})} />
                <label htmlFor="active" className="text-sm font-medium leading-none">Active (Visible to customers)</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="featured" checked={formData.featured} onCheckedChange={(c) => setFormData({...formData, featured: !!c})} />
                <label htmlFor="featured" className="text-sm font-medium leading-none">Featured Product</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="bestseller" checked={formData.bestSeller} onCheckedChange={(c) => setFormData({...formData, bestSeller: !!c})} />
                <label htmlFor="bestseller" className="text-sm font-medium leading-none">Mark as Best Seller</label>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-lg font-bold mb-4">Images</h2>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="Image URL..." onKeyDown={e => {if(e.key==='Enter'){e.preventDefault(); addImage()}}}/>
                <Button type="button" onClick={addImage} variant="secondary"><Plus className="w-4 h-4"/></Button>
              </div>
              {formData.images.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {formData.images.map((img, i) => (
                    <div key={i} className="relative aspect-square rounded-lg border border-border overflow-hidden group">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => removeArrayItem('images', i)} className="absolute top-1 right-1 bg-destructive text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-3 h-3"/>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <Button type="submit" disabled={isPending} className="w-full h-14 text-lg shadow-lg">
            {isPending && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
            {isEdit ? 'Update Product' : 'Save Product'}
          </Button>
        </div>
      </form>
    </AdminLayout>
  );
}
