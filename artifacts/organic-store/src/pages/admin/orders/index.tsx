import { useState } from "react";
import { useListOrders, useUpdateOrderStatus } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminOrders() {
  const searchParams = new URLSearchParams(window.location.search);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [status, setStatus] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  
  const { toast } = useToast();
  
  const { data, isLoading, refetch } = useListOrders({ 
    search: search || undefined,
    status: status !== "all" ? status : undefined,
    page, 
    limit: 15 
  });

  const updateStatusMutation = useUpdateOrderStatus({
    mutation: {
      onSuccess: () => {
        toast({ title: "Order status updated" });
        refetch();
        setSelectedOrder(null);
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Update failed", description: err.message });
      }
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    refetch();
  };

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'pending': return 'bg-orange-100 text-orange-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-purple-100 text-purple-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground mt-1">Manage and track customer orders.</p>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden mb-8">
        <div className="p-4 border-b border-border bg-secondary/20 flex flex-col sm:flex-row gap-4">
          <form onSubmit={handleSearch} className="relative max-w-sm flex-grow">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Search ID, phone or name..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 bg-background"
            />
          </form>
          <div className="w-full sm:w-48">
            <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); refetch(); }}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium text-primary">#{order.orderId}</TableCell>
                    <TableCell>{format(new Date(order.createdAt), 'MMM dd, yyyy HH:mm')}</TableCell>
                    <TableCell>
                      <p className="font-bold">{order.customerName}</p>
                      <p className="text-sm text-muted-foreground">{order.phone}</p>
                    </TableCell>
                    <TableCell className="font-bold">৳{order.total}</TableCell>
                    <TableCell>
                      <Badge className={`${getStatusColor(order.orderStatus)} border-none shadow-none`}>
                        {order.orderStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedOrder(order)}>
                        <Eye className="w-4 h-4 mr-2" /> View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {data?.orders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                      No orders found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {data && data.totalPages > 1 && (
          <div className="p-4 border-t border-border flex justify-end gap-2 bg-secondary/20">
            <Button variant="outline" disabled={page === 1} onClick={() => { setPage(p => p - 1); refetch(); }}>Previous</Button>
            <div className="flex items-center px-4 text-sm font-medium">Page {page} of {data.totalPages}</div>
            <Button variant="outline" disabled={page === data.totalPages} onClick={() => { setPage(p => p + 1); refetch(); }}>Next</Button>
          </div>
        )}
      </div>

      {selectedOrder && (
        <Dialog open={!!selectedOrder} onOpenChange={(o) => !o && setSelectedOrder(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">Order #{selectedOrder.orderId}</DialogTitle>
            </DialogHeader>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <div className="space-y-6">
                <div className="bg-secondary/30 p-4 rounded-xl border border-border">
                  <h3 className="font-bold text-lg mb-3">Customer Details</h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-muted-foreground">Name:</span> {selectedOrder.customerName}</p>
                    <p><span className="text-muted-foreground">Phone:</span> {selectedOrder.phone}</p>
                    <p><span className="text-muted-foreground">Area:</span> {selectedOrder.area}</p>
                    <p><span className="text-muted-foreground">Address:</span> {selectedOrder.address}</p>
                    {selectedOrder.deliveryNote && (
                      <p><span className="text-muted-foreground">Note:</span> {selectedOrder.deliveryNote}</p>
                    )}
                  </div>
                </div>

                <div className="bg-secondary/30 p-4 rounded-xl border border-border">
                  <h3 className="font-bold text-lg mb-3">Order Status</h3>
                  <div className="space-y-4">
                    <Select 
                      defaultValue={selectedOrder.orderStatus} 
                      onValueChange={(v: any) => {
                        updateStatusMutation.mutate({ id: selectedOrder.id, data: { orderStatus: v } });
                      }}
                    >
                      <SelectTrigger className="bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div>
                <div className="bg-card p-4 rounded-xl border border-border h-full">
                  <h3 className="font-bold text-lg mb-4 pb-2 border-b border-border">Order Items</h3>
                  <div className="space-y-4 mb-6">
                    {selectedOrder.items.map((item: any, i: number) => (
                      <div key={i} className="flex justify-between items-center">
                        <div className="flex gap-3">
                          {item.image ? (
                            <img src={item.image} alt={item.productName} className="w-12 h-12 rounded bg-secondary object-cover" />
                          ) : (
                            <div className="w-12 h-12 rounded bg-secondary" />
                          )}
                          <div>
                            <p className="font-bold text-sm line-clamp-1">{item.productName}</p>
                            <p className="text-xs text-muted-foreground">{item.quantity} x ৳{item.price}</p>
                          </div>
                        </div>
                        <span className="font-bold">৳{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="space-y-2 pt-4 border-t border-border text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>৳{selectedOrder.subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Delivery</span>
                      <span>৳{selectedOrder.deliveryCharge}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-border font-bold text-lg text-primary">
                      <span>Total</span>
                      <span>৳{selectedOrder.total}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </AdminLayout>
  );
}
