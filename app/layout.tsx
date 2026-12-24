import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { SettingsProvider } from "@/contexts/SettingsContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { MotionProvider } from "@/components/layout/MotionProvider";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ManagerSaveBar from "@/components/manager/ManagerSaveBar";
import { Toaster } from "@/components/ui/toaster";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://vervetech.vercel.app"),
  title: "VerveTech | Precision-Engineered Tech Accessories Studio",
  description:
    "Grade-5 titanium cases, 15W Qi2 MagSafe wireless chargers, 9H privacy glass, and precision-cut 3D device skins.",
  icons: {
    icon: "/favicon.svg",
    apple: "/apple-touch-icon.svg",
  },
  openGraph: {
    title: "VerveTech | Precision-Engineered Tech Accessories Studio",
    description:
      "Discover precision titanium cases, MagSafe chargers, 9H privacy glass, and custom 3D skins.",
    images: ["/og-image.png"],
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased min-h-screen flex flex-col bg-background text-foreground`}
      >
        <ThemeProvider>
          <MotionProvider>
            <AuthProvider>
              <SettingsProvider>
                <Navbar />
                <main className="flex-1 overflow-x-clip">{children}</main>
                <Footer />
                <ManagerSaveBar />
                <Toaster />
              </SettingsProvider>
            </AuthProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
