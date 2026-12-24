"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, MessageCircle, Package } from "lucide-react";
import { useRouter } from "next/navigation";

interface OrderConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId?: string;
  orderTotal?: number;
  whatsappUrl?: string;
}

export default function OrderConfirmModal({
  isOpen,
  onClose,
  orderId,
  orderTotal,
  whatsappUrl,
}: OrderConfirmModalProps) {
  const router = useRouter();

  const goToShop = () => {
    onClose();
    router.push("/shop");
  };

  const goToOrders = () => {
    onClose();
    router.push("/orders");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md text-center">
        <DialogHeader>
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 border border-primary/25">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <DialogTitle className="text-2xl font-bold text-center">
            Order Placed Successfully!
          </DialogTitle>
          <DialogDescription className="text-center text-sm sm:text-base mt-2 space-y-2">
            <span className="block">
              Your order has been logged and routed to our team for WhatsApp confirmation.
            </span>
            {orderId && (
              <span className="block font-mono text-xs bg-muted px-3 py-1.5 rounded-lg text-foreground">
                Order ID: {orderId}
                {typeof orderTotal === "number" ? ` • ₹${orderTotal}` : ""}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col sm:flex-row sm:justify-center gap-2 mt-4">
          {whatsappUrl && (
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full rounded-full">
                <MessageCircle className="w-4 h-4 mr-2 text-primary" />
                Open WhatsApp
              </Button>
            </a>
          )}
          <Button variant="secondary" onClick={goToOrders} className="rounded-full">
            <Package className="w-4 h-4 mr-2" />
            View Orders
          </Button>
          <Button onClick={goToShop} className="rounded-full">
            Continue Shopping
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
