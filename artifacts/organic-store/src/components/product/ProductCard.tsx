import { Link } from "wouter";
import { ShoppingBag, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@workspace/api-client-react";

interface ProductCardProps {
  product: Product;
  whatsappNumber?: string;
}

export function ProductCard({ product, whatsappNumber }: ProductCardProps) {
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to detail page
    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.englishName,
      productBanglaName: product.banglaName,
      price: product.discountPrice || product.price,
      quantity: 1,
      image: product.images[0]
    });
    toast({
      title: "Added to Cart",
      description: `${product.englishName} added to your cart.`,
    });
  };

  const handleWhatsAppOrder = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!whatsappNumber) return;
    const msg = encodeURIComponent(`Hi, I would like to order: ${product.englishName} (${product.banglaName}) - ৳${product.discountPrice || product.price}`);
    window.open(`https://wa.me/${whatsappNumber}?text=${msg}`, '_blank');
  };

  const price = product.discountPrice || product.price;
  const hasDiscount = !!product.discountPrice && product.discountPrice < product.price;
  const image = product.images?.[0] || `https://placehold.co/400x400/e8f5e9/2d6a4f?text=${encodeURIComponent(product.englishName)}`;

  return (
    <Link href={`/product/${product.slug}`}>
      <div className="group bg-card rounded-2xl border border-border overflow-hidden hover:shadow-xl hover:border-primary/20 transition-all duration-300 h-full flex flex-col">
        <div className="relative aspect-square overflow-hidden bg-secondary/30">
          <img 
            src={image} 
            alt={product.englishName} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {hasDiscount && (
              <Badge variant="destructive" className="shadow-md no-default-active-elevate">
                Sale
              </Badge>
            )}
            {product.bestSeller && (
              <Badge className="bg-accent text-accent-foreground border-none shadow-md no-default-active-elevate">
                Best Seller
              </Badge>
            )}
          </div>
          {!product.stock && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
              <span className="bg-background text-foreground px-4 py-2 rounded-lg font-bold">Out of Stock</span>
            </div>
          )}
        </div>

        <div className="p-5 flex flex-col flex-grow">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{product.categoryName}</span>
            <span className="text-xs font-semibold text-primary">{product.weight}</span>
          </div>
          
          <h3 className="font-bold text-lg text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {product.englishName}
          </h3>
          <p className="text-sm font-medium text-muted-foreground font-sans line-clamp-1 mb-3">
            {product.banglaName}
          </p>
          
          <div className="mt-auto pt-4 flex items-end justify-between">
            <div className="flex flex-col">
              {hasDiscount && (
                <span className="text-sm text-muted-foreground line-through">৳{product.price}</span>
              )}
              <span className="text-xl font-bold text-primary">৳{price}</span>
            </div>
            
            {product.stock > 0 && (
              <div className="flex gap-2">
                {whatsappNumber && (
                  <Button 
                    size="icon" 
                    variant="outline" 
                    className="rounded-full border-green-500 text-green-600 hover:bg-green-50 hover:text-green-700 h-10 w-10"
                    onClick={handleWhatsAppOrder}
                    title="Order via WhatsApp"
                  >
                    <MessageCircle className="w-5 h-5" />
                  </Button>
                )}
                <Button 
                  size="icon" 
                  className="rounded-full h-10 w-10 shadow-md hover:shadow-lg"
                  onClick={handleAddToCart}
                  title="Add to Cart"
                >
                  <ShoppingBag className="w-5 h-5" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
