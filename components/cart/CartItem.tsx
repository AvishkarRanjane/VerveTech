"use client";

import Link from "next/link";
import { OrderItem } from "@/lib/types";
import { useCartStore } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2 } from "lucide-react";

export default function CartItem({ item }: { item: OrderItem }) {
  const { updateQuantity, removeItem } = useCartStore();

  return (
    <div className="flex items-center gap-4 py-4 border-b border-border/60 last:border-b-0">
      <Link
        href={`/shop/${item.productId}`}
        className="w-20 h-20 bg-muted rounded-xl overflow-hidden shrink-0 border border-border/60"
      >
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
            No Image
          </div>
        )}
      </Link>

      <div className="flex-1 min-w-0">
        <Link href={`/shop/${item.productId}`} className="hover:text-primary transition-colors">
          <h4 className="font-semibold text-base sm:text-lg line-clamp-1">{item.title}</h4>
        </Link>
        <div className="text-primary font-bold text-sm mt-1">₹{item.price} each</div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="flex items-center border border-border rounded-full overflow-hidden bg-background">
          <button
            type="button"
            aria-label={`Decrease quantity of ${item.title}`}
            className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-40"
            onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1))}
            disabled={item.quantity <= 1}
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
          <button
            type="button"
            aria-label={`Increase quantity of ${item.title}`}
            className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-40"
            onClick={() => updateQuantity(item.productId, Math.min(99, item.quantity + 1))}
            disabled={item.quantity >= 99}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        <div className="w-20 text-right font-semibold hidden sm:block">
          ₹{item.price * item.quantity}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Remove ${item.title} from cart`}
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
          onClick={() => removeItem(item.productId)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
