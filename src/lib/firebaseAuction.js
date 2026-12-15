import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, onSnapshot } from 'firebase/firestore';
import { getDatabase, ref as rtdbRef, onValue } from 'firebase/database';

const CLIENT_CFG_CACHE_KEY = 'ag_fb_client_cfg_v2';
const CLIENT_CFG_NEG_TTL_MS = 10 * 60 * 1000;

let cachedTransport = null;
let transportPromise = null;

function initFromCfg(cfg) {
  if (!cfg?.apiKey || !cfg?.projectId) return null;
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(cfg);
  if (cfg.databaseURL) {
    try {
      cachedTransport = { mode: 'rtdb', rtdb: getDatabase(app, cfg.databaseURL) };
      return cachedTransport;
    } catch {}
  }
  cachedTransport = { mode: 'firestore', db: getFirestore(app) };
  return cachedTransport;
}

async function resolveClientTransport() {
  if (cachedTransport) return cachedTransport;
  if (transportPromise) return transportPromise;

  transportPromise = (async () => {
    try {
      const envCfg = {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID,
        databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL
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

      // Load public Firebase Web config (including RTDB URL if enabled) once per session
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

  return transportPromise;
}

export function subscribeLivePulse(roomId, onPulse, onUnavailable) {
  if (!roomId) {
    onUnavailable?.();
    return () => {};
  }
  let cancelled = false;
  let unsubLive = null;

  resolveClientTransport()
    .then((transport) => {
      if (cancelled) return;
      if (!transport) {
        onUnavailable?.();
        return;
      }
      if (transport.mode === 'rtdb' && transport.rtdb) {
        const nodeRef = rtdbRef(transport.rtdb, `auction_live/${String(roomId)}`);
        unsubLive = onValue(
          nodeRef,
          (snap) => {
            if (!cancelled && snap.exists()) {
              const val = snap.val();
              if (val) onPulse?.(val);
            }
          },
          () => {
            if (!cancelled) onUnavailable?.();
          }
        );
        return;
      }
      const docRef = doc(transport.db, 'auction_live', String(roomId));
      unsubLive = onSnapshot(
        docRef,
        (snap) => {
          if (!cancelled && snap.exists()) {
            onPulse?.(snap.data());
          }
        },
        () => {
          if (!cancelled) onUnavailable?.();
        }
      );
    })
    .catch(() => {
      if (!cancelled) onUnavailable?.();
    });

  return () => {
    cancelled = true;
    if (typeof unsubLive === 'function') {
      try { unsubLive(); } catch {}
    }
  };
}
