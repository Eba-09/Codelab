import 'server-only';
import { siteConfig } from '@/config/site';
import { runnerConfig } from '@/config/runner';

/**
 * Код ажиллуулах эрх шалгах — service account ШААРДАХГҮЙ.
 *
 * Хэрэглэгчийн Firebase ID token-оор Firestore REST API-аас өөрийнх нь doc-ийг уншина:
 *  - Token хуурамч/хугацаа дууссан бол Firestore 401/403 буцаана → нэвтрээгүй гэж үзнэ.
 *  - Амжилттай бол doc-ийн `student` талбарыг шалгана (үүнийг зөвхөн админ тавина).
 * Ажиллуулалт бүрт 1 уншилт зарцуулна.
 */
const PROJECT = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const ADMINS = (siteConfig.admins ?? []).map((e) => e.toLowerCase());

function decodeJwt(token) {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

export class AccessError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function checkRunAccess(request) {
  // Локал хөгжүүлэлтэд эрх шалгалтыг алгасах боломж (production-д хэзээ ч ажиллахгүй)
  if (process.env.NODE_ENV !== 'production' && process.env.RUNNER_SKIP_AUTH === 'true') {
    return { uid: 'dev', email: 'dev@local' };
  }

  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const claims = token && decodeJwt(token);
  if (!claims?.user_id) throw new AccessError(401, 'Код ажиллуулахын тулд нэвтэрнэ үү.');
  if (claims.aud !== PROJECT) throw new AccessError(401, 'Буруу токен.');

  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/users/${encodeURIComponent(claims.user_id)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(8000) });

  if (res.status === 401 || res.status === 403) throw new AccessError(401, 'Нэвтрэлтийн хугацаа дууссан. Дахин нэвтэрнэ үү.');
  if (res.status === 404) throw new AccessError(403, 'Таны бүртгэл олдсонгүй.');
  if (!res.ok) throw new AccessError(502, 'Эрх шалгаж чадсангүй. Дахин оролдоно уу.');

  const doc = await res.json();
  const isStudent = doc?.fields?.student?.booleanValue === true;
  // Firestore токеныг баталгаажуулсан тул доорх claims-д итгэж болно
  const isAdmin = claims.email_verified === true && ADMINS.includes(String(claims.email || '').toLowerCase());

  if (runnerConfig.studentsOnly && !isStudent && !isAdmin) {
    throw new AccessError(403, 'Код ажиллуулах нь сургалтын сурагчдад зориулагдсан.');
  }
  return { uid: claims.user_id, email: claims.email };
}

/* ───────── Хурдны хязгаар (сервер instance бүрийн санах ойд) ─────────
 * 20–40 сурагчид хангалттай. Serverless instance дахин эхлэхэд тэглэгдэнэ.
 */
const buckets = new Map();
const MIN_INTERVAL_MS = 3000;
const DAILY_LIMIT = 300;

export function checkRateLimit(uid) {
  const now = Date.now();
  const day = new Date().toISOString().slice(0, 10);
  const b = buckets.get(uid) ?? { last: 0, day, count: 0 };
  if (b.day !== day) {
    b.day = day;
    b.count = 0;
  }
  if (now - b.last < MIN_INTERVAL_MS) throw new AccessError(429, 'Хэт олон удаа ажиллууллаа. 3 секунд хүлээгээд дахин оролдоно уу.');
  if (b.count >= DAILY_LIMIT) throw new AccessError(429, 'Өнөөдрийн ажиллуулах хязгаар дууслаа. Маргааш дахин оролдоно уу.');
  b.last = now;
  b.count += 1;
  buckets.set(uid, b);
  if (buckets.size > 5000) buckets.clear();
}
