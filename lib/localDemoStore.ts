import { Order, OrderStatus, Review } from "./types";

const ORDERS_STORAGE_KEY = "vervetech-demo-orders";
const REVIEWS_STORAGE_KEY = "vervetech-demo-reviews";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getLocalOrders(): Order[] {
  if (typeof window === "undefined") return [];
  return safeParse<Order[]>(window.localStorage.getItem(ORDERS_STORAGE_KEY), []);
}

export function saveLocalOrder(order: Order): Order[] {
  const existing = getLocalOrders();
  const updated = [order, ...existing.filter((o) => o.id !== order.id)].slice(0, 50);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function updateLocalOrderStatus(orderId: string, orderStatus: OrderStatus): Order[] {
  const updated = getLocalOrders().map((order) =>
    order.id === orderId ? { ...order, orderStatus } : order
  );
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function getLocalReviews(): Review[] {
  if (typeof window === "undefined") return [];
  return safeParse<Review[]>(window.localStorage.getItem(REVIEWS_STORAGE_KEY), []);
}

export function saveLocalReview(review: Review): Review[] {
  const existing = getLocalReviews();
  const updated = [review, ...existing.filter((r) => r.id !== review.id)].slice(0, 50);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updated));
  }
  return updated;
}
