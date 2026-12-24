"use client";

import { useState, useEffect, useMemo } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { Product } from "@/lib/types";
import { MOCK_PRODUCTS } from "@/lib/mockProducts";
import { useRole } from "@/hooks/useRole";
import ProductCard from "@/components/shop/ProductCard";
import ShopFilters from "@/components/shop/ShopFilters";
import ProductForm from "@/components/shop/ProductForm";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Sparkles, RotateCcw } from "lucide-react";

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const { isManager } = useRole();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, category, sortBy]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setProducts(MOCK_PRODUCTS);
      setLoading(false);
      return;
    }

    let isMounted = true;
    try {
      const q = isManager
        ? query(collection(db, "products"))
        : query(collection(db, "products"), where("isActive", "==", true));

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!isMounted) return;
          const fetched: Product[] = [];
          snapshot.forEach((docSnap) => {
            fetched.push({ id: docSnap.id, ...docSnap.data() } as Product);
          });

          setProducts(fetched.length > 0 ? fetched : MOCK_PRODUCTS);
          setLoading(false);
        },
        (error) => {
          console.warn("Firestore shop fetch fallback to curated items:", error);
          if (isMounted) {
            setProducts(MOCK_PRODUCTS);
            setLoading(false);
          }
        }
      );

      return () => {
        isMounted = false;
        unsubscribe();
      };
    } catch (err) {
      console.warn("Firestore error, rendering curated products:", err);
      setProducts(MOCK_PRODUCTS);
      setLoading(false);
    }
  }, [isManager]);

  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category));
    return Array.from(cats);
  }, [products]);

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...products];

    if (searchTerm.trim()) {
      const lower = searchTerm.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(lower) ||
          p.description.toLowerCase().includes(lower) ||
          p.category.toLowerCase().includes(lower)
      );
    }

    if (category !== "All") {
      result = result.filter((p) => p.category === category);
    }

    result.sort((a, b) => {
      const priceA = a.discountPrice ?? a.price;
      const priceB = b.discountPrice ?? b.price;

      if (sortBy === "price-asc") return priceA - priceB;
      if (sortBy === "price-desc") return priceB - priceA;
      return b.createdAt - a.createdAt;
    });

    return result;
  }, [products, searchTerm, category, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedProducts.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const currentProducts = filteredAndSortedProducts.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );

  const resetFilters = () => {
    setSearchTerm("");
    setCategory("All");
    setSortBy("newest");
    setCurrentPage(1);
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-2 border border-primary/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>VerveTech Hardware Catalog</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Accessories Catalog
          </h1>
          <p className="text-muted-foreground mt-1">
            Precision-engineered titanium cases, 15W MagSafe chargers, 9H privacy glass, and 3D skins.
          </p>
        </div>

        {isManager && (
          <Button onClick={() => setIsAddModalOpen(true)} className="rounded-full shadow-md shrink-0">
            <Plus className="w-4 h-4 mr-2" />
            Add New Product
          </Button>
        )}
      </div>

      <ShopFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        category={category}
        setCategory={setCategory}
        sortBy={sortBy}
        setSortBy={setSortBy}
        categories={categories}
        resultCount={filteredAndSortedProducts.length}
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-border/60 p-4 space-y-4">
              <Skeleton className="aspect-square w-full rounded-xl" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-10 w-full rounded-full" />
            </div>
          ))}
        </div>
      ) : filteredAndSortedProducts.length === 0 ? (
        <div className="text-center py-20 bg-muted/25 rounded-3xl border border-dashed border-border/80 px-4">
          <h3 className="text-xl font-semibold mb-2">No accessories match your filters</h3>
          <p className="text-muted-foreground mb-6">
            Try clearing your search query or switching to All Categories.
          </p>
          <Button variant="outline" onClick={resetFilters} className="rounded-full">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {currentProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-12">
              <Button
                variant="outline"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="rounded-full"
              >
                Previous
              </Button>
              <div className="flex items-center px-4 font-medium text-sm">
                Page {safePage} of {totalPages}
              </div>
              <Button
                variant="outline"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-full"
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      {isManager && (
        <ProductForm isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
      )}
    </div>
  );
}
