'use client';

/**
 * Админ самбарын Firestore үйлдлүүд. Зөвхөн /admin хуудсанд ачаалагдана.
 * Уншилтын зардлыг бага байлгахын тулд:
 * - Тоолохдоо getCountFromServer (1000 бичлэг тутамд ~1 уншилт)
 * - Жагсаалтыг 25-аар хуудаслана
 * - Хайлтыг Firestore дээр prefix query-ээр хийнэ (бүх хэрэглэгчийг татахгүй)
 */
import {
  Timestamp,
  collection,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
  doc,
} from 'firebase/firestore';
import { getFirebase } from './firebase';

const PAGE = 25;
const users = () => collection(getFirebase().db, 'users');

const toUser = (d) => {
  const x = d.data();
  return {
    id: d.id,
    displayName: x.displayName ?? '',
    email: x.email ?? '',
    photoURL: x.photoURL ?? null,
    student: x.student === true,
    solved: x.solved ?? [],
    watched: x.watched ?? [],
    createdAt: x.createdAt?.toDate?.() ?? null,
    lastActiveAt: x.lastActiveAt?.toDate?.() ?? x.updatedAt?.toDate?.() ?? null,
    // { problemId: Date } — огноо хадгалж эхлэхээс өмнөх бодлогод огноо байхгүй
    solvedAt: Object.fromEntries(Object.entries(x.solvedAt ?? {}).map(([k, v]) => [k, v?.toDate?.() ?? null])),
  };
};

export async function fetchStats() {
  const weekAgo = Timestamp.fromDate(new Date(Date.now() - 7 * 24 * 3600 * 1000));
  const [total, students, recent] = await Promise.all([
    getCountFromServer(users()),
    getCountFromServer(query(users(), where('student', '==', true))),
    getCountFromServer(query(users(), where('createdAt', '>=', weekAgo))),
  ]);
  return { total: total.data().count, students: students.data().count, newThisWeek: recent.data().count };
}

/** Сүүлд бүртгүүлсэн хэрэглэгчид, хуудаслалттай */
export async function fetchUsers(cursor = null) {
  const q = cursor
    ? query(users(), orderBy('createdAt', 'desc'), startAfter(cursor), limit(PAGE))
    : query(users(), orderBy('createdAt', 'desc'), limit(PAGE));
  const snap = await getDocs(q);
  return {
    items: snap.docs.map(toUser),
    cursor: snap.docs[snap.docs.length - 1] ?? null,
    hasMore: snap.docs.length === PAGE,
  };
}

export async function fetchStudents() {
  const snap = await getDocs(query(users(), where('student', '==', true)));
  return snap.docs.map(toUser).sort((a, b) => a.displayName.localeCompare(b.displayName, 'mn'));
}

/** И-мэйл эсвэл нэрийн эхлэлээр хайна (Firestore prefix query) */
export async function searchUsers(term) {
  const t = term.trim();
  if (!t) return [];
  const prefix = (field, value) =>
    getDocs(query(users(), orderBy(field), where(field, '>=', value), where(field, '<=', `${value}`), limit(20)));

  const cap = t.charAt(0).toUpperCase() + t.slice(1);
  const variants = [...new Set([t, cap, t.toLowerCase()])];
  const snaps = await Promise.all([prefix('email', t.toLowerCase()), ...variants.map((v) => prefix('displayName', v))]);

  const map = new Map();
  snaps.forEach((s) => s.docs.forEach((d) => map.set(d.id, toUser(d))));
  return [...map.values()];
}

export function setStudent(uid, student) {
  return updateDoc(doc(getFirebase().db, 'users', uid), { student, updatedAt: serverTimestamp() });
}
