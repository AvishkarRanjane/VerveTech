"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";
import { mapFirebaseAuthError } from "@/lib/security";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2, ShieldCheck, Info } from "lucide-react";

const authSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  password: z.string().min(6, "Password must be at least 6 characters.").max(128),
  name: z.string().trim().max(100).optional(),
});

type AuthFormValues = z.infer<typeof authSchema>;

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "",
      password: "",
      name: "",
    },
  });

  const onSubmit = async (data: AuthFormValues) => {
    if (!isFirebaseConfigured) {
      toast({
        title: "Demo Mode Active",
        description:
          "Firebase credentials are not configured in this environment. You can browse, shop, submit feedback, and place demo orders without signing in.",
      });
      return;
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, data.email, data.password);
        toast({ title: "Welcome back!" });
      } else {
        if (!data.name || data.name.trim().length < 2) {
          form.setError("name", { message: "Full name (at least 2 characters) is required." });
          setIsLoading(false);
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);

        await setDoc(doc(db, "users", userCredential.user.uid), {
          uid: userCredential.user.uid,
          name: data.name.trim(),
          email: data.email.trim(),
          role: "user",
          createdAt: Date.now(),
        });

        toast({ title: "Account created successfully!" });
      }
      router.push("/");
    } catch (error: unknown) {
      toast({
        title: "Authentication Failed",
        description: mapFirebaseAuthError(error),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-16 md:py-20 flex items-center justify-center min-h-[calc(100vh-14rem)]">
      <Card className="w-full max-w-md glass-card rounded-3xl border border-border/70">
        <CardHeader className="space-y-2">
          <div className="mx-auto w-11 h-11 rounded-2xl bg-primary/10 border border-primary/25 flex items-center justify-center text-primary mb-1">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight text-center">
            {isLogin ? "Welcome Back" : "Create Account"}
          </CardTitle>
          <CardDescription className="text-center">
            {isLogin
              ? "Sign in to track orders and manage your VerveTech profile."
              : "Create an account for faster checkout and order history."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {!isFirebaseConfigured && (
            <div className="rounded-xl border border-primary/25 bg-primary/5 p-3.5 text-xs text-muted-foreground flex items-start gap-2.5">
              <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-foreground block mb-0.5">
                  Demo Storefront Mode
                </span>
                Live authentication requires Firebase keys in <code className="font-mono">.env.local</code>.
                You can explore the{" "}
                <Link href="/shop" className="text-primary underline">
                  Catalog
                </Link>{" "}
                and place guest orders immediately.
              </div>
            </div>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {!isLogin && (
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Aarav Sharma" autoComplete="name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="you@example.com"
                        type="email"
                        autoComplete="email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="••••••••"
                        type="password"
                        autoComplete={isLogin ? "current-password" : "new-password"}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full rounded-full font-semibold" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLogin ? "Sign In" : "Create Account"}
              </Button>
            </form>
          </Form>

          <div className="pt-2 text-center text-sm">
            <span className="text-muted-foreground">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                form.reset();
              }}
              className="text-primary font-semibold hover:underline"
            >
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
