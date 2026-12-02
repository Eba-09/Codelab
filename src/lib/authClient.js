'use client';

/**
 * Firebase-тэй харьцах бүх үйлдэл нэг дор.
 * AuthContext үүнийг `await import('@/lib/authClient')` гэж хэрэгтэй үед нь ачаална
 * → webpack тусдаа chunk болгоно, анхны ачааллад орохгүй.
 */
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  updateProfile,
} from 'firebase/auth';
import { onSnapshot } from 'firebase/firestore';
import { getFirebase } from './firebase';
import { ensureUserDoc, toggleProgress, updateUserName, userRef } from './userData';

const fb = () => getFirebase();

export function watchAuth(callback) {
  return onAuthStateChanged(fb().auth, callback);
}

export function watchUserDoc(uid, onData, onError) {
  return onSnapshot(userRef(fb().db, uid), (snap) => onData(snap.data() ?? {}), onError);
}

export const mergeLocalProgress = (user, local) => ensureUserDoc(fb().db, user, local);

export const setProgress = (uid, field, id, add) => toggleProgress(fb().db, uid, field, id, add);

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    await signInWithPopup(fb().auth, provider);
  } catch (err) {
    if (err?.code === 'auth/popup-blocked') return signInWithRedirect(fb().auth, provider);
    throw err;
  }
  return undefined;
}

export const signInWithEmail = (email, password) => signInWithEmailAndPassword(fb().auth, email.trim(), password);

export async function signUp({ name, email, password }) {
  const { auth, db } = fb();
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const displayName = name.trim();
  await updateProfile(cred.user, { displayName });
  // Firestore бичилтийг хүлээхгүй — сүлжээ удаан үед цонх гацахгүй (Firestore өөрөө дахин оролдоно)
  updateUserName(db, cred.user.uid, displayName).catch((err) => console.error('[auth] name', err));
  sendEmailVerification(cred.user).catch(() => {});
  return cred.user;
}

export const resetPassword = (email) => sendPasswordResetEmail(fb().auth, email.trim());

export const signOut = () => fbSignOut(fb().auth);

/** Серверт (/api/run) өөрийгөө таниулах токен */
export const getIdToken = () => fb().auth.currentUser?.getIdToken() ?? Promise.resolve(null);

export async function updateName(name) {
  const { auth, db } = fb();
  await updateProfile(auth.currentUser, { displayName: name });
  await updateUserName(db, auth.currentUser.uid, name);
}
