# Setup Guide: VerveTech Luxury Tech Storefront

Follow these steps to configure Firebase, Google Sheets sync, and WhatsApp order dispatch for production deployment.

## A. Local Demo Mode vs Production Mode
- **Demo Mode (No `.env.local` required)**: If `NEXT_PUBLIC_FIREBASE_*` keys are omitted, VerveTech automatically falls back to curated hardware products, local browser order history (`/orders`), and local feedback preview without throwing console errors.
- **Production Mode**: Populate `.env.local` from `.env.local.example` with real Firebase, Google Apps Script, and WhatsApp Cloud API credentials.

## B. Firebase Project Setup
1. Create a project in the [Firebase Console](https://console.firebase.google.com/) and register a Web App.
2. Copy the Firebase config values into `.env.local`.
3. **Authentication**: Enable **Email/Password** in Authentication > Sign-in method.
4. **Firestore Database**: Deploy `firestore.rules` and `firestore.indexes.json` (`firebase deploy --only firestore`).
5. **Storage**: Deploy `storage.rules` (`firebase deploy --only storage`).

## C. Google Apps Script Reviews Sync
1. Create a Google Sheet named `VerveTech Reviews` with row 1 headers: `Timestamp | Name | Email | Rating | Message`.
2. Open **Extensions > Apps Script** and paste the contents of `google-apps-script.gs`.
3. Deploy as a Web App (`Execute as: Me`, `Who has access: Anyone`) and copy the URL into `GOOGLE_SCRIPT_URL` in `.env.local`.

## D. WhatsApp Cloud API Credentials
1. Create a Business App in [Meta for Developers](https://developers.facebook.com/) and enable the **WhatsApp** product.
2. Set `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `MANAGER_WHATSAPP_NUMBER` (country code, no `+`) in `.env.local`.

## E. Assigning the First Store Manager
1. Sign up normally via `/auth`.
2. In Firebase Console > Firestore Database > `users`, locate your UID document and update `role` from `"user"` to `"manager"` via server/console access (client self-promotion is blocked by `firestore.rules`).
3. Refresh the storefront to access Manager inline editing, product CRUD, review moderation, and the `/orders` dashboard.
