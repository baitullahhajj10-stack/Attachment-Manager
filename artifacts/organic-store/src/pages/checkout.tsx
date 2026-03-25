import { useState } from "react";
import { useLocation } from "wouter";
import { useCart } from "@/contexts/CartContext";
import { useCreateOrder, useGetSettings } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  phone: z.string().min(11, "Valid phone number required"),
  address: z.string().min(5, "Full address is required"),
  area: z.enum(["dhaka", "outside"]),
  deliveryNote: z.string().optional(),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { data: settings } = useGetSettings();
  const { mutateAsync: createOrder, isPending } = useCreateOrder();
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      phone: "",
      address: "",
      area: "dhaka",
      deliveryNote: "",
    }
  });

  const area = form.watch("area");
  const deliveryCharge = area === "dhaka" 
    ? (settings?.deliveryChargeDhaka || 60) 
    : (settings?.deliveryChargeOutside || 120);
  
  const total = subtotal + deliveryCharge;

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="text-center max-w-md">
            <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
            <Link href="/shop"><Button className="w-full">Return to Shop</Button></Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const onSubmit = async (data: CheckoutForm) => {
    try {
      const order = await createOrder({
        data: {
          customerName: data.customerName,
          phone: data.phone,
          address: data.address,
          area: data.area,
          deliveryNote: data.deliveryNote,
          items: items.map(i => ({
            productId: i.productId,
            productSlug: i.productSlug,
            productName: i.productName,
            productBanglaName: i.productBanglaName,
            price: i.price,
            quantity: i.quantity,
            image: i.image
          })),
          subtotal,
          deliveryCharge,
          total,
          paymentMethod: "Cash on Delivery",
          discount: 0
        }
      });
      
      clearCart();
      toast({
        title: "Order Placed Successfully!",
        description: `Your order ID is #${order.orderId}`,
      });
      setLocation(`/order-confirmation/${order.orderId}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to place order. Please try again.",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12 flex-grow">
        <Link href="/cart" className="text-sm font-medium text-muted-foreground hover:text-primary flex items-center gap-1 w-fit mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to Cart
        </Link>
        
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">Checkout</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Form */}
          <div className="lg:col-span-7">
            <div className="bg-card rounded-3xl border border-border p-6 md:p-8 shadow-sm">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">1</span>
                Delivery Details
              </h2>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter your full name" className="h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="01XXX-XXXXXX" className="h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="area"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Area</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12">
                              <SelectValue placeholder="Select delivery area" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="dhaka">Inside Dhaka (৳{settings?.deliveryChargeDhaka || 60})</SelectItem>
                            <SelectItem value="outside">Outside Dhaka (৳{settings?.deliveryChargeOutside || 120})</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Delivery Address</FormLabel>
                        <FormControl>
                          <Textarea placeholder="House, Road, Area, Thana/Upazila, District" className="min-h-[100px] resize-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="deliveryNote"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Order Notes (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Any special instructions for delivery" className="h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="pt-6 border-t border-border mt-8">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">2</span>
                      Payment Method
                    </h2>
                    
                    <div className="border-2 border-primary bg-primary/5 rounded-xl p-4 flex items-center gap-3">
                      <CheckCircle2 className="text-primary w-6 h-6" />
                      <div>
                        <p className="font-bold text-foreground">Cash on Delivery</p>
                        <p className="text-sm text-muted-foreground">Pay with cash upon delivery.</p>
                      </div>
                    </div>
                  </div>

                  <Button type="submit" disabled={isPending} className="w-full h-14 text-lg rounded-xl shadow-lg mt-8">
                    {isPending ? (
                      <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing...</>
                    ) : (
                      `Confirm Order - ৳${total}`
                    )}
                  </Button>
                </form>
              </Form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-card rounded-3xl border border-border p-6 md:p-8 sticky top-28 shadow-md">
              <h3 className="text-xl font-bold text-foreground mb-6 pb-4 border-b border-border">Order Summary</h3>
              
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 mb-6">
                {items.map((item) => (
                  <div key={item.productId} className="flex gap-4">
                    <div className="w-16 h-16 rounded-lg bg-secondary shrink-0 border border-border overflow-hidden">
                      <img src={item.image || ''} alt={item.productName} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-grow flex flex-col justify-center">
                      <h4 className="font-bold text-sm line-clamp-1">{item.productName}</h4>
                      <p className="text-xs text-muted-foreground">{item.quantity} x ৳{item.price}</p>
                    </div>
                    <div className="font-bold text-sm flex items-center">
                      ৳{item.quantity * item.price}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="space-y-3 pt-6 border-t border-border">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-medium text-foreground">৳{subtotal}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Charge</span>
                  <span className="font-medium text-foreground">৳{deliveryCharge}</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center mt-6 pt-6 border-t border-border">
                <span className="text-xl font-bold">Total</span>
                <span className="text-2xl font-bold text-primary">৳{total}</span>
              </div>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
