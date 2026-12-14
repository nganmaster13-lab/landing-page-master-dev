import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import { getFirebaseApp } from './firebase';

let cachedAuth: Auth | null = null;

export function getAdminAuth(): Auth | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!cachedAuth) {
    cachedAuth = getAuth(app);
  }
  return cachedAuth;
}

export async function signInWithGoogle(): Promise<User> {
  const auth = getAdminAuth();
  if (!auth) {
    throw new Error('Firebase Auth chưa được cấu hình.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const auth = getAdminAuth();
  if (!auth) {
    throw new Error('Firebase Auth chưa được cấu hình.');
  }
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  const auth = getAdminAuth();
  if (!auth) return;
  await signOut(auth);
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  const auth = getAdminAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function getAdminIdToken(): Promise<string | null> {
  const auth = getAdminAuth();
  const user = auth?.currentUser;
  if (!user) return null;
  return user.getIdToken();
}
