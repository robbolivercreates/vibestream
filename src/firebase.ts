import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getFirebaseConfig } from './services/apiKey';

let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

function init(): boolean {
  if (app) return true;
  const config = getFirebaseConfig();
  if (!config) return false;

  try {
    app = initializeApp(config);
    authInstance = getAuth(app);
    dbInstance = config.firestoreDatabaseId
      ? getFirestore(app, config.firestoreDatabaseId)
      : getFirestore(app);
    return true;
  } catch (error) {
    console.error('Firebase init failed:', error);
    return false;
  }
}

export function isFirebaseReady(): boolean {
  return init();
}

export function getAuthInstance(): Auth | null {
  init();
  return authInstance;
}

export function getDbInstance(): Firestore | null {
  init();
  return dbInstance;
}

// Backwards-compat exports — use the getters above when possible.
export const auth = new Proxy({} as Auth, {
  get(_t, prop) {
    const real = getAuthInstance();
    if (!real) return undefined;
    return (real as any)[prop];
  }
});

export const db = new Proxy({} as Firestore, {
  get(_t, prop) {
    const real = getDbInstance();
    if (!real) return undefined;
    return (real as any)[prop];
  }
});

export const signInWithGoogle = async () => {
  const a = getAuthInstance();
  if (!a) throw new Error('FIREBASE_NOT_CONFIGURED');
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(a, provider);
  } catch (error: any) {
    if (error.code === 'auth/popup-closed-by-user') {
      console.log('User cancelled the login process.');
    } else {
      console.error('Error signing in with Google', error);
    }
    throw error;
  }
};

export const logOut = async () => {
  const a = getAuthInstance();
  if (!a) return;
  try {
    await signOut(a);
  } catch (error) {
    console.error('Error signing out', error);
  }
};
