"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { MOCK_PRODUCTS } from "@/lib/mockProducts";
import { Product } from "@/lib/types";
import { useCartStore } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import ProductCard from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Zap,
} from "lucide-react";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = params?.id;
  const { addItem } = useCartStore();
  const { toast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (!productId) {
      setLoading(false);
      return;
    }

    const mockMatch = MOCK_PRODUCTS.find((p) => p.id === productId) || null;
    if (!isFirebaseConfigured) {
      setProduct(mockMatch);
      setLoading(false);
      return;
    }

    let isMounted = true;
    getDoc(doc(db, "products", productId))
      .then((snap) => {
        if (!isMounted) return;
        if (snap.exists()) {
          setProduct({ id: snap.id, ...snap.data() } as Product);
        } else {
          setProduct(mockMatch);
        }
      })
      .catch(() => {
        if (isMounted) setProduct(mockMatch);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [productId]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-8 w-32 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-square rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-48 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold mb-3">Accessory Not Found</h1>
        <p className="text-muted-foreground mb-8">
          This product may have been moved or removed from the catalog.
        </p>
        <Link href="/shop">
          <Button className="rounded-full px-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Catalog
          </Button>
        </Link>
      </div>
    );
  }

  const displayImage =
    !imageError && product.imageUrl ? product.imageUrl : "/assets/images/titanium-case.png";
  const effectivePrice = product.discountPrice ?? product.price;
  const maxQty = Math.max(1, Math.min(99, product.stock));
  const related = MOCK_PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAdd = (redirectToCart = false) => {
    if (product.stock <= 0) return;
    addItem({
      productId: product.id,
      title: product.title,
      price: effectivePrice,
      quantity,
      imageUrl: displayImage,
    });
    toast({
      title: "Added to Cart",
      description: `${quantity}x ${product.title} added to your cart.`,
    });
    if (redirectToCart) {
      router.push("/cart");
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 md:py-14">
      <Link
        href="/shop"
        className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Accessories Catalog
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-6">
          <div className="relative aspect-square rounded-3xl overflow-hidden glass-panel p-3 border border-border/80">
            <img
              src={displayImage}
              alt={product.title}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover rounded-2xl"
            />
            <div className="absolute top-6 left-6 flex gap-2">
              {product.isBestSeller && (
                <Badge className="rounded-full px-3 py-1 bg-primary text-primary-foreground">
                  Best Seller
                </Badge>
              )}
              {product.discountTag && (
                <Badge variant="destructive" className="rounded-full px-3 py-1">
                  {product.discountTag}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-primary mb-2">
              {product.category}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              {product.title}
            </h1>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-foreground">₹{effectivePrice}</span>
            {product.discountPrice && product.discountPrice < product.price && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  ₹{product.price}
                </span>
                <Badge variant="secondary" className="rounded-full text-primary">
                  Save {Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
                </Badge>
              </>
            )}
          </div>

          <p className="text-base text-muted-foreground leading-relaxed">{product.description}</p>

          {product.specs && product.specs.length > 0 && (
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                Engineering Highlights
              </div>
              <ul className="space-y-2">
                {product.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5 flex items-start gap-2.5">
              <Smartphone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-foreground">Compatibility</div>
                <div className="text-muted-foreground">
                  {product.compatibility || "Universal Flagship Hardware"}
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-foreground">Coverage</div>
                <div className="text-muted-foreground">
                  {product.warranty || "2-Year Replacement Warranty"}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center border border-border rounded-full bg-background overflow-hidden">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1 || product.stock <= 0}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-muted disabled:opacity-40 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= maxQty || product.stock <= 0}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-muted disabled:opacity-40 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-sm text-muted-foreground">
                {product.stock > 0 ? `${product.stock} units ready to ship` : "Currently out of stock"}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                className="flex-1 rounded-full font-semibold"
                disabled={product.stock <= 0}
                onClick={() => handleAdd(false)}
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="flex-1 rounded-full font-semibold"
                disabled={product.stock <= 0}
                onClick={() => handleAdd(true)}
              >
                <Zap className="w-4 h-4 mr-2 text-primary" />
                Buy Now
              </Button>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-border/60">
          <h2 className="text-2xl font-bold tracking-tight mb-8">Pair With Other Studio Gear</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
