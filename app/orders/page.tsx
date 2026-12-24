"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, doc, onSnapshot, orderBy, query, updateDoc, where } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { useRole } from "@/hooks/useRole";
import { getLocalOrders, updateLocalOrderStatus } from "@/lib/localDemoStore";
import { Order, OrderStatus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Package, ArrowRight, Clock } from "lucide-react";

const STATUS_BADGE_CLASS: Record<OrderStatus, string> = {
  pending: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  confirmed: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
  processing: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
  delivered: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  cancelled: "bg-destructive/15 text-destructive border-destructive/30",
};

export default function OrdersPage() {
  const { user, isManager, loading: authLoading } = useRole();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const localOrders = getLocalOrders();

    if (!isFirebaseConfigured || !user) {
      setOrders(localOrders);
      setLoading(false);
      return;
    }

    const q = isManager
      ? query(collection(db, "orders"), orderBy("createdAt", "desc"))
      : query(
          collection(db, "orders"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc")
        );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetched: Order[] = [];
        snapshot.forEach((docSnap) => {
          fetched.push({ id: docSnap.id, ...docSnap.data() } as Order);
        });
        const merged = [...fetched];
        localOrders.forEach((localOrder) => {
          if (!merged.some((o) => o.id === localOrder.id)) {
            merged.push(localOrder);
          }
        });
        setOrders(merged.sort((a, b) => b.createdAt - a.createdAt));
        setLoading(false);
      },
      () => {
        setOrders(localOrders);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, isManager]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    updateLocalOrderStatus(orderId, nextStatus);
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, orderStatus: nextStatus } : order))
    );

    if (isFirebaseConfigured && isManager) {
      try {
        await updateDoc(doc(db, "orders", orderId), { orderStatus: nextStatus });
        toast({ title: "Status Updated", description: `Order moved to ${nextStatus}.` });
      } catch {
        toast({
          title: "Update Failed",
          description: "Could not sync status update to Firestore.",
          variant: "destructive",
        });
      }
    } else {
      toast({ title: "Status Updated", description: `Order marked ${nextStatus}.` });
    }
  };

  if (authLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-12 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <span className="text-xs font-bold text-primary uppercase tracking-widest">
            Order Tracking
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mt-1">
            {isManager ? "Orders Dashboard" : "My Orders"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isManager
              ? "Review customer orders and update fulfillment status."
              : "Track your recent VerveTech accessory orders."}
          </p>
        </div>
        <Link href="/shop">
          <Button variant="outline" className="rounded-full">
            Browse Accessories
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center border border-dashed border-border">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-bold mb-2">No orders recorded yet</h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            Orders placed through the checkout flow will appear here with itemized tracking and status.
          </p>
          <Link href="/shop">
            <Button className="rounded-full px-8">Explore Store</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="glass-card rounded-2xl p-6 border border-border/70 space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/60">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs bg-muted px-2.5 py-1 rounded-md text-foreground">
                      #{order.id.slice(0, 8)}
                    </span>
                    <Badge
                      variant="outline"
                      className={`capitalize rounded-full ${STATUS_BADGE_CLASS[order.orderStatus]}`}
                    >
                      {order.orderStatus}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1.5 pt-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{new Date(order.createdAt).toLocaleString()}</span>
                    <span>•</span>
                    <span>{order.customerName}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">Order Total</div>
                    <div className="text-xl font-bold text-primary">₹{order.totalAmount}</div>
                  </div>
                  {isManager && (
                    <Select
                      value={order.orderStatus}
                      onValueChange={(val) => handleStatusChange(order.id, val as OrderStatus)}
                    >
                      <SelectTrigger className="w-[150px] rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {order.items.map((item) => (
                  <div
                    key={`${order.id}-${item.productId}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/50"
                  >
                    <img
                      src={item.imageUrl || "/assets/images/titanium-case.png"}
                      alt={item.title}
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-medium text-sm truncate">{item.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.quantity} × ₹{item.price}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
