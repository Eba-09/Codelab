'use client';

import { useCallback } from 'react';
import { STORAGE_KEYS, useAuth } from '@/context/AuthContext';

/**
 * Ахиц (бодсон бодлого, үзсэн хичээл).
 * Интерфейс өмнөхтэйгөө адил: { set, has, toggle, ready, size }.
 * Нэвтэрсэн бол Firestore, нэвтрээгүй бол localStorage-оос ажиллана — AuthContext шийднэ.
 */
export default function useLocalSet(key) {
  const { progress, progressReady, toggle: toggleProgress } = useAuth();
  const field = key === STORAGE_KEYS.watched ? 'watched' : 'solved';
  const set = progress[field];

  const has = useCallback((id) => set.has(id), [set]);
  const toggle = useCallback((id) => toggleProgress(key, id), [toggleProgress, key]);

  return { set, has, toggle, ready: progressReady, size: set.size };
}

export { STORAGE_KEYS };
