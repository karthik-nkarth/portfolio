import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, onSnapshot } from 'firebase/firestore';

let cachedDb = null;
let initAttempted = false;

const PUBLIC_FIREBASE_FALLBACK = {
  apiKey: 'AIzaSyDHxu--hspHxXVgOa5NfiEq28hPsCySpJs',
  authDomain: 'knaray-portfolio.firebaseapp.com',
  projectId: 'knaray-portfolio',
  storageBucket: 'knaray-portfolio.firebasestorage.app',
  messagingSenderId: '719383775586',
  appId: '1:719383775586:web:d0f6bcdb30cc9c48d1043b'
};

function getClientDb() {
  if (initAttempted) return cachedDb;
  initAttempted = true;
  try {
    const cfg = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY || PUBLIC_FIREBASE_FALLBACK.apiKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || PUBLIC_FIREBASE_FALLBACK.authDomain,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || PUBLIC_FIREBASE_FALLBACK.projectId,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || PUBLIC_FIREBASE_FALLBACK.storageBucket,
      messagingSenderId:
        import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || PUBLIC_FIREBASE_FALLBACK.messagingSenderId,
      appId: import.meta.env.VITE_FIREBASE_APP_ID || PUBLIC_FIREBASE_FALLBACK.appId
    };
    if (!cfg.apiKey || !cfg.projectId) return null;
    const app = getApps().length > 0 ? getApps()[0] : initializeApp(cfg);
    cachedDb = getFirestore(app);
    return cachedDb;
  } catch {
    return null;
  }
}

export function subscribeLivePulse(roomId, onPulse, onUnavailable) {
  const db = getClientDb();
  if (!db || !roomId) {
    onUnavailable?.();
    return () => {};
  }
  try {
    const ref = doc(db, 'auction_live', String(roomId));
    return onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          onPulse?.(snap.data());
        }
      },
      () => {
        // Fallback smoothly to HTTP delta polling if client Firestore read rules block direct access
        onUnavailable?.();
      }
    );
  } catch {
    onUnavailable?.();
    return () => {};
  }
}
