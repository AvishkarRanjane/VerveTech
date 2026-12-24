<div align="center">
  <img src="./public/hero-banner.png" alt="VerveTech Hero Banner" width="100%" style="border-radius: 16px; margin-bottom: 20px;">

  # VerveTech
  ### Precision-Engineered Luxury Tech Accessories Studio

  [![Framework: Next.js 14](https://img.shields.io/badge/Next.js-14_App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
  [![Styling: Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
  [![Backend: Firebase](https://img.shields.io/badge/Backend-Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com)
  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

</div>

---

## Overview

**VerveTech** is a precision-crafted, Apple-inspired e-commerce storefront dedicated to Grade-5 titanium phone cases, 15W Qi2 MagSafe charging docks, 28° optical privacy glass, 3M carbon-fiber device skins, and aramid-braided 100W USB-C cables.

Built with Next.js 14 (App Router), TypeScript (strict build verification), Tailwind CSS, Radix UI, Framer Motion, Zustand, and Firebase.

---

## Key Features

- **Glassmorphic Light & Dark Studio UI**: Dual-theme Apple-inspired design tokens with `Geist` / `Geist Mono` typography, smooth spring animations honoring `prefers-reduced-motion`, and responsive mobile drawer navigation.
- **Interactive Catalog & Product Detail Pages**: Real-time search, quick category pills, price sorting, automatic pagination reset, and dedicated `/shop/[id]` specification pages.
- **Reactive Persistent Shopping Cart & Order Tracking**: Zustand cart state with live quantity/total calculation, verified checkout via `/api/send-order`, WhatsApp confirmation links, and `/orders` order tracking (works seamlessly in both live Firebase mode and local Demo Store mode).
- **Hardened Security Architecture**:
  - Locked-down `firestore.rules` and `storage.rules` preventing role privilege escalation, unmoderated review approval injection, order tampering, and unrestricted file uploads.
  - Zod-validated `/api/send-order` and `/api/sync-sheet` routes with same-origin checks, sliding-window rate limiting, server-side catalog price verification, and spreadsheet formula-injection sanitization.
  - Production CSP, HSTS, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` headers in `next.config.mjs` and `vercel.json`.

---

## Architecture & Folder Structure

```text
VerveTech/
├── app/
│   ├── about/             # Studio story, metrics, and interactive FAQ
│   ├── api/
│   │   ├── send-order/    # Validated WhatsApp order dispatch & price check API
│   │   └── sync-sheet/    # Validated & formula-safe Google Sheets feedback API
│   ├── auth/              # Firebase Auth sign-in/sign-up with Demo Mode awareness
│   ├── cart/              # Reactive Cart & Checkout flow
│   ├── orders/            # Customer & Manager order tracking dashboard
│   ├── shop/
│   │   ├── [id]/          # Dedicated Product Detail & Engineering Specs page
│   │   └── page.tsx       # Catalog with search, category pills, sort & pagination
│   ├── globals.css        # Light/dark tokens & adaptive glassmorphism styles
│   ├── layout.tsx         # Root layout with local Geist fonts & providers
│   └── page.tsx           # Home (Hero, Studio Capabilities, Featured, Reviews)
├── components/            # Modular Home, Shop, Cart, About, Manager, Layout & UI primitives
├── contexts/              # AuthContext, CartContext, SettingsContext, ThemeContext
├── hooks/                 # useRole, useSettings, useSettingsStore, use-toast
├── lib/                   # firebase.ts, firestore.ts, localDemoStore.ts, mockProducts.ts, security.ts, storage.ts, types.ts
├── public/                # Vector favicon/touch icons, banners & studio product photography
├── firestore.rules        # Hardened Firestore RBAC & schema validation rules
├── storage.rules          # Manager-only raster image upload rules
└── vercel.json            # Production security headers & Vercel config
```

---

## Quick Start & Local Setup

```bash
git clone https://github.com/AvishkarRanjane/VerveTech.git
cd VerveTech
npm install --legacy-peer-deps
npm run dev
```

Open `http://localhost:3000`. Without `.env.local`, the storefront automatically runs in **Demo Storefront Mode** using curated products and local browser order/review persistence. To connect Firebase, WhatsApp Cloud API, and Google Sheets, copy `.env.local.example` to `.env.local` and follow [SETUP.md](./SETUP.md).

### Verification Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## License

Distributed under the MIT License. See [LICENSE](./LICENSE).
