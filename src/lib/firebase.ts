import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore/lite';

function readEnv(key: string): string {
  const viteEnv = (import.meta as { env?: Record<string, string | undefined> }).env;
  if (viteEnv && typeof viteEnv[key] === 'string') {
    return viteEnv[key] as string;
  }
  if (typeof process !== 'undefined' && process.env && typeof process.env[key] === 'string') {
    return process.env[key] as string;
  }
  return '';
}

const REQUIRED_FIREBASE_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

export function getFirebaseConfig() {
  return {
    apiKey: readEnv('VITE_FIREBASE_API_KEY').trim(),
    authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN').trim(),
    projectId: readEnv('VITE_FIREBASE_PROJECT_ID').trim(),
    storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET').trim() || undefined,
    messagingSenderId: readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID').trim() || undefined,
    appId: readEnv('VITE_FIREBASE_APP_ID').trim(),
  };
}

export function getFirebaseMissingEnv(): string[] {
  return REQUIRED_FIREBASE_KEYS.filter((key) => !readEnv(key).trim());
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseMissingEnv().length === 0;
}

export function getConfiguredAdminEmails(): string[] {
  return readEnv('VITE_ADMIN_EMAILS')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured()) return null;
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length > 0 ? getApp() : initializeApp(getFirebaseConfig());
  return cachedApp;
}

export function getFirestoreDb(): Firestore | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!cachedDb) {
    cachedDb = getFirestore(app);
  }
  return cachedDb;
}
