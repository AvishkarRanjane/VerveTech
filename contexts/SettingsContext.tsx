"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { SiteSettings } from "@/lib/types";

interface SettingsContextType {
  settings: SiteSettings | null;
  loading: boolean;
}

const defaultSettings: SiteSettings = {
  websiteName: "VerveTech",
  logoUrl: "",
  heroHeading: "Precision-Engineered Tech Accessories Studio",
  heroSubheading:
    "Aerospace Grade-5 titanium cases, 15W Qi2 MagSafe power docks, and precision-cut 3D device armor built for flagship hardware.",
  aboutText:
    "At VerveTech, we engineer minimalist hardware accessories crafted from Grade-5 titanium, CNC-machined aluminum, and 9H sapphire-grade tempered glass. Every surface, magnet array, and chamfer is built to honor your daily devices without bulk.",
  faqs: [
    {
      question: "Are VerveTech cases fully MagSafe and Qi2 compatible?",
      answer:
        "Yes. Every Titanium Shield case embeds a precision N52 neodymium magnetic ring rated for 15W fast wireless charging and rock-solid desk mount alignment.",
    },
    {
      question: "How does the 3D carbon skin installation stay bubble-free?",
      answer:
        "Our laser-cut 3M architectural vinyl wraps feature air-release micro-channels so trapped air escapes effortlessly on contact, leaving zero adhesive residue upon removal.",
    },
    {
      question: "What warranty covers VerveTech accessories?",
      answer:
        "All titanium cases, braided cables, and MagSafe docks include a 2-year hardware replacement warranty, with instant WhatsApp order support.",
    },
  ],
  footerLinks: [],
  socialLinks: {
    instagram: "https://instagram.com",
    whatsapp: "https://wa.me/919372889465",
  },
  contactInfo: {
    email: "support@vervetech.com",
    phone: "+91 9372889465",
    address: "VerveTech Engineering Labs, Tech Park, Pune, India",
  },
  aboutImageUrl: "/og-image.png",
};

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  loading: !isFirebaseConfigured ? false : true,
});

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<SiteSettings | null>(defaultSettings);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setSettings(defaultSettings);
      setLoading(false);
      return;
    }

    try {
      const docRef = doc(db, "siteSettings", "config");
      const unsubscribe = onSnapshot(
        docRef,
        (docSnap) => {
          if (docSnap.exists()) {
            setSettings({ ...defaultSettings, ...docSnap.data() } as SiteSettings);
          } else {
            setSettings(defaultSettings);
          }
          setLoading(false);
        },
        (error) => {
          console.warn("Using default site settings:", error);
          setSettings(defaultSettings);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.warn("Firestore listener fallback:", err);
      setSettings(defaultSettings);
      setLoading(false);
    }
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettingsContext = () => useContext(SettingsContext);
