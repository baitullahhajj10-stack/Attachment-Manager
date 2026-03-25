import { useLocation, useParams, Link } from "wouter";
import { useTrackOrder } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, ArrowRight, Package, Truck, Phone } from "lucide-react";
import { format } from "date-fns";

export default function OrderConfirmation() {
  const { orderId } = useParams<{ orderId: string }>();
  const { data: order, isLoading } = useTrackOrder(orderId);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-16 flex-grow flex items-center justify-center">
        {isLoading ? (
          <div className="w-full max-w-2xl bg-card p-8 rounded-3xl border border-border text-center space-y-6">
            <Skeleton className="w-24 h-24 rounded-full mx-auto" />
            <Skeleton className="h-10 w-3/4 mx-auto" />
            <Skeleton className="h-6 w-1/2 mx-auto" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : !order ? (
          <div className="text-center py-24">
            <h1 className="text-3xl font-bold mb-4">Order Not Found</h1>
            <Link href="/shop"><Button>Back to Shop</Button></Link>
          </div>
        ) : (
          <div className="w-full max-w-2xl bg-card p-8 md:p-12 rounded-3xl border border-border shadow-xl text-center">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 relative">
              <div className="absolute inset-0 bg-green-400 animate-ping rounded-full opacity-20" />
              <CheckCircle2 className="w-12 h-12 text-green-600 relative z-10" />
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Order Confirmed!</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Thank you, <span className="font-bold text-foreground">{order.customerName}</span>. Your order has been placed successfully and is currently being processed.
            </p>
            
            <div className="bg-secondary/50 rounded-2xl p-6 text-left mb-8 border border-border">
              <div className="grid grid-cols-2 gap-4 mb-6 pb-6 border-b border-border/50">
                <div>
                  <p className="text-sm text-muted-foreground">Order ID</p>
                  <p className="font-bold text-lg text-primary">#{order.orderId}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-bold text-lg">{format(new Date(order.createdAt), 'MMM dd, yyyy')}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Method</p>
                  <p className="font-bold text-lg">{order.paymentMethod}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="font-bold text-lg text-primary">৳{order.total}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Truck className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-bold text-sm text-foreground">Delivery Address</p>
                    <p className="text-muted-foreground text-sm">{order.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-bold text-sm text-foreground">Contact Number</p>
                    <p className="text-muted-foreground text-sm">{order.phone}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/shop">
                <Button variant="outline" className="w-full sm:w-auto h-12 px-8 rounded-xl border-2">Continue Shopping</Button>
              </Link>
              <Link href={`/track-order?id=${order.orderId}`}>
                <Button className="w-full sm:w-auto h-12 px-8 rounded-xl shadow-lg">
                  Track Order <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
