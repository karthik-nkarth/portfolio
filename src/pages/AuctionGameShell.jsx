import React, { useCallback, useEffect, useRef, useState } from 'react';

function getLoadedSharedVendorMap() {
  if (typeof document === 'undefined') return {};
  const map = {};
  const nodes = document.querySelectorAll('link[rel="modulepreload"][href*="/assets/"], script[src*="/assets/"]');
  for (const el of nodes) {
    const rawUrl = el.getAttribute('href') || el.getAttribute('src') || '';
    let pathname = rawUrl;
    try {
      pathname = new URL(rawUrl, window.location.origin).pathname;
    } catch {
      pathname = rawUrl;
    }
    if (/\/assets\/vendor-[^/]+\.js$/.test(pathname)) map.vendor = pathname;
    else if (/\/assets\/framer-[^/]+\.js$/.test(pathname)) map.framer = pathname;
    else if (/\/assets\/firebase-[^/]+\.js$/.test(pathname)) map.firebase = pathname;
  }
  return map;
}

function loadStylesheet(href) {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || !href) return resolve(false);
    const existing = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).find((lnk) => {
      const val = lnk.getAttribute('href') || '';
      return val === href || val.endsWith(href);
    });
    if (existing) return resolve(true);

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.setAttribute('data-auction-hot-css', '1');
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };
    const timer = setTimeout(() => finish(true), 2500);
    link.onload = () => {
      clearTimeout(timer);
      finish(true);
    };
    link.onerror = () => {
      clearTimeout(timer);
      finish(false);
    };
    document.head.appendChild(link);
  });
}

function cleanupOldAuctionStyles(activeCssUrls = []) {
  if (typeof document === 'undefined' || !Array.isArray(activeCssUrls) || activeCssUrls.length === 0) return;
  const activeSet = new Set(activeCssUrls);
  const links = document.querySelectorAll('link[rel="stylesheet"][href*="/assets/AuctionGame-"]');
  for (const lnk of links) {
    const href = lnk.getAttribute('href') || '';
    let pathname = href;
    try {
      pathname = new URL(href, window.location.origin).pathname;
    } catch {
      pathname = href;
    }
    if (!activeSet.has(href) && !activeSet.has(pathname)) {
      lnk.remove();
    }
  }
}

export default function AuctionGameShell() {
  const [activeBundle, setActiveBundle] = useState({
    Component: null,
    version: null,
    cssUrls: [],
    swapSeq: 0,
    bridgeSnapshot: null
  });

  const initialSharedChunksRef = useRef(null);
  const readBridgeRef = useRef(null);
  const preloadedSwapRef = useRef(null);
  const preloadPromiseRef = useRef(null);
  const preloadTargetRef = useRef(null);
  const mountedVersionRef = useRef(null);

  useEffect(() => {
    initialSharedChunksRef.current = getLoadedSharedVendorMap();
    let alive = true;
    import('./AuctionGame').then((mod) => {
      if (!alive || !mod?.default) return;
      const ver = mod.AUCTION_APP_VERSION || mod.default?.AUCTION_APP_VERSION || null;
      mountedVersionRef.current = ver;
      setActiveBundle({
        Component: mod.default,
        version: ver,
        cssUrls: [],
        swapSeq: 1,
        bridgeSnapshot: null
      });
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (activeBundle.swapSeq > 1 && activeBundle.cssUrls?.length > 0) {
      cleanupOldAuctionStyles(activeBundle.cssUrls);
    }
  }, [activeBundle.swapSeq, activeBundle.cssUrls]);

  const preloadUiUpdate = useCallback((targetVersion) => {
    if (import.meta.env.DEV) return Promise.resolve(null);
    if (targetVersion && targetVersion === mountedVersionRef.current) return Promise.resolve(null);
    if (preloadedSwapRef.current && (!targetVersion || preloadedSwapRef.current.version === targetVersion)) {
      return Promise.resolve(preloadedSwapRef.current);
    }
    if (preloadPromiseRef.current && (!targetVersion || preloadTargetRef.current === targetVersion)) {
      return preloadPromiseRef.current;
    }

    preloadTargetRef.current = targetVersion || 'latest';
    const promise = (async () => {
      try {
        const res = await fetch(`/auction-manifest.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return null;
        const manifest = await res.json().catch(() => null);
        if (!manifest?.js) return null;
        if (manifest.appVersion && manifest.appVersion === mountedVersionRef.current) {
          return null;
        }

        // Guard against duplicate React runtime if a dependency chunk hash changed
        const initialShared = initialSharedChunksRef.current || {};
        const nextShared = manifest.sharedVendorChunks || {};
        const sharedMismatch = Object.keys(initialShared).some(
          (k) => initialShared[k] && nextShared[k] && initialShared[k] !== nextShared[k]
        );
        if (sharedMismatch) {
          const fallback = { requiresFullReload: true, version: manifest.appVersion || targetVersion };
          preloadedSwapRef.current = fallback;
          return fallback;
        }

        const cssList = Array.isArray(manifest.css) ? manifest.css : [];
        await Promise.all(cssList.map((href) => loadStylesheet(href)));

        const sep = manifest.js.includes('?') ? '&' : '?';
        const mod = await import(/* @vite-ignore */ `${manifest.js}${sep}v=${encodeURIComponent(manifest.appVersion || Date.now())}`);
        if (!mod?.default) return null;

        const ready = {
          version: manifest.appVersion || targetVersion,
          Component: mod.default,
          cssUrls: cssList,
          requiresFullReload: false
        };
        preloadedSwapRef.current = ready;
        return ready;
      } catch {
        return null;
      } finally {
        if (preloadPromiseRef.current === promise) {
          preloadPromiseRef.current = null;
        }
      }
    })();

    preloadPromiseRef.current = promise;
    return promise;
  }, []);

  const applyUiUpdateNow = useCallback(
    async (targetVersion, immediateSnapshot = null) => {
      const ready = await preloadUiUpdate(targetVersion);
      if (!ready) return false;
      if (ready.requiresFullReload) {
        if (typeof window !== 'undefined') window.location.reload();
        return true;
      }
      if (!ready.Component || ready.version === mountedVersionRef.current) return false;

      const snapshot = immediateSnapshot || (typeof readBridgeRef.current === 'function' ? readBridgeRef.current() : null);
      preloadedSwapRef.current = null;
      mountedVersionRef.current = ready.version;
      setActiveBundle((prev) => ({
        Component: ready.Component,
        version: ready.version,
        cssUrls: ready.cssUrls || [],
        swapSeq: prev.swapSeq + 1,
        bridgeSnapshot: snapshot
      }));
      return true;
    },
    [preloadUiUpdate]
  );

  if (!activeBundle.Component) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const ActiveComponent = activeBundle.Component;
  return (
    <ActiveComponent
      key={`ag-swap-${activeBundle.swapSeq}`}
      initialBridge={activeBundle.bridgeSnapshot}
      readBridgeRef={readBridgeRef}
      onServerVersionSeen={preloadUiUpdate}
      onApplyUiUpdate={applyUiUpdateNow}
    />
  );
}
