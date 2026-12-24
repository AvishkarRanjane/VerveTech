import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getDatabase } from "firebase/database";

const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "";
const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "";
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "";
const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "";
const messagingSenderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "";
const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "";

const isRealValue = (val: string) =>
  Boolean(val) &&
  !val.includes("your-") &&
  !val.includes("DummyKey") &&
  !val.includes("knitaura");

export const isFirebaseConfigured =
  isRealValue(apiKey) && isRealValue(projectId) && isRealValue(appId);

const firebaseConfig = {
  apiKey: apiKey || "AIzaSyDemoFallbackKeyForBuildSafety000000",
  authDomain: authDomain || "vervetech-demo.firebaseapp.com",
  projectId: projectId || "vervetech-demo",
  storageBucket: storageBucket || "vervetech-demo.appspot.com",
  messagingSenderId: messagingSenderId || "000000000000",
  appId: appId || "1:000000000000:web:0000000000000000",
  databaseURL:
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL ||
    "https://vervetech-demo-default-rtdb.firebaseio.com",
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const rtdb = getDatabase(app);

export { app, auth, db, storage, rtdb };
