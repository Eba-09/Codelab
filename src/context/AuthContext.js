'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Alert, Snackbar } from '@mui/material';
import { isFirebaseConfigured } from '@/lib/firebaseConfig';
import { siteConfig } from '@/config/site';

/**
 * Нэвтрэлт + ахиц (бодсон бодлого, үзсэн хичээл).
 * - Нэвтрээгүй: ахиц localStorage-д.
 * - Нэвтэрсэн:  ахиц Firestore-д, бүх төхөөрөмж дээр синк.
 * - Нэвтрэх мөчид localStorage-ийн ахиц бүртгэл рүү нэгтгэгдэнэ.
 *
 * Гүйцэтгэл: Firebase (~150 KB) анхны ачааллад ОРОХГҮЙ.
 * - Хэзээ ч нэвтэрч байгаагүй зочин → Firebase огт татагдахгүй ("Нэвтрэх" дарахад л ачаална).
 * - Өмнө нь нэвтэрсэн хэрэглэгч → хуудас гарсны дараа ар талд ачаална.
 */

// localStorage түлхүүр ↔ Firestore талбар. Түлхүүрийн нэрийг бүү соль — хэрэглэгчдийн хуучин ахиц алдагдана.
export const STORAGE_KEYS = {
  solved: 'algoacademy:solved',
  watched: 'algoacademy:watched',
};
const SESSION_FLAG = 'codelab:signed-in';
const FIELD_BY_KEY = Object.fromEntries(Object.entries(STORAGE_KEYS).map(([field, key]) => [key, field]));
const EMPTY = { solved: new Set(), watched: new Set() };
const ADMINS = (siteConfig.admins ?? []).map((e) => e.toLowerCase());

// Нэвтрэх цонх зөвхөн анх нээгдэх үед ачаалагдана
const AuthDialog = dynamic(() => import('@/components/auth/AuthDialog'), { ssr: false });

const storage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      if (value == null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch {
      /* private mode */
    }
  },
};
function readLocal(key) {
  try {
    const arr = JSON.parse(storage.get(key) || '[]');
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}
const writeLocal = (key, set) => storage.set(key, set.size ? JSON.stringify([...set]) : null);
const readAllLocal = () => ({ solved: readLocal(STORAGE_KEYS.solved), watched: readLocal(STORAGE_KEYS.watched) });

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [profile, setProfile] = useState(null);

  const [local, setLocal] = useState(EMPTY);
  const [localReady, setLocalReady] = useState(false);
  const [remote, setRemote] = useState(EMPTY);
  const [remoteReady, setRemoteReady] = useState(false);

  const [dialog, setDialog] = useState({ open: false, mode: 'signin', mounted: false });
  const [toast, setToast] = useState(null);

  const localRef = useRef(local);
  localRef.current = local;
  const clientPromise = useRef(null);
  const unsubs = useRef({ auth: null, doc: null });

  const notify = useCallback((message, severity = 'success') => setToast({ message, severity, key: Date.now() }), []);

  /** Firebase-ийг ачаалж, нэвтрэлтийн төлөвийг сонсож эхэлнэ (нэг л удаа). */
  const ensureClient = useCallback(() => {
    if (!isFirebaseConfigured) return Promise.reject(new Error('Firebase тохируулагдаагүй'));
    if (clientPromise.current) return clientPromise.current;

    clientPromise.current = import('@/lib/authClient').then((client) => {
      unsubs.current.auth = client.watchAuth(async (u) => {
        unsubs.current.doc?.();
        unsubs.current.doc = null;
        setUser(u);
        setRemote(EMPTY);
        setRemoteReady(false);
        setProfile(null);
        setAuthLoading(false);
        storage.set(SESSION_FLAG, u ? '1' : null);
        if (!u) return;

        unsubs.current.doc = client.watchUserDoc(
          u.uid,
          (d) => {
            setRemote({ solved: new Set(d.solved ?? []), watched: new Set(d.watched ?? []) });
            setProfile({ displayName: d.displayName || u.displayName || '', student: d.student === true, createdAt: d.createdAt ?? null });
            setRemoteReady(true);
          },
          (err) => {
            console.error('[auth] snapshot', err);
            setRemoteReady(true);
          },
        );

        try {
          const added = await client.mergeLocalProgress(u, readAllLocal());
          Object.values(STORAGE_KEYS).forEach((k) => writeLocal(k, new Set()));
          setLocal({ solved: new Set(), watched: new Set() });
          if (added > 0) notify(`Таны төхөөрөмж дээрх ${added} ахиц бүртгэлд нэгтгэгдлээ.`);
        } catch (err) {
          // Амжилтгүй бол localStorage-ийг устгахгүй — дараагийн нэвтрэлтэд дахин нэгтгэнэ
          console.error('[auth] merge', err);
        }
      });
      return client;
    });
    clientPromise.current.catch(() => {
      clientPromise.current = null;
      setAuthLoading(false);
    });
    return clientPromise.current;
  }, [notify]);

  // ───── Эхлэл ─────
  useEffect(() => {
    setLocal(readAllLocal());
    setLocalReady(true);
    const onStorage = (e) => {
      if (!e.key || FIELD_BY_KEY[e.key]) setLocal(readAllLocal());
    };
    window.addEventListener('storage', onStorage);

    if (isFirebaseConfigured) {
      if (storage.get(SESSION_FLAG)) {
        // Өмнө нь нэвтэрсэн — хуудас зурагдсаны дараа ар талд ачаална
        const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 1));
        idle(() => ensureClient().catch(() => {}));
      } else {
        setAuthLoading(false); // Зочин — Firebase хэрэггүй
      }
    }

    const current = unsubs.current;
    return () => {
      window.removeEventListener('storage', onStorage);
      current.doc?.();
      current.auth?.();
    };
  }, [ensureClient]);

  // ───── Үйлдлүүд ─────
  const withClient = useCallback((fn) => async (...args) => fn(await ensureClient(), ...args), [ensureClient]);

  const openAuth = useCallback(
    (mode = 'signin') => {
      setDialog({ open: true, mode, mounted: true });
      ensureClient().catch(() => {}); // цонх нээгдэх зуур Firebase-ийг урьдчилан ачаална
    },
    [ensureClient],
  );
  const closeAuth = useCallback(() => setDialog((d) => ({ ...d, open: false })), []);

  const signInWithGoogle = useMemo(() => withClient((c) => c.signInWithGoogle()), [withClient]);
  const signInWithEmail = useMemo(() => withClient((c, email, pw) => c.signInWithEmail(email, pw)), [withClient]);
  const signUp = useMemo(() => withClient((c, form) => c.signUp(form)), [withClient]);
  const resetPassword = useMemo(() => withClient((c, email) => c.resetPassword(email)), [withClient]);
  const updateName = useMemo(() => withClient((c, name) => c.updateName(name)), [withClient]);
  const getIdToken = useMemo(() => withClient((c) => c.getIdToken()), [withClient]);
  const signOut = useMemo(
    () =>
      withClient(async (c) => {
        await c.signOut();
        notify('Системээс гарлаа.', 'info');
      }),
    [withClient, notify],
  );

  const toggle = useCallback(
    (key, id) => {
      const field = FIELD_BY_KEY[key];
      if (!field) return;
      if (user) {
        const add = !remote[field].has(id);
        // Firestore локал өөрчлөлтийг snapshot-оор шууд буцаадаг тул UI тэр даруй шинэчлэгдэнэ
        ensureClient()
          .then((c) => c.setProgress(user.uid, field, id, add))
          .catch((err) => {
            console.error('[progress] toggle', err?.code, err);
            notify(
              err?.code === 'permission-denied'
                ? 'Хадгалах эрхгүй байна (Firestore rules). Админ firestore.rules-ийг Firebase console-д Publish хийх шаардлагатай.'
                : err?.code === 'unavailable'
                  ? 'Хадгалж чадсангүй. Интернэт холболтоо шалгана уу.'
                  : `Хадгалж чадсангүй (${err?.code || err?.message || 'алдаа'}).`,
              'error',
            );
          });
        return;
      }
      const next = new Set(localRef.current[field]);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      writeLocal(key, next);
      setLocal((prev) => ({ ...prev, [field]: next }));
    },
    [user, remote, notify, ensureClient],
  );

  const progress = user ? remote : local;
  const progressReady = !authLoading && (user ? remoteReady : localReady);
  const isAdmin = Boolean(user?.emailVerified && ADMINS.includes((user.email ?? '').toLowerCase()));

  const value = useMemo(
    () => ({
      enabled: isFirebaseConfigured,
      user,
      profile,
      loading: authLoading,
      isStudent: profile?.student === true,
      isAdmin,
      progress,
      progressReady,
      toggle,
      openAuth,
      closeAuth,
      signInWithGoogle,
      signInWithEmail,
      signUp,
      resetPassword,
      updateName,
      getIdToken,
      signOut,
      notify,
    }),
    [user, profile, authLoading, isAdmin, progress, progressReady, toggle, openAuth, closeAuth, signInWithGoogle, signInWithEmail, signUp, resetPassword, updateName, getIdToken, signOut, notify],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {isFirebaseConfigured && dialog.mounted && <AuthDialog open={dialog.open} initialMode={dialog.mode} onClose={closeAuth} />}
      <Snackbar
        key={toast?.key}
        open={Boolean(toast)}
        autoHideDuration={4000}
        onClose={(_, reason) => reason !== 'clickaway' && setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {toast ? (
          <Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)} sx={{ borderRadius: 3 }}>
            {toast.message}
          </Alert>
        ) : (
          <span />
        )}
      </Snackbar>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth нь AuthProvider дотор ашиглагдах ёстой');
  return ctx;
}
