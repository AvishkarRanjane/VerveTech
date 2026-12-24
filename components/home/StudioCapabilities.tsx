"use client";

import { motion } from "framer-motion";
import { Cpu, Magnet, EyeOff, Layers } from "lucide-react";

const CAPABILITIES = [
  {
    icon: Cpu,
    tag: "Metallurgy",
    title: "CNC Grade-5 Titanium",
    description:
      "Machined from solid aerospace billets with anodized micro-chamfers and zero signal interference.",
  },
  {
    icon: Magnet,
    tag: "Power Delivery",
    title: "N52 Qi2 MagSafe Array",
    description:
      "Precision-calibrated 36-magnet alignment rings lock cleanly for sustained 15W thermal-safe wireless charging.",
  },
  {
    icon: EyeOff,
    tag: "Optics",
    title: "28° Privacy Tempered Glass",
    description:
      "9H dual-tempered aluminosilicate shield blocks lateral shoulder-surfing without dimming straight-on retina clarity.",
  },
  {
    icon: Layers,
    tag: "Surface Armor",
    title: "Air-Release 3M Carbon Skins",
    description:
      "0.22mm laser-cut 3D weave wraps install bubble-free in seconds and peel off cleanly with zero residue.",
  },
];

export default function StudioCapabilities() {
  return (
    <section className="py-16 border-y border-border/50 bg-muted/25">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold text-primary uppercase tracking-widest">
              Material Engineering
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-1">
              Built to Spec. Zero Filler.
            </h2>
          </div>
          <p className="text-sm text-muted-foreground max-w-md">
            Every VerveTech accessory undergoes drop, thermal, and magnetic pull-force testing before leaving the studio.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CAPABILITIES.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="glass-card rounded-2xl p-6 hover:border-primary/45 hover:-translate-y-1 smooth-spring flex flex-col"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                    {item.tag}
                  </span>
                </div>
                <h3 className="font-bold text-base text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
