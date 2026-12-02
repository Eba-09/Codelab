'use client';

import { getApp, getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { firebaseConfig, isFirebaseConfigured, useEmulator } from './firebaseConfig';

/**
 * ⚠ Энэ файлыг шууд (static) импортлохгүй — зөвхөн `authClient.js` / админ хуудсаар дамжиж,
 * хэрэгтэй үед ачаалагдана. Ингэснээр зочдод Firebase (~150 KB) огт татагдахгүй.
 */
let cached = null;

export function getFirebase() {
  if (!isFirebaseConfigured || typeof window === 'undefined') return null;
  if (cached) return cached;

  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  auth.languageCode = 'mn';

  if (useEmulator && !window.__fbEmu) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    window.__fbEmu = true;
  }

  cached = { app, auth, db };
  return cached;
}
