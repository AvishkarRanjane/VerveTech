"use client";

import { useSettings } from "@/hooks/useSettings";
import { InlineEdit } from "@/components/ui/inline-edit";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";
import { Sparkles, ArrowRight, ShieldCheck, Zap, Award } from "lucide-react";

export default function HeroSection() {
  const { settings } = useSettings();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-background to-background pt-12 pb-20 md:pt-16 md:pb-28">
      <div
        aria-hidden="true"
        className="absolute top-0 right-1/4 w-[480px] h-[480px] bg-cyan-500/15 rounded-full blur-3xl pointer-events-none -translate-y-1/2"
      />
      <div
        aria-hidden="true"
        className="absolute top-1/3 left-10 w-[360px] h-[360px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none"
      />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-6 border border-primary/20 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>VerveTech Precision Hardware • 2026</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1] mb-6"
            >
              <InlineEdit
                settingKey="heroHeading"
                value={
                  settings?.heroHeading ||
                  "Precision-Engineered Tech Accessories Studio"
                }
              />
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="text-base sm:text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
            >
              <InlineEdit
                settingKey="heroSubheading"
                value={
                  settings?.heroSubheading ||
                  "Aerospace Grade-5 titanium cases, 15W Qi2 MagSafe power docks, and precision-cut 3D device armor."
                }
                multiline
              />
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <Link href="/shop" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto rounded-full px-8 py-6 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 smooth-spring hover:-translate-y-0.5 group"
                >
                  Explore Accessories
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/about" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto rounded-full px-8 py-6 text-base font-medium border-border/80 hover:bg-muted"
                >
                  Engineering Lab
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.32 }}
              className="mt-10 pt-8 border-t border-border/60 flex flex-wrap items-center justify-center lg:justify-start gap-6 sm:gap-8 text-xs text-muted-foreground font-medium"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span>Grade-5 Titanium Alloy</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <span>15W Qi2 MagSafe</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-primary" />
                <span>2-Year Hardware Warranty</span>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-5 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="relative aspect-[4/5] rounded-3xl overflow-hidden glass-panel p-2.5 sm:p-3 border border-primary/25"
            >
              <img
                src="/hero-banner.png"
                alt="VerveTech titanium cases, dual MagSafe charger, and carbon fiber skins"
                className="w-full h-full object-cover rounded-2xl"
              />
              <Link
                href="/shop/tech-1"
                className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl glass-card hover:border-primary/60 smooth-spring flex items-center justify-between gap-3 group"
              >
                <div>
                  <div className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                    Titanium Shield Pro Series
                  </div>
                  <div className="text-xs text-primary font-semibold">
                    Flagship • N52 MagSafe Ring • ₹2,499
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-primary shrink-0 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
