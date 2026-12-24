"use client";

import { useState, useEffect, useCallback } from "react";
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { Review } from "@/lib/types";
import { MOCK_REVIEWS } from "@/lib/mockProducts";
import { getLocalReviews } from "@/lib/localDemoStore";
import { useRole } from "@/hooks/useRole";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import FeedbackForm from "./FeedbackForm";

export default function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>(MOCK_REVIEWS);
  const { isManager } = useRole();
  const { toast } = useToast();

  const refreshLocalReviews = useCallback(() => {
    const local = getLocalReviews();
    setReviews([...local, ...MOCK_REVIEWS]);
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      refreshLocalReviews();
      return;
    }

    const q = isManager
      ? query(collection(db, "reviews"), orderBy("createdAt", "desc"))
      : query(
          collection(db, "reviews"),
          where("isApproved", "==", true),
          orderBy("createdAt", "desc")
        );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetched: Review[] = [];
        snapshot.forEach((docSnap) => {
          fetched.push({ id: docSnap.id, ...docSnap.data() } as Review);
        });
        setReviews(fetched.length > 0 ? fetched : MOCK_REVIEWS);
      },
      (error) => {
        console.warn("Falling back to curated reviews:", error);
        refreshLocalReviews();
      }
    );

    return () => unsubscribe();
  }, [isManager, refreshLocalReviews]);

  const toggleApproval = async (id: string, current: boolean) => {
    if (!isFirebaseConfigured) return;
    try {
      await updateDoc(doc(db, "reviews", id), { isApproved: !current });
      toast({ title: `Review ${!current ? "Approved" : "Unapproved"}` });
    } catch {
      toast({ title: "Error updating review", variant: "destructive" });
    }
  };

  const toggleFeatured = async (id: string, current: boolean) => {
    if (!isFirebaseConfigured) return;
    try {
      await updateDoc(doc(db, "reviews", id), { isFeatured: !current });
      toast({ title: `Review ${!current ? "Featured" : "Unfeatured"}` });
    } catch {
      toast({ title: "Error updating review", variant: "destructive" });
    }
  };

  return (
    <section className="py-20 bg-secondary/20 border-t border-border/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
          <span className="text-xs font-bold text-primary uppercase tracking-widest">
            Customer Feedback
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mt-1">
            Trusted by Daily Drivers
          </h2>
          <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
            Verified stories from creators, engineers, and professionals using VerveTech hardware every day.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            {reviews.length === 0 ? (
              <div className="text-center p-10 bg-card rounded-2xl border text-muted-foreground">
                No reviews yet. Be the first to share your hardware experience!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {reviews.map((review) => (
                  <Card
                    key={review.id}
                    className={`h-full rounded-2xl border-border/70 glass-card ${
                      !review.isApproved && isManager ? "opacity-75 border-dashed" : ""
                    }`}
                  >
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="flex gap-1" aria-label={`${review.rating} out of 5 stars`}>
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating
                                  ? "fill-primary text-primary"
                                  : "text-muted-foreground/30"
                              }`}
                            />
                          ))}
                        </div>
                        {!review.isApproved && (
                          <Badge variant="outline" className="text-[10px]">
                            Pending Review
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-foreground/90 leading-relaxed mb-4 flex-1">
                        &ldquo;{review.message}&rdquo;
                      </p>
                      <div className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        {review.name}
                      </div>

                      {isManager && isFirebaseConfigured && (
                        <div className="mt-4 pt-4 border-t flex items-center gap-2">
                          <Button
                            size="sm"
                            variant={review.isApproved ? "default" : "outline"}
                            onClick={() => toggleApproval(review.id, review.isApproved)}
                          >
                            {review.isApproved ? <Check className="w-3 h-3 mr-1" /> : null}
                            {review.isApproved ? "Approved" : "Approve"}
                          </Button>
                          <Button
                            size="sm"
                            variant={review.isFeatured ? "secondary" : "outline"}
                            onClick={() => toggleFeatured(review.id, review.isFeatured)}
                          >
                            {review.isFeatured ? <Star className="w-3 h-3 mr-1 fill-current" /> : null}
                            {review.isFeatured ? "Featured" : "Feature"}
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <FeedbackForm onSubmitted={refreshLocalReviews} />
          </div>
        </div>
      </div>
    </section>
  );
}
