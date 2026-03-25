import { useEffect, useRef, useState, useCallback } from "react";
import { useLocation, useParams } from "wouter";
import { useCreateProduct, useUpdateProduct, useGetProduct, useListCategories } from "@workspace/api-client-react";
import { useUpload } from "@workspace/object-storage-web";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Plus, X, Upload, Image as ImageIcon, AlertCircle } from "lucide-react";
import { Link } from "wouter";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

interface UploadingFile {
  id: string;
  name: string;
  previewUrl: string;
  progress: number;
  error?: string;
  done: boolean;
}

export default function AdminProductForm() {
  const { slug } = useParams<{ slug: string }>();
  const isEdit = !!slug;
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const [benefit, setBenefit] = useState("");
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);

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

  const { uploadFile } = useUpload();

  const handleFilesSelected = useCallback(async (files: FileList) => {
    const validFiles: File[] = [];
    const errors: string[] = [];

    for (const file of Array.from(files)) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        errors.push(`"${file.name}" is not a supported image type (JPEG, PNG, WebP, GIF only).`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        errors.push(`"${file.name}" exceeds the 5 MB size limit.`);
        continue;
      }
      validFiles.push(file);
    }

    if (errors.length > 0) {
      toast({
        variant: "destructive",
        title: "Some files were skipped",
        description: errors.join(" "),
      });
    }

    if (validFiles.length === 0) return;

    const newEntries: UploadingFile[] = validFiles.map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      name: file.name,
      previewUrl: URL.createObjectURL(file),
      progress: 0,
      done: false,
    }));

    setUploadingFiles((prev) => [...prev, ...newEntries]);

    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i];
      const entry = newEntries[i];

      setUploadingFiles((prev) =>
        prev.map((f) => (f.id === entry.id ? { ...f, progress: 10 } : f))
      );

      try {
        const result = await uploadFile(file);
        if (!result) throw new Error("Upload returned no result");

        const serveUrl = `/api/storage${result.objectPath}`;

        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, serveUrl],
        }));

        setUploadingFiles((prev) =>
          prev.map((f) =>
            f.id === entry.id ? { ...f, progress: 100, done: true } : f
          )
        );

        // Clean up from in-progress list after brief delay
        setTimeout(() => {
          setUploadingFiles((prev) => prev.filter((f) => f.id !== entry.id));
          URL.revokeObjectURL(entry.previewUrl);
        }, 1200);
      } catch (err: any) {
        setUploadingFiles((prev) =>
          prev.map((f) =>
            f.id === entry.id
              ? { ...f, error: err.message || "Upload failed", done: true }
              : f
          )
        );
        toast({
          variant: "destructive",
          title: `Failed to upload "${file.name}"`,
          description: err.message,
        });
      }
    }

    // Reset file input so same files can be re-selected if needed
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [uploadFile, toast]);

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

  const addBenefit = () => {
    if (benefit) {
      setFormData(prev => ({ ...prev, benefits: [...prev.benefits, benefit] }));
      setBenefit("");
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const dismissUploadError = (id: string) => {
    setUploadingFiles(prev => prev.filter(f => f.id !== id));
  };

  const removeArrayItem = (key: 'benefits', index: number) => {
    setFormData(prev => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index)
    }));
  };

  const hasActiveUploads = uploadingFiles.some(f => !f.done);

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

          {/* Image Upload */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-lg font-bold">Product Images</h2>
            <p className="text-xs text-muted-foreground">JPEG, PNG, WebP or GIF · Max 5 MB per image</p>

            {/* Upload Button */}
            <div
              className="border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files.length > 0) handleFilesSelected(e.dataTransfer.files);
              }}
            >
              <Upload className="w-8 h-8 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">Click or drag to upload</p>
              <p className="text-xs text-muted-foreground">Multiple images allowed</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleFilesSelected(e.target.files);
                  }
                }}
              />
            </div>

            {/* In-progress uploads */}
            {uploadingFiles.length > 0 && (
              <div className="space-y-2">
                {uploadingFiles.map((f) => (
                  <div key={f.id} className="flex items-center gap-3 bg-secondary/40 rounded-xl p-3">
                    {/* Preview */}
                    <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-secondary border border-border">
                      <img src={f.previewUrl} alt={f.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate text-foreground">{f.name}</p>
                      {f.error ? (
                        <div className="flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3 text-destructive flex-shrink-0" />
                          <p className="text-xs text-destructive truncate">{f.error}</p>
                        </div>
                      ) : f.done ? (
                        <p className="text-xs text-green-600 mt-1">Uploaded ✓</p>
                      ) : (
                        <div className="mt-1.5">
                          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all duration-300"
                              style={{ width: `${f.progress}%` }}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">Uploading…</p>
                        </div>
                      )}
                    </div>
                    {(f.error || f.done) && (
                      <button
                        type="button"
                        onClick={() => dismissUploadError(f.id)}
                        className="flex-shrink-0 text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Saved Images Grid */}
            {formData.images.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {formData.images.map((img, i) => (
                  <div key={i} className="relative aspect-square rounded-xl border border-border overflow-hidden group bg-secondary/30">
                    {img ? (
                      <img
                        src={img}
                        alt={`Product image ${i + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-6 h-6 text-muted-foreground" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-1.5 right-1.5 bg-destructive text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    {i === 0 && (
                      <span className="absolute bottom-1.5 left-1.5 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded-md">
                        Main
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {formData.images.length === 0 && uploadingFiles.length === 0 && (
              <p className="text-center text-xs text-muted-foreground py-2">No images yet</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isPending || hasActiveUploads}
            className="w-full h-14 text-lg shadow-lg"
          >
            {isPending && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
            {hasActiveUploads ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Uploading images…
              </>
            ) : isEdit ? 'Update Product' : 'Save Product'}
          </Button>
        </div>
      </form>
    </AdminLayout>
  );
}
