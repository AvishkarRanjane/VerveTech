import AboutContent from "@/components/about/AboutContent";
import FaqAccordion from "@/components/about/FaqAccordion";
import AboutImage from "@/components/about/AboutImage";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const STUDIO_METRICS = [
  { value: "Grade-5", label: "Aerospace Titanium Alloy" },
  { value: "15W Qi2", label: "Calibrated MagSafe Output" },
  { value: "9H Glass", label: "28° Micro-Louver Privacy" },
  { value: "2 Years", label: "Replacement Coverage" },
];

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-14 md:py-20 overflow-x-clip">
      <div className="text-center max-w-3xl mx-auto mb-14">
        <span className="text-xs font-bold text-primary uppercase tracking-widest">
          VerveTech Engineering Studio
        </span>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mt-2 mb-4">
          Engineered for Daily Hardware
        </h1>
        <p className="text-muted-foreground text-base md:text-lg">
          Minimalist industrial design backed by CNC metallurgy, optical-grade protection, and clean magnetic power.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
        <div className="lg:col-span-6 relative">
          <AboutImage />
          <div
            aria-hidden="true"
            className="absolute -bottom-6 -right-6 w-48 h-48 bg-primary/20 rounded-full blur-2xl -z-10"
          />
          <div
            aria-hidden="true"
            className="absolute -top-6 -left-6 w-32 h-32 bg-accent/20 rounded-full blur-xl -z-10"
          />
        </div>

        <div className="lg:col-span-6 space-y-8">
          <AboutContent />

          <div className="grid grid-cols-2 gap-4">
            {STUDIO_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="glass-card rounded-2xl p-4 border border-border/70"
              >
                <div className="text-xl font-bold text-primary">{metric.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{metric.label}</div>
              </div>
            ))}
          </div>

          <Link href="/shop" className="inline-block">
            <Button size="lg" className="rounded-full px-8 font-semibold">
              Explore Studio Gear <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-primary uppercase tracking-widest">
            Specifications & Care
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-foreground mt-1">
            Frequently Asked Questions
          </h2>
        </div>
        <div className="glass-card rounded-3xl p-6 md:p-8 border border-border/70">
          <FaqAccordion />
        </div>
      </div>
    </div>
  );
}
