import { Link } from "wouter";
import { useCart } from "@/contexts/CartContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import { useGetSettings } from "@workspace/api-client-react";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Cart() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();
  const { data: settings } = useGetSettings();
  const [area, setArea] = useState<"dhaka" | "outside">("dhaka");
  
  const deliveryCharge = area === "dhaka" 
    ? (settings?.deliveryChargeDhaka || 60) 
    : (settings?.deliveryChargeOutside || 120);
    
  const total = subtotal + deliveryCharge;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12 flex-grow">
        <h1 className="text-4xl font-bold text-foreground mb-8">Your Cart</h1>
        
        {items.length === 0 ? (
          <div className="text-center py-24 bg-card rounded-3xl border border-border shadow-sm">
            <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-12 h-12 text-primary" />
            </div>
            <h2 className="text-3xl font-bold text-foreground mb-4">Your cart is empty</h2>
            <p className="text-muted-foreground mb-8 text-lg">Looks like you haven't added any organic goodness yet.</p>
            <Link href="/shop">
              <Button size="lg" className="h-14 px-8 text-lg rounded-xl shadow-lg">Start Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-card rounded-2xl border border-border overflow-hidden">
                <div className="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-border bg-secondary/50 text-sm font-bold text-muted-foreground uppercase tracking-wider">
                  <div className="col-span-6">Product</div>
                  <div className="col-span-3 text-center">Quantity</div>
                  <div className="col-span-2 text-right">Total</div>
                  <div className="col-span-1"></div>
                </div>
                
                <div className="divide-y divide-border">
                  {items.map((item) => (
                    <div key={item.productId} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 items-center">
                      <div className="col-span-1 md:col-span-6 flex items-center gap-4">
                        <div className="w-20 h-20 rounded-xl bg-secondary overflow-hidden shrink-0 border border-border">
                          <img src={item.image || ''} alt={item.productName} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <Link href={`/product/${item.productSlug}`} className="font-bold text-lg text-foreground hover:text-primary transition-colors line-clamp-1">
                            {item.productName}
                          </Link>
                          <p className="text-sm text-muted-foreground font-sans">{item.productBanglaName}</p>
                          <p className="text-primary font-bold mt-1">৳{item.price}</p>
                        </div>
                      </div>
                      
                      <div className="col-span-1 md:col-span-3 flex items-center justify-start md:justify-center">
                        <div className="flex items-center bg-secondary rounded-lg border border-border overflow-hidden">
                          <button 
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="w-10 h-10 flex items-center justify-center hover:bg-background transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-12 text-center font-bold">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="w-10 h-10 flex items-center justify-center hover:bg-background transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="col-span-1 md:col-span-2 text-left md:text-right">
                        <span className="md:hidden text-muted-foreground text-sm mr-2">Total:</span>
                        <span className="font-bold text-lg text-foreground">৳{item.price * item.quantity}</span>
                      </div>
                      
                      <div className="col-span-1 md:col-span-1 text-right">
                        <button 
                          onClick={() => removeItem(item.productId)}
                          className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="lg:col-span-1">
              <div className="bg-card rounded-2xl border border-border p-6 md:p-8 sticky top-28 shadow-lg">
                <h3 className="text-2xl font-bold text-foreground mb-6 pb-4 border-b border-border">Order Summary</h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-foreground">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-bold">৳{subtotal}</span>
                  </div>
                  
                  <div className="space-y-3 pt-4 border-t border-border">
                    <label className="text-sm font-semibold text-foreground block">Select Delivery Area</label>
                    <Select value={area} onValueChange={(v: "dhaka"|"outside") => setArea(v)}>
                      <SelectTrigger className="w-full h-12 bg-secondary border-none">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dhaka">Inside Dhaka (৳{settings?.deliveryChargeDhaka || 60})</SelectItem>
                        <SelectItem value="outside">Outside Dhaka (৳{settings?.deliveryChargeOutside || 120})</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex justify-between text-foreground items-center pt-2">
                    <span className="text-muted-foreground">Delivery Charge</span>
                    <span className="font-bold">৳{deliveryCharge}</span>
                  </div>
                </div>
                
                <div className="flex justify-between items-center py-6 border-y border-border mb-8">
                  <span className="text-xl font-bold text-foreground">Total</span>
                  <span className="text-3xl font-bold text-primary">৳{total}</span>
                </div>
                
                <Link href="/checkout">
                  <Button size="lg" className="w-full h-14 text-lg rounded-xl shadow-lg shadow-primary/25">
                    Proceed to Checkout <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                
                <div className="mt-6 text-center text-sm text-muted-foreground">
                  Secure checkout with Cash on Delivery available across Bangladesh.
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
