import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref as rtdbRef, onValue } from 'firebase/database';

const CLIENT_CFG_CACHE_KEY = 'ag_fb_client_cfg_v3';
const CLIENT_CFG_NEG_TTL_MS = 10 * 60 * 1000;

let cachedRtdb = null;
let rtdbPromise = null;

function initFromCfg(cfg) {
  if (!cfg?.databaseURL) return null;
  try {
    const rtdbCfg = {
      databaseURL: cfg.databaseURL,
      ...(cfg.projectId ? { projectId: cfg.projectId } : {}),
      ...(cfg.apiKey ? { apiKey: cfg.apiKey } : {})
    };
    const app = getApps().length > 0 ? getApps()[0] : initializeApp(rtdbCfg);
    cachedRtdb = getDatabase(app, cfg.databaseURL);
    return cachedRtdb;
  } catch {
    return null;
  }
}

async function resolveClientRtdb() {
  if (cachedRtdb) return cachedRtdb;
  if (rtdbPromise) return rtdbPromise;

  rtdbPromise = (async () => {
    try {
      const envCfg = {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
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

  return rtdbPromise;
}

export function subscribeLivePulse(roomId, onPulse, onUnavailable) {
  if (!roomId) {
    onUnavailable?.();
    return () => {};
  }
  let cancelled = false;
  let unsubLive = null;

  resolveClientRtdb()
    .then((rtdb) => {
      if (cancelled) return;
      if (!rtdb) {
        onUnavailable?.();
        return;
      }
      const nodeRef = rtdbRef(rtdb, `auction_live/${String(roomId)}`);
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
