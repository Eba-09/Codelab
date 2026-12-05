'use client';

import { arrayRemove, arrayUnion, deleteField, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

/**
 * Firestore бүтэц:
 * users/{uid}: {
 *   displayName, email, photoURL,
 *   solved: number[], watched: number[],
 *   solvedAt: { [problemId]: timestamp },   // хэзээ бодсон (багшийн самбарын түүхэнд)
 *   lastActiveAt: timestamp,                // сүүлд идэвхтэй (өдөрт ихдээ 1 удаа шинэчлэгдэнэ)
 *   createdAt, updatedAt,
 *   student: boolean                        // зөвхөн админ тавина
 * }
 */
export const PROGRESS_FIELDS = ['solved', 'watched'];

export const userRef = (db, uid) => doc(db, 'users', uid);

const sameDay = (ts) => {
  const d = ts?.toDate?.();
  return d ? d.toDateString() === new Date().toDateString() : false;
};

/**
 * Нэвтэрсний дараа: хэрэглэгчийн doc байхгүй бол үүсгэнэ, байвал
 * төхөөрөмж дээрх (бүртгэлгүй үеийн) ахицыг нэгтгэнэ.
 * Нэгтгэсэн шинэ зүйлсийн тоог буцаана.
 */
export async function ensureUserDoc(db, user, local) {
  const ref = userRef(db, user.uid);
  const snap = await getDoc(ref);
  const profile = {
    displayName: user.displayName ?? '',
    email: user.email ?? '',
    photoURL: user.photoURL ?? null,
  };

  if (!snap.exists()) {
    await setDoc(ref, {
      ...profile,
      solved: [...local.solved],
      watched: [...local.watched],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
    });
    return local.solved.size + local.watched.size;
  }

  const data = snap.data();
  const patch = {};
  let added = 0;
  for (const field of PROGRESS_FIELDS) {
    const remote = new Set(data[field] ?? []);
    const missing = [...local[field]].filter((id) => !remote.has(id));
    if (missing.length) {
      patch[field] = arrayUnion(...missing);
      added += missing.length;
    }
  }
  // Google профайл (нэр, зураг) өөрчлөгдсөн бол шинэчилнэ
  for (const [k, v] of Object.entries(profile)) if (v && data[k] !== v) patch[k] = v;
  // "Сүүлд идэвхтэй" — өдөрт ихдээ 1 бичилт
  if (!sameDay(data.lastActiveAt)) patch.lastActiveAt = serverTimestamp();

  if (Object.keys(patch).length) await updateDoc(ref, { ...patch, updatedAt: serverTimestamp() });
  return added;
}

/**
 * Нэг бичилтээр: жагсаалт + огноо + сүүлд идэвхтэй.
 * `merge` ашигладаг тул хэрэглэгчийн doc хараахан үүсээгүй байсан ч (нэгтгэл амжилтгүй болсон г.м.) бичигдэнэ.
 */
export function toggleProgress(db, uid, field, id, add) {
  const patch = {
    [field]: add ? arrayUnion(id) : arrayRemove(id),
    updatedAt: serverTimestamp(),
    lastActiveAt: serverTimestamp(),
  };
  if (field === 'solved') patch.solvedAt = { [id]: add ? serverTimestamp() : deleteField() };
  return setDoc(userRef(db, uid), patch, { merge: true });
}

/** Нэр шинэчлэх. Doc хараахан үүсээгүй байж болох тул merge ашиглана. */
export function updateUserName(db, uid, displayName) {
  return setDoc(userRef(db, uid), { displayName, updatedAt: serverTimestamp() }, { merge: true });
}
