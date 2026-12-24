"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCartStore } from "@/contexts/CartContext";
import { useRole } from "@/hooks/useRole";
import CartItem from "@/components/cart/CartItem";
import OrderConfirmModal from "@/components/cart/OrderConfirmModal";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Loader2, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { setDoc, doc } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { useToast } from "@/hooks/use-toast";
import { saveLocalOrder } from "@/lib/localDemoStore";
import { Order } from "@/lib/types";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required").max(100),
  customerEmail: z.string().trim().email("Valid email is required").max(160),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s\-()]{8,20}$/, "Enter a valid 10-digit phone number"),
  customerAddress: z.string().trim().min(10, "Complete delivery address is required").max(500),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CartPage() {
  const { items, cartTotal, hasHydrated, clearCart } = useCartStore();
  const { user, userDoc } = useRole();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    open: boolean;
    orderId?: string;
    total?: number;
    whatsappUrl?: string;
  }>({ open: false });

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      customerAddress: "",
    },
  });

  // Populate name and email once Auth finishes resolving, without overwriting dirty edits
  useEffect(() => {
    const resolvedName = userDoc?.name || user?.displayName || "";
    const resolvedEmail = user?.email || userDoc?.email || "";
    if (resolvedName && !form.getFieldState("customerName").isDirty && !form.getValues("customerName")) {
      form.setValue("customerName", resolvedName);
    }
    if (resolvedEmail && !form.getFieldState("customerEmail").isDirty && !form.getValues("customerEmail")) {
      form.setValue("customerEmail", resolvedEmail);
    }
  }, [user, userDoc, form]);

  const onSubmit = async (data: CheckoutFormValues) => {
    if (items.length === 0) return;

    setIsSubmitting(true);
    try {
      const orderId = uuidv4();

      // 1. Validate & dispatch order via hardened server endpoint
      const apiRes = await fetch("/api/send-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: orderId,
          ...data,
          items,
        }),
      });

      const apiJson = await apiRes.json().catch(() => ({}));
      if (!apiRes.ok) {
        throw new Error(apiJson.error || "Unable to verify order details.");
      }

      const verifiedItems = Array.isArray(apiJson.verifiedItems) ? apiJson.verifiedItems : items;
      const verifiedTotal =
        typeof apiJson.verifiedTotal === "number" ? apiJson.verifiedTotal : cartTotal;

      const orderPayload: Order = {
        id: orderId,
        userId: user?.uid || "guest",
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        customerAddress: data.customerAddress,
        items: verifiedItems,
        totalAmount: verifiedTotal,
        orderStatus: "pending",
        createdAt: Date.now(),
      };

      // 2. Persist in Firestore when configured & signed in; always keep local receipt for /orders
      if (isFirebaseConfigured && user?.uid) {
        await setDoc(doc(db, "orders", orderId), orderPayload);
      }
      saveLocalOrder(orderPayload);

      const itemsList = verifiedItems
        .map((i: { quantity: number; title: string; price: number }) => `- ${i.quantity}x ${i.title} (₹${i.price})`)
        .join("\n");
      const message = `New VerveTech Order!\n\nCustomer: ${data.customerName}\nPhone: ${data.customerPhone}\nAddress: ${data.customerAddress}\n\nItems:\n${itemsList}\n\nTotal: ₹${verifiedTotal}\nOrder ID: ${orderId}`;

      const whatsappUrl = `https://wa.me/919372889465?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");

      clearCart();
      setConfirmation({
        open: true,
        orderId,
        total: verifiedTotal,
        whatsappUrl,
      });
    } catch (error) {
      toast({
        title: "Order Failed",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong while placing your order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (hasHydrated && items.length === 0 && !confirmation.open) {
    return (
      <div className="container mx-auto px-4 py-20 min-h-[60vh] flex flex-col items-center justify-center text-center">
        <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6 border border-border">
          <ShoppingBag className="w-10 h-10 text-muted-foreground" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-3">
          Your cart is empty
        </h1>
        <p className="text-muted-foreground mb-8 max-w-md">
          Looks like you haven&apos;t added any precision accessories to your bag yet.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href="/shop">
            <Button size="lg" className="rounded-full px-8">
              Start Shopping <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Link href="/orders">
            <Button size="lg" variant="outline" className="rounded-full px-8">
              View Past Orders
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-8">
        Cart & Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="glass-card rounded-2xl p-6 md:p-8 border border-border/70">
            <h2 className="text-xl font-semibold mb-6 flex items-center justify-between">
              <span>Your Accessories</span>
              <span className="text-sm font-normal text-muted-foreground bg-muted px-3 py-1 rounded-full">
                {items.length} {items.length === 1 ? "item" : "items"}
              </span>
            </h2>
            <div className="space-y-1">
              {items.map((item) => (
                <CartItem key={item.productId} item={item} />
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <div className="glass-card rounded-2xl p-6 md:p-8 border border-border/70 sticky top-24">
            <h2 className="text-xl font-semibold mb-6">Order Summary</h2>

            <div className="space-y-3.5 mb-6 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">₹{cartTotal}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span>
                <span>Confirmed on WhatsApp</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary">₹{cartTotal}</span>
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="customerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Aarav Sharma" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="customerEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="you@example.com" type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="customerPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number (WhatsApp)</FormLabel>
                      <FormControl>
                        <Input placeholder="+91 9876543210" type="tel" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="customerAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Delivery Address</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Flat, Street, City, State & Pincode..."
                          className="min-h-[84px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full mt-4 rounded-full font-semibold"
                  size="lg"
                  disabled={isSubmitting || items.length === 0}
                >
                  {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <ShoppingBag className="mr-2 h-4 w-4" />
                  )}
                  Place Order
                </Button>
                <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>Verified totals • Instant WhatsApp order confirmation</span>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>

      <OrderConfirmModal
        isOpen={confirmation.open}
        onClose={() => setConfirmation({ open: false })}
        orderId={confirmation.orderId}
        orderTotal={confirmation.total}
        whatsappUrl={confirmation.whatsappUrl}
      />
    </div>
  );
}
