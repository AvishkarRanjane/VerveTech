"use client";

import { useState } from "react";
import Link from "next/link";
import { Product } from "@/lib/types";
import { useRole } from "@/hooks/useRole";
import { useCartStore } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Check, Pencil, ShoppingBag, Trash2 } from "lucide-react";
import ProductForm from "@/components/shop/ProductForm";
import { db, isFirebaseConfigured, rtdb } from "@/lib/firebase";
import { doc, deleteDoc } from "firebase/firestore";
import { ref as rtdbRef, remove as rtdbRemove } from "firebase/database";

export default function ProductCard({ product }: { product: Product }) {
  const { isManager } = useRole();
  const { addItem } = useCartStore();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const displayImage =
    !imageError && product.imageUrl ? product.imageUrl : "/assets/images/titanium-case.png";

  const effectivePrice = product.discountPrice ?? product.price;
  const hasDiscount = Boolean(product.discountPrice && product.discountPrice < product.price);
  const discountPct = hasDiscount && product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleAddToCart = () => {
    if (product.stock <= 0) return;

    addItem({
      productId: product.id,
      title: product.title,
      price: effectivePrice,
      quantity: 1,
      imageUrl: displayImage,
    });

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);

    toast({
      title: "Added to Cart",
      description: `${product.title} has been added to your cart.`,
    });
  };

  const handleDelete = async () => {
    if (!isFirebaseConfigured) {
      toast({
        title: "Demo Mode",
        description: "Configure Firebase credentials in .env.local to delete live catalog items.",
      });
      setIsDeleteDialogOpen(false);
      return;
    }

    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, "products", product.id));
      await rtdbRemove(rtdbRef(rtdb, `products/${product.id}`));
      toast({ title: "Product Deleted", description: `${product.title} has been removed.` });
      setIsDeleteDialogOpen(false);
    } catch {
      toast({
        title: "Error",
        description: "Failed to delete product. Please verify permissions.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Card className="overflow-hidden group flex flex-col h-full rounded-2xl border border-border/70 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 smooth-spring hover:-translate-y-1 bg-card">
        <div className="relative aspect-square overflow-hidden bg-muted/40">
          <Link href={`/shop/${product.id}`} className="block w-full h-full">
            <img
              src={displayImage}
              alt={product.title}
              onError={() => setImageError(true)}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          </Link>

          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
            {product.isBestSeller && (
              <Badge
                variant="secondary"
                className="bg-primary/95 text-primary-foreground border-none shadow-sm backdrop-blur-sm text-xs font-semibold px-2.5 py-0.5 rounded-full"
              >
                Best Seller
              </Badge>
            )}
            {product.discountTag && (
              <Badge
                variant="destructive"
                className="bg-destructive/90 border-none shadow-sm backdrop-blur-sm text-xs font-semibold px-2.5 py-0.5 rounded-full"
              >
                {product.discountTag}
              </Badge>
            )}
          </div>

          {isManager && (
            <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity z-20">
              <Button
                size="icon"
                variant="secondary"
                aria-label={`Edit ${product.title}`}
                className="h-8 w-8 rounded-full shadow-md bg-background/90 hover:bg-background"
                onClick={() => setIsEditing(true)}
              >
                <Pencil className="w-3.5 h-3.5 text-primary" />
              </Button>
              <Button
                size="icon"
                variant="destructive"
                aria-label={`Delete ${product.title}`}
                className="h-8 w-8 rounded-full shadow-md"
                onClick={() => setIsDeleteDialogOpen(true)}
                disabled={isDeleting}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}

          {product.stock <= 0 && (
            <div className="absolute inset-0 bg-background/70 backdrop-blur-[2px] flex items-center justify-center z-10">
              <Badge variant="outline" className="bg-background font-bold px-3 py-1 text-xs border-2 rounded-full">
                Out of Stock
              </Badge>
            </div>
          )}
        </div>

        <CardContent className="p-5 flex-1 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-bold text-primary uppercase tracking-wider">
              {product.category || "Accessories"}
            </span>
            {hasDiscount && (
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                -{discountPct}%
              </span>
            )}
          </div>
          <Link href={`/shop/${product.id}`} className="block">
            <h3
              className="font-bold text-lg text-foreground line-clamp-1 mb-2 group-hover:text-primary transition-colors"
              title={product.title}
            >
              {product.title}
            </h3>
          </Link>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1 leading-relaxed">
            {product.description}
          </p>

          <div className="flex items-center justify-between gap-2 mt-auto">
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-xl text-foreground">₹{effectivePrice}</span>
              {hasDiscount && (
                <span className="text-sm text-muted-foreground line-through font-medium">
                  ₹{product.price}
                </span>
              )}
            </div>
            <Link
              href={`/shop/${product.id}`}
              className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Specs →
            </Link>
          </div>
        </CardContent>

        <CardFooter className="p-5 pt-0">
          <Button
            className="w-full rounded-full font-medium shadow-sm hover:shadow-md transition-all"
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            variant={product.stock <= 0 ? "secondary" : justAdded ? "outline" : "default"}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 mr-2 text-emerald-500" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 mr-2" />
                {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {isManager && isEditing && (
        <ProductForm product={product} isOpen={isEditing} onClose={() => setIsEditing(false)} />
      )}

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove Product?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{product.title}</strong> from the store catalog?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Delete Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
