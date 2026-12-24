"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { OrderItem } from "@/lib/types";

interface CartState {
  items: OrderItem[];
  cartTotal: number;
  itemCount: number;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  addItem: (item: OrderItem) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const MAX_ITEM_QTY = 99;

function computeTotals(items: OrderItem[]) {
  const sanitized = items
    .filter((i) => i && i.productId && Number.isFinite(i.price) && i.price > 0)
    .map((i) => ({
      ...i,
      quantity: Math.min(MAX_ITEM_QTY, Math.max(1, Math.floor(i.quantity || 1))),
    }));

  const cartTotal = sanitized.reduce((total, item) => total + item.price * item.quantity, 0);
  const itemCount = sanitized.reduce((count, item) => count + item.quantity, 0);
  return { items: sanitized, cartTotal, itemCount };
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      cartTotal: 0,
      itemCount: 0,
      hasHydrated: false,

      setHasHydrated: (value) => set({ hasHydrated: value }),

      addItem: (newItem) => {
        const qtyToAdd = Math.min(MAX_ITEM_QTY, Math.max(1, Math.floor(newItem.quantity || 1)));
        set((state) => {
          const existingItem = state.items.find((i) => i.productId === newItem.productId);
          const nextItems = existingItem
            ? state.items.map((i) =>
                i.productId === newItem.productId
                  ? {
                      ...i,
                      price: newItem.price,
                      title: newItem.title,
                      imageUrl: newItem.imageUrl || i.imageUrl,
                      quantity: Math.min(MAX_ITEM_QTY, i.quantity + qtyToAdd),
                    }
                  : i
              )
            : [...state.items, { ...newItem, quantity: qtyToAdd }];
          return computeTotals(nextItems);
        });
      },

      removeItem: (productId) => {
        set((state) => computeTotals(state.items.filter((i) => i.productId !== productId)));
      },

      updateQuantity: (productId, quantity) => {
        const parsedQty = Math.floor(quantity);
        set((state) => {
          if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
            return computeTotals(state.items.filter((i) => i.productId !== productId));
          }
          const clamped = Math.min(MAX_ITEM_QTY, parsedQty);
          return computeTotals(
            state.items.map((i) => (i.productId === productId ? { ...i, quantity: clamped } : i))
          );
        });
      },

      clearCart: () => set({ items: [], cartTotal: 0, itemCount: 0 }),
    }),
    {
      name: "vervetech-cart-storage",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        let itemsToUse = state.items;
        if (itemsToUse.length === 0 && typeof window !== "undefined") {
          try {
            const legacyRaw = window.localStorage.getItem("crochet-cart-storage");
            if (legacyRaw) {
              const parsed = JSON.parse(legacyRaw) as { state?: { items?: OrderItem[] } };
              if (Array.isArray(parsed?.state?.items) && parsed.state.items.length > 0) {
                itemsToUse = parsed.state.items;
              }
              window.localStorage.removeItem("crochet-cart-storage");
            }
          } catch {
            // Ignore malformed legacy cache
          }
        }
        const computed = computeTotals(itemsToUse);
        state.items = computed.items;
        state.cartTotal = computed.cartTotal;
        state.itemCount = computed.itemCount;
        state.setHasHydrated(true);
      },
    }
  )
);
