import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetProduct, useListProducts, useGetSettings } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Minus, Plus, ShoppingBag, MessageCircle, ArrowLeft, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  
  const { data: product, isLoading } = useGetProduct(slug);
  const { data: settings } = useGetSettings();
  const { data: relatedProducts } = useListProducts({ 
    category: product?.categoryName || undefined, 
    limit: 4 
  }, { query: { enabled: !!product } });
  
  const { addItem } = useCart();
  const { toast } = useToast();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <Skeleton className="aspect-square rounded-2xl" />
            <div className="space-y-6">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-3xl font-bold mb-4">Product Not Found</h1>
          <Link href="/shop"><Button>Back to Shop</Button></Link>
        </div>
        <Footer />
      </div>
    );
  }

  const price = product.discountPrice || product.price;
  const images = product.images?.length ? product.images : [`https://placehold.co/800x800/e8f5e9/2d6a4f?text=${encodeURIComponent(product.englishName)}`];

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.englishName,
      productBanglaName: product.banglaName,
      price,
      quantity,
      image: images[0]
    });
    toast({
      title: "Added to Cart",
      description: `${quantity}x ${product.englishName} added to your cart.`,
    });
  };

  const handleWhatsAppOrder = () => {
    if (!settings?.whatsapp) return;
    const msg = encodeURIComponent(`Hi, I would like to order:\n${quantity}x ${product.englishName} (${product.banglaName})\nPrice: ৳${price * quantity}\nPlease let me know the delivery details.`);
    window.open(`https://wa.me/${settings.whatsapp}?text=${msg}`, '_blank');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <div className="bg-card border-b border-border py-4">
        <div className="container mx-auto px-4">
          <Link href="/shop" className="text-sm font-medium text-muted-foreground hover:text-primary flex items-center gap-1 w-fit">
            <ArrowLeft className="w-4 h-4" /> Back to Shop
          </Link>
        </div>
      </div>

      <main className="container mx-auto px-4 py-12 flex-grow">
        <div className="bg-card rounded-3xl p-6 md:p-12 shadow-sm border border-border mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="aspect-square rounded-2xl overflow-hidden border border-border bg-secondary/50">
                <img 
                  src={images[activeImage]} 
                  alt={product.englishName} 
                  className="w-full h-full object-cover"
                />
              </div>
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-4">
                  {images.map((img, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-primary' : 'border-transparent hover:border-primary/50'}`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="flex flex-col">
              <div className="flex gap-2 mb-4">
                {product.categoryName && <Badge variant="secondary">{product.categoryName}</Badge>}
                {product.bestSeller && <Badge className="bg-accent text-accent-foreground border-none">Best Seller</Badge>}
              </div>
              
              <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-2">{product.englishName}</h1>
              <h2 className="text-xl md:text-2xl font-medium text-muted-foreground font-sans mb-6">{product.banglaName}</h2>
              
              <div className="flex items-end gap-4 mb-6 pb-6 border-b border-border">
                <span className="text-4xl font-bold text-primary">৳{price}</span>
                {product.discountPrice && product.discountPrice < product.price && (
                  <span className="text-xl text-muted-foreground line-through mb-1">৳{product.price}</span>
                )}
                {product.weight && (
                  <span className="text-sm font-medium text-muted-foreground bg-secondary px-3 py-1 rounded-full mb-1 ml-auto">
                    {product.weight}
                  </span>
                )}
              </div>

              <p className="text-lg text-foreground/80 mb-8 leading-relaxed">
                {product.shortDescription}
              </p>

              {product.stock > 0 ? (
                <div className="space-y-6 mb-8 p-6 bg-secondary/30 rounded-2xl border border-border">
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-foreground">Quantity:</span>
                    <div className="flex items-center bg-background rounded-lg border border-border overflow-hidden">
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-10 h-10 flex items-center justify-center hover:bg-secondary transition-colors text-foreground"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-12 text-center font-bold text-foreground">{quantity}</span>
                      <button 
                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                        className="w-10 h-10 flex items-center justify-center hover:bg-secondary transition-colors text-foreground"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-sm text-muted-foreground">({product.stock} available)</span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button size="lg" className="flex-1 h-14 text-lg rounded-xl shadow-lg" onClick={handleAddToCart}>
                      <ShoppingBag className="w-5 h-5 mr-2" /> Add to Cart
                    </Button>
                    <Link href="/checkout" onClick={() => {
                      addItem({
                        productId: product.id,
                        productSlug: product.slug,
                        productName: product.englishName,
                        productBanglaName: product.banglaName,
                        price,
                        quantity,
                        image: images[0]
                      });
                    }} className="flex-1">
                      <Button size="lg" className="w-full h-14 text-lg rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 border-none shadow-lg">
                        Buy Now
                      </Button>
                    </Link>
                  </div>
                  
                  {settings?.whatsapp && (
                    <Button size="lg" variant="outline" className="w-full h-14 text-lg rounded-xl border-green-500 text-green-600 hover:bg-green-50 hover:text-green-700" onClick={handleWhatsAppOrder}>
                      <MessageCircle className="w-5 h-5 mr-2" /> Order via WhatsApp
                    </Button>
                  )}
                </div>
              ) : (
                <div className="p-6 bg-destructive/10 border border-destructive/20 rounded-2xl mb-8">
                  <h3 className="text-xl font-bold text-destructive mb-2">Out of Stock</h3>
                  <p className="text-destructive/80">This product is currently unavailable. Please check back later.</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-auto">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">100% Organic</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                  <Truck className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">Fast Delivery</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                  <RotateCcw className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">Easy Returns</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="bg-card rounded-3xl p-6 md:p-12 shadow-sm border border-border mb-24">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="w-full justify-start h-auto p-1 bg-secondary rounded-xl mb-8 overflow-x-auto flex-nowrap">
              <TabsTrigger value="description" className="text-lg py-3 px-6 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">Description</TabsTrigger>
              {product.benefits?.length > 0 && <TabsTrigger value="benefits" className="text-lg py-3 px-6 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">Benefits</TabsTrigger>}
              {product.ingredients && <TabsTrigger value="ingredients" className="text-lg py-3 px-6 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">Ingredients</TabsTrigger>}
              {product.usageInstructions && <TabsTrigger value="usage" className="text-lg py-3 px-6 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">How to Use</TabsTrigger>}
            </TabsList>
            <div className="prose prose-lg max-w-none text-foreground/80">
              <TabsContent value="description" className="mt-0">
                <div className="whitespace-pre-wrap">{product.description}</div>
              </TabsContent>
              {product.benefits?.length > 0 && (
                <TabsContent value="benefits" className="mt-0">
                  <ul className="space-y-2">
                    {product.benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                          <div className="w-2 h-2 rounded-full bg-primary" />
                        </div>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </TabsContent>
              )}
              {product.ingredients && (
                <TabsContent value="ingredients" className="mt-0">
                  <div className="whitespace-pre-wrap">{product.ingredients}</div>
                </TabsContent>
              )}
              {product.usageInstructions && (
                <TabsContent value="usage" className="mt-0">
                  <div className="whitespace-pre-wrap">{product.usageInstructions}</div>
                </TabsContent>
              )}
            </div>
          </Tabs>
        </div>

        {/* Related Products */}
        {relatedProducts && relatedProducts.products.length > 1 && (
          <section className="mb-24">
            <h2 className="text-3xl font-bold text-foreground mb-8">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.products.filter(p => p.id !== product.id).slice(0, 4).map(rp => (
                <ProductCard key={rp.id} product={rp} whatsappNumber={settings?.whatsapp} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
