"use client";

import { useSettings } from "@/hooks/useSettings";
import { InlineEdit } from "@/components/ui/inline-edit";
import { motion } from "framer-motion";

export default function AboutContent() {
  const { settings } = useSettings();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      className="space-y-4 font-sans text-base sm:text-lg leading-relaxed text-muted-foreground"
    >
      <h2 className="text-2xl font-bold tracking-tight text-foreground">
        Crafted Without Compromise
      </h2>
      <InlineEdit
        settingKey="aboutText"
        value={settings?.aboutText || ""}
        multiline
        className="w-full"
      />
    </motion.div>
  );
}
