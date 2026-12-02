import { LEVELS, TOPICS } from '@/data/topics';

const pad = (n) => String(n).padStart(2, '0');
export const fmtDate = (d) => (d ? `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}` : '—');

export const INACTIVE_DAYS = 7;

export function daysSince(d) {
  if (!d) return null;
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  return Math.round((start(new Date()) - start(d)) / 86400000);
}

export function relativeDay(d) {
  const n = daysSince(d);
  if (n === null) return 'Мэдээлэлгүй';
  if (n <= 0) return 'Өнөөдөр';
  if (n === 1) return 'Өчигдөр';
  return `${n} хоногийн өмнө`;
}

export const isInactive = (u) => {
  const n = daysSince(u.lastActiveAt);
  return n === null || n >= INACTIVE_DAYS;
};

/** Бодлогын сангаас ашиглагдаж буй сэдвүүд (дарааллаараа) */
export const usedTopics = (problems) => Object.keys(TOPICS).filter((t) => problems.some((p) => p.topics.includes(t)));

/** Нэг сурагчийн ахицын хураангуй */
export function summarize(user, problems, topics) {
  const solved = new Set(user.solved);
  const byLevel = Object.fromEntries(Object.keys(LEVELS).map((k) => [k, { done: 0, total: 0 }]));
  const byTopic = Object.fromEntries(topics.map((t) => [t, { done: 0, total: 0 }]));
  let total = 0;
  for (const p of problems) {
    const done = solved.has(p.id);
    if (done) total += 1;
    byLevel[p.level].total += 1;
    if (done) byLevel[p.level].done += 1;
    for (const t of p.topics) {
      if (!byTopic[t]) continue;
      byTopic[t].total += 1;
      if (done) byTopic[t].done += 1;
    }
  }
  for (const v of Object.values(byTopic)) v.pct = v.total ? Math.round((v.done / v.total) * 100) : 0;
  return { total, byLevel, byTopic };
}

/** Бодлого бүрийг хэдэн сурагч бодсон */
export function problemStats(students, problems) {
  const n = students.length || 1;
  const sets = students.map((s) => new Set(s.solved));
  return problems.map((p) => {
    const solvedBy = sets.reduce((acc, s) => acc + (s.has(p.id) ? 1 : 0), 0);
    return { ...p, solvedBy, pct: Math.round((solvedBy / n) * 100) };
  });
}

/** Excel-д нээгдэх CSV (UTF-8 BOM — монгол үсэг зөв харагдана) */
export function buildCsv(students, problems, lessons, topics) {
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = [
    'Нэр',
    'И-мэйл',
    'Бүртгүүлсэн',
    'Сүүлд идэвхтэй',
    'Нийт бодсон',
    ...Object.values(LEVELS).map((l) => l.label),
    'Үзсэн хичээл',
    ...topics.map((t) => TOPICS[t].label),
  ];
  const rows = students.map((u) => {
    const s = summarize(u, problems, topics);
    return [
      u.displayName,
      u.email,
      fmtDate(u.createdAt),
      fmtDate(u.lastActiveAt),
      s.total,
      ...Object.keys(LEVELS).map((k) => s.byLevel[k].done),
      `${u.watched.length}/${lessons.length}`,
      ...topics.map((t) => `${s.byTopic[t].done}/${s.byTopic[t].total}`),
    ];
  });
  return '﻿' + [header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
}

export function downloadText(filename, text, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Heatmap нүдний өнгө (0% → цайвар, 100% → үндсэн цэнхэр) */
export function heatColor(pct) {
  if (pct <= 0) return { bg: '#F1F5FC', fg: '#94A3C4' };
  const a = 0.12 + (pct / 100) * 0.88;
  return { bg: `rgba(30,99,233,${a.toFixed(2)})`, fg: pct >= 55 ? '#fff' : '#1446B0' };
}
