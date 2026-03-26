import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { useTrackOrder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, CheckCircle, Truck, Clock, XCircle, Search } from "lucide-react";
import { format } from "date-fns";

const statusConfig: Record<string, { label: string; color: string; bangla: string; icon: React.ElementType }> = {
  pending: { label: "Pending", bangla: "পেন্ডিং", color: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: Clock },
  confirmed: { label: "Confirmed", bangla: "নিশ্চিত", color: "bg-blue-100 text-blue-800 border-blue-200", icon: CheckCircle },
  processing: { label: "Processing", bangla: "প্রক্রিয়াধীন", color: "bg-purple-100 text-purple-800 border-purple-200", icon: Package },
  shipped: { label: "Shipped", bangla: "পাঠানো হয়েছে", color: "bg-orange-100 text-orange-800 border-orange-200", icon: Truck },
  delivered: { label: "Delivered", bangla: "ডেলিভারি হয়েছে", color: "bg-green-100 text-green-800 border-green-200", icon: CheckCircle },
  cancelled: { label: "Cancelled", bangla: "বাতিল", color: "bg-red-100 text-red-800 border-red-200", icon: XCircle },
};

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [search, setSearch] = useState("");

  const { data: order, isLoading, error } = useTrackOrder(
    search,
    { query: { enabled: !!search, retry: false } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = orderId
      .trim()
      .replace(/[\r\n\s]+/g, "")
      .replace(/^#+/, "")
      .toUpperCase();
    setSearch(normalized);
  };

  const status = order ? statusConfig[order.orderStatus] : null;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <section className="bg-gradient-to-br from-primary/10 to-accent/10 py-16">
          <div className="container mx-auto px-4 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h1 className="text-4xl font-bold mb-4"><span className="bangla">অর্ডার ট্র্যাক করুন</span></h1>
              <p className="text-xl text-muted-foreground">Track Your Order</p>
            </motion.div>
          </div>
        </section>

        <section className="py-16 container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <Card className="mb-8">
              <CardContent className="p-6">
                <form onSubmit={handleSearch} className="flex gap-3">
                  <div className="flex-1">
                    <Label htmlFor="orderId" className="sr-only">Order ID</Label>
                    <Input
                      id="orderId"
                      value={orderId}
                      onChange={e => setOrderId(e.target.value)}
                      placeholder="Enter your Order ID (e.g. ORD-XXXXX-XXXX)"
                      className="h-12"
                    />
                  </div>
                  <Button type="submit" className="h-12 px-6 gap-2">
                    <Search className="w-4 h-4" />
                    Track
                  </Button>
                </form>
              </CardContent>
            </Card>

            {isLoading && search && (
              <div className="text-center py-8 text-muted-foreground">Searching for your order...</div>
            )}

            {error && search && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-6 text-center">
                  <XCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                  <h3 className="font-semibold text-red-800 mb-1">Order Not Found</h3>
                  <p className="text-red-600 text-sm">No order found with ID "{search}". Please check your order ID and try again.</p>
                </CardContent>
              </Card>
            )}

            {order && status && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <CardTitle>Order #{order.orderId}</CardTitle>
                      <Badge className={`${status.color} border bangla`}>
                        {status.bangla}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Placed on {format(new Date(order.createdAt), "dd MMM yyyy, hh:mm a")}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Status Timeline */}
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                      {["pending", "confirmed", "processing", "shipped", "delivered"].map((s, i) => {
                        const statuses = ["pending", "confirmed", "processing", "shipped", "delivered"];
                        const currentIdx = statuses.indexOf(order.orderStatus);
                        const thisIdx = statuses.indexOf(s);
                        const done = thisIdx <= currentIdx && order.orderStatus !== "cancelled";
                        const current = s === order.orderStatus;
                        const cfg = statusConfig[s];
                        const Icon = cfg.icon;
                        return (
                          <div key={s} className="text-center">
                            <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center mb-1 ${done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"} ${current ? "ring-2 ring-primary ring-offset-2" : ""}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <p className={`text-xs bangla ${done ? "text-primary font-medium" : "text-muted-foreground"}`}>{cfg.bangla}</p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Customer Info */}
                    <div>
                      <h3 className="font-semibold mb-3">Delivery Information</h3>
                      <div className="bg-muted/30 rounded-lg p-4 space-y-2 text-sm">
                        <p><span className="text-muted-foreground">Name:</span> {order.customerName}</p>
                        <p><span className="text-muted-foreground">Phone:</span> {order.phone}</p>
                        <p><span className="text-muted-foreground">Address:</span> {order.address}, {order.area}</p>
                      </div>
                    </div>

                    {/* Items */}
                    <div>
                      <h3 className="font-semibold mb-3">Order Items</h3>
                      <div className="space-y-2">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex justify-between items-center py-2 border-b last:border-0">
                            <span className="bangla text-sm">{item.productBanglaName} × {item.quantity}</span>
                            <span className="font-medium">৳{(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Total */}
                    <div className="bg-primary/5 rounded-lg p-4 space-y-2 text-sm">
                      <div className="flex justify-between"><span>Subtotal</span><span>৳{order.subtotal.toLocaleString()}</span></div>
                      <div className="flex justify-between"><span>Delivery</span><span>৳{order.deliveryCharge.toLocaleString()}</span></div>
                      {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-৳{order.discount.toLocaleString()}</span></div>}
                      <div className="flex justify-between font-bold text-lg border-t pt-2"><span>Total</span><span>৳{order.total.toLocaleString()}</span></div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {!search && (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p>Enter your Order ID to track your order status</p>
                <p className="text-sm mt-2">You can find your Order ID in the confirmation message or email</p>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
