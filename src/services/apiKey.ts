const GEMINI_KEY = 'vibestream_gemini_api_key';
const FIREBASE_KEY = 'vibestream_firebase_config';

export function getGeminiKey(): string {
  return localStorage.getItem(GEMINI_KEY) || '';
}

export function setGeminiKey(key: string): void {
  localStorage.setItem(GEMINI_KEY, key.trim());
}

export function clearGeminiKey(): void {
  localStorage.removeItem(GEMINI_KEY);
}

export function hasGeminiKey(): boolean {
  return getGeminiKey().length > 0;
}

export interface FirebaseConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  measurementId?: string;
}

export function getFirebaseConfig(): FirebaseConfig | null {
  const raw = localStorage.getItem(FIREBASE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setFirebaseConfig(json: string): FirebaseConfig {
  const parsed = JSON.parse(json);
  if (!parsed.projectId || !parsed.apiKey || !parsed.appId) {
    throw new Error('JSON inválido: precisa de projectId, apiKey e appId');
  }
  localStorage.setItem(FIREBASE_KEY, JSON.stringify(parsed));
  return parsed;
}

export function clearFirebaseConfig(): void {
  localStorage.removeItem(FIREBASE_KEY);
}

export function hasFirebaseConfig(): boolean {
  return getFirebaseConfig() !== null;
}
