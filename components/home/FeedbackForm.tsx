"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Star } from "lucide-react";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { saveLocalReview } from "@/lib/localDemoStore";

const feedbackSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Valid email is required").max(160),
  rating: z.number().int().min(1, "Please select a star rating").max(5),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1000),
});

type FeedbackFormValues = z.infer<typeof feedbackSchema>;

export default function FeedbackForm({ onSubmitted }: { onSubmitted?: () => void }) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoveredStar, setHoveredStar] = useState(0);

  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      name: "",
      email: "",
      rating: 0,
      message: "",
    },
  });

  const onSubmit = async (data: FeedbackFormValues) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/sync-sheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || "Failed to validate feedback.");
      }

      const sheetJson = await res.json().catch(() => ({ mocked: true }));
      const sheetSynced = Boolean(sheetJson.success && !sheetJson.mocked);

      if (isFirebaseConfigured) {
        await addDoc(collection(db, "reviews"), {
          ...data,
          isApproved: false,
          isFeatured: false,
          sheetSynced,
          createdAt: Date.now(),
        });
      } else {
        saveLocalReview({
          id: `local-${Date.now()}`,
          ...data,
          isApproved: false,
          isFeatured: false,
          sheetSynced,
          createdAt: Date.now(),
        });
        onSubmitted?.();
      }

      toast({
        title: "Thank you for your review!",
        description: isFirebaseConfigured
          ? "Your feedback has been submitted for approval."
          : "Your review has been saved to this demo preview.",
      });

      form.reset();
      setHoveredStar(0);
    } catch (error) {
      toast({
        title: "Submission Failed",
        description:
          error instanceof Error
            ? error.message
            : "There was an error submitting your feedback. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 md:p-8 border border-border/70">
      <h3 className="text-2xl font-bold tracking-tight mb-2 text-center">Share Your Experience</h3>
      <p className="text-xs text-muted-foreground text-center mb-6">
        Rate your VerveTech accessory and help other builders choose.
      </p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="flex justify-center">
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem className="space-y-1.5 text-center">
                  <FormLabel className="text-xs uppercase tracking-wider text-muted-foreground">
                    Rating
                  </FormLabel>
                  <FormControl>
                    <div className="flex items-center justify-center gap-1.5" role="radiogroup" aria-label="Star rating">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const active = star <= (hoveredStar || field.value);
                        return (
                          <button
                            key={star}
                            type="button"
                            onMouseEnter={() => setHoveredStar(star)}
                            onMouseLeave={() => setHoveredStar(0)}
                            onClick={() => field.onChange(star)}
                            aria-label={`Rate ${star} out of 5 stars`}
                            aria-pressed={field.value === star}
                            className="p-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-transform hover:scale-110"
                          >
                            <Star
                              className={`w-7 h-7 transition-colors ${
                                active
                                  ? "fill-primary text-primary"
                                  : "text-muted-foreground/35"
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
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
          </div>

          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Review</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Share build quality, MagSafe strength, or installation thoughts..."
                    className="min-h-[110px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full rounded-full" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Review
          </Button>
        </form>
      </Form>
    </div>
  );
}
