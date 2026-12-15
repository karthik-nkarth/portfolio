import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, onSnapshot } from 'firebase/firestore';

const CLIENT_CFG_CACHE_KEY = 'ag_fb_client_cfg_v1';
const CLIENT_CFG_NEG_TTL_MS = 10 * 60 * 1000;

let cachedDb = null;
let dbPromise = null;

function initFromCfg(cfg) {
  if (!cfg?.apiKey || !cfg?.projectId) return null;
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(cfg);
  cachedDb = getFirestore(app);
  return cachedDb;
}

async function resolveClientDb() {
  if (cachedDb) return cachedDb;
  if (dbPromise) return dbPromise;

  dbPromise = (async () => {
    try {
      const envCfg = {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID
      };
      const fromEnv = initFromCfg(envCfg);
      if (fromEnv) return fromEnv;

      try {
        const storedRaw = sessionStorage.getItem(CLIENT_CFG_CACHE_KEY);
        if (storedRaw) {
          const parsed = JSON.parse(storedRaw);
          if (parsed && parsed.ts && Date.now() - parsed.ts < CLIENT_CFG_NEG_TTL_MS) {
            return parsed.cfg ? initFromCfg(parsed.cfg) : null;
          }
        }
      } catch {}

      // Fallback for deployments (e.g. Vercel without VITE_FIREBASE_* baked at build time):
      // load public Web SDK identifiers dynamically from backend API once per session.
      const res = await fetch('/api/auction/client-config');
      if (!res.ok) {
        try { sessionStorage.setItem(CLIENT_CFG_CACHE_KEY, JSON.stringify({ ts: Date.now(), cfg: null })); } catch {}
        return null;
      }
      const data = await res.json().catch(() => null);
      try { sessionStorage.setItem(CLIENT_CFG_CACHE_KEY, JSON.stringify({ ts: Date.now(), cfg: data?.config || null })); } catch {}
      return initFromCfg(data?.config);
    } catch {
      return null;
    }
  })();

  return dbPromise;
}

export function subscribeLivePulse(roomId, onPulse, onUnavailable) {
  if (!roomId) {
    onUnavailable?.();
    return () => {};
  }
  let cancelled = false;
  let unsubSnapshot = null;

  resolveClientDb()
    .then((db) => {
      if (cancelled) return;
      if (!db) {
        onUnavailable?.();
        return;
      }
      const ref = doc(db, 'auction_live', String(roomId));
      unsubSnapshot = onSnapshot(
        ref,
        (snap) => {
          if (!cancelled && snap.exists()) {
            onPulse?.(snap.data());
          }
        },
        () => {
          // Fallback smoothly to HTTP delta polling if client Firestore read rules block direct access
          if (!cancelled) onUnavailable?.();
        }
      );
    })
    .catch(() => {
      if (!cancelled) onUnavailable?.();
    });

  return () => {
    cancelled = true;
    try {
      unsubSnapshot?.();
    } catch {}
  };
}
