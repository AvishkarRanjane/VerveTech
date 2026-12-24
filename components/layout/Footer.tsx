"use client";

import Link from "next/link";
import { useSettings } from "@/hooks/useSettings";
import { InlineEdit } from "@/components/ui/inline-edit";
import { sanitizeExternalUrl } from "@/lib/security";
import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";

export default function Footer() {
  const { settings } = useSettings();
  const instagramUrl = sanitizeExternalUrl(settings?.socialLinks?.instagram);
  const whatsappUrl = sanitizeExternalUrl(settings?.socialLinks?.whatsapp);

  return (
    <footer className="bg-muted/40 pt-14 pb-10 border-t border-border/70">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-slate-950 border border-primary/40 flex items-center justify-center">
              <span className="text-xs font-bold tracking-tighter tech-gradient-text">VT</span>
            </div>
            <h3 className="text-xl font-bold tracking-tight text-foreground">
              <InlineEdit settingKey="websiteName" value={settings?.websiteName || "VerveTech"} />
            </h3>
          </div>
          <div className="text-sm text-muted-foreground leading-relaxed max-w-md">
            <InlineEdit
              settingKey="aboutText"
              value={settings?.aboutText || ""}
              multiline
              className="text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-border bg-background/70 hover:border-primary/50 hover:text-primary transition-colors"
              >
                Instagram <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-border bg-background/70 hover:border-primary/50 hover:text-primary transition-colors"
              >
                WhatsApp Concierge <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className="md:col-span-3 space-y-4">
          <h4 className="font-semibold text-sm uppercase tracking-wider text-foreground">
            Navigation
          </h4>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link href="/shop" className="hover:text-primary transition-colors">
                Shop Catalog
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-primary transition-colors">
                Orders
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-primary transition-colors">
                About Studio
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-primary transition-colors">
                Cart & Checkout
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-4">
          <h4 className="font-semibold text-sm uppercase tracking-wider text-foreground">
            Studio Contact
          </h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>{settings?.contactInfo?.email || "support@vervetech.com"}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>{settings?.contactInfo?.phone || "+91 9372889465"}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>
                {settings?.contactInfo?.address ||
                  "VerveTech Engineering Labs, Tech Park, Pune, India"}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-12 pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
        <p>
          &copy; {new Date().getFullYear()} {settings?.websiteName || "VerveTech"}. All rights
          reserved.
        </p>
        <p>Precision Titanium • 15W Qi2 MagSafe • 2-Year Warranty</p>
      </div>
    </footer>
  );
}
