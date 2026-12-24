"use client";

import { useState, useEffect } from "react";
import { collection, query, where, limit, getDocs } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { Product } from "@/lib/types";
import { MOCK_PRODUCTS } from "@/lib/mockProducts";
import ProductCard from "@/components/shop/ProductCard";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS.slice(0, 4));

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    let isMounted = true;
    const fetchFeatured = async () => {
      try {
        const q = query(
          collection(db, "products"),
          where("isActive", "==", true),
          limit(4)
        );
        const querySnapshot = await getDocs(q);
        if (!isMounted) return;
        const featured: Product[] = [];
        querySnapshot.forEach((docSnap) => {
          featured.push({ id: docSnap.id, ...docSnap.data() } as Product);
        });

        if (featured.length > 0) {
          setProducts(featured);
        }
      } catch (error) {
        console.warn("Using curated featured products:", error);
      }
    };

    fetchFeatured();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
          <div>
            <span className="text-xs font-bold text-primary uppercase tracking-widest">
              Precision Innovations
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mt-1">
              Featured Accessories
            </h2>
            <p className="text-muted-foreground mt-1.5">
              Flagship titanium protection, 9H privacy optics, and Qi2 wireless power.
            </p>
          </div>
          <Link href="/shop">
            <Button
              variant="outline"
              className="rounded-full px-6 border-border/80 hover:bg-muted group"
            >
              Explore Catalog
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
