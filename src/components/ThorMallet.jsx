import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

function getSharedAudioCtx() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!window.__agThorAudioCtx) window.__agThorAudioCtx = new AC();
    const ctx = window.__agThorAudioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

function playMiniHammerSound(pitch = 1) {
  const ctx = getSharedAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.14);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);

    const bufSize = Math.floor(ctx.sampleRate * 0.11);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2600;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    noise.connect(filter).connect(nGain).connect(ctx.destination);
    noise.start(now);
  } catch {}
}

function playThorHelicopterSpin() {
  const ctx = getSharedAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const dur = 0.62;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);

    let phase = 0;
    let pink = 0;
    for (let i = 0; i < bufSize; i++) {
      const t = i / ctx.sampleRate;
      const p = t / dur;
      const chopHz = 5.5 + p * 9.5;
      phase += (2 * Math.PI * chopHz) / ctx.sampleRate;
      const bladeEnv = Math.pow(0.5 + 0.5 * Math.cos(phase), 3.2);
      const fade = Math.min(1, p * 4) * (1 - Math.max(0, (p - 0.88) / 0.12));
      const white = Math.random() * 2 - 1;
      pink = 0.92 * pink + 0.08 * white;
      const thump = Math.sin(phase * 2) * 0.25;
      data[i] = (pink * 2.2 + thump) * (0.12 + 0.88 * bladeEnv) * fade;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.Q.value = 1.2;
    lowpass.frequency.setValueAtTime(220, now);
    lowpass.frequency.exponentialRampToValueAtTime(620, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.85, now);
    noise.connect(lowpass).connect(gain).connect(ctx.destination);
    noise.start(now);
  } catch {}
}

function playFullThunderSound() {
  const ctx = getSharedAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const bufSize = Math.floor(ctx.sampleRate * 1.05);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.38));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(950, now);
    lowpass.frequency.exponentialRampToValueAtTime(110, now + 0.95);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.02);
    noise.connect(lowpass).connect(gain).connect(ctx.destination);
    noise.start(now);

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(95, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.35);
    subGain.gain.setValueAtTime(0.55, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    sub.connect(subGain).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.4);

    playMiniHammerSound(1.25);
  } catch {}
}

function drawLayeredBolt(ctx, x1, y1, x2, y2, displace, depth, thickness = 1) {
  const segments = [];
  function buildBranch(ax, ay, bx, by, disp, d) {
    if (d <= 0) {
      segments.push([ax, ay, bx, by, 0.5]);
      return;
    }
    const mx = (ax + bx) / 2 + (Math.random() - 0.5) * disp;
    const my = (ay + by) / 2 + (Math.random() - 0.5) * disp * 0.7;
    buildBranch(ax, ay, mx, my, disp * 0.52, d - 1);
    buildBranch(mx, my, bx, by, disp * 0.52, d - 1);
  }
  function build(ax, ay, bx, by, disp, d) {
    if (d <= 0) {
      segments.push([ax, ay, bx, by, 1]);
      return;
    }
    const mx = (ax + bx) / 2 + (Math.random() - 0.5) * disp;
    const my = (ay + by) / 2 + (Math.random() - 0.5) * disp * 0.7;
    build(ax, ay, mx, my, disp * 0.54, d - 1);
    build(mx, my, bx, by, disp * 0.54, d - 1);
    if (d >= 2 && Math.random() < 0.55) {
      const ang = Math.atan2(by - ay, bx - ax) + (Math.random() - 0.5) * 1.4;
      const len = Math.hypot(bx - ax, by - ay) * (0.35 + Math.random() * 0.35);
      buildBranch(mx, my, mx + Math.cos(ang) * len, my + Math.sin(ang) * len, disp * 0.45, Math.max(1, d - 2));
    }
  }
  build(x1, y1, x2, y2, displace, depth);

  const passes = [
    { width: 16 * thickness, color: 'rgba(30, 58, 138, 0.45)', blur: 34, shadow: '#1d4ed8' },
    { width: 8 * thickness, color: 'rgba(37, 99, 235, 0.85)', blur: 18, shadow: '#2563eb' },
    { width: 3 * thickness, color: '#bfdbfe', blur: 6, shadow: '#60a5fa' },
    { width: 1.4 * thickness, color: '#ffffff', blur: 0, shadow: 'transparent' }
  ];

  for (const p of passes) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = p.color;
    ctx.shadowColor = p.shadow;
    ctx.shadowBlur = p.blur;
    ctx.beginPath();
    for (const [ax, ay, bx, by, scale] of segments) {
      ctx.lineWidth = Math.max(0.8, p.width * scale);
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
    }
    ctx.stroke();
    ctx.restore();
  }
}

export function ThorMalletIcon({ size = 44 }) {
  return (
    <svg viewBox="20 8 128 54" width={size} height={Math.round(size * 0.44)} style={{ overflow: 'visible' }} aria-hidden="true">
      <defs>
        <linearGradient id="agThorIconUru" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="40%" stopColor="#94a3b8" />
          <stop offset="70%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
      </defs>
      <path d="M128 32 Q140 36 138 44 Q134 48 128 38" fill="none" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="64" y="28.5" width="64" height="7" rx="1.5" fill="#78350f" stroke="#111827" strokeWidth="1" />
      <rect x="122" y="28" width="4" height="8" rx="0.8" fill="#cbd5e1" stroke="#1e293b" strokeWidth="0.7" />
      <circle cx="128" cy="32" r="4.2" fill="url(#agThorIconUru)" stroke="#0f172a" strokeWidth="0.9" />
      <polygon points="38,14 74,14 79,19 79,45 74,50 38,50 33,45 33,19" fill="url(#agThorIconUru)" stroke="#0f172a" strokeWidth="1.5" />
      <polygon points="42,19 70,19 74,23 74,41 70,45 42,45 38,41 38,23" fill="#475569" fillOpacity="0.45" stroke="#94a3b8" strokeOpacity="0.55" strokeWidth="0.9" />
      <path d="M56 24.5 C61 29, 62 35, 56 39 C50 35, 51 29, 56 24.5 Z" fill="none" stroke="#7dd3fc" strokeWidth="1.3" />
    </svg>
  );
}

export function ThorMalletSold({ isSuper = false }) {
  const armRef = useRef(null);
  const ringRef = useRef(null);
  const localCanvasRef = useRef(null);
  const fullCanvasRef = useRef(null);
  const flashRef = useRef(null);
  const stormRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const timers = [];
    const rafs = [];

    const flashLocalSparks = (intensity = 1) => {
      const canvas = localCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const start = performance.now();
      const duration = 290;
      const frame = (now) => {
        if (cancelled) return;
        const elapsed = now - start;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (elapsed >= duration) return;
        const cx = 140;
        const cy = 96;
        const count = intensity > 1 ? 6 : 4;
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const r = 34 + Math.random() * 44 * intensity;
          drawLayeredBolt(
            ctx,
            cx + (Math.random() - 0.5) * 20,
            cy + (Math.random() - 0.5) * 14,
            cx + Math.cos(angle) * r,
            cy + Math.sin(angle) * r,
            22,
            2,
            0.4 * intensity
          );
        }
        rafs.push(requestAnimationFrame(frame));
      };
      rafs.push(requestAnimationFrame(frame));
    };

    const triggerFullScreenThunder = () => {
      const canvas = fullCanvasRef.current;
      const flash = flashRef.current;
      const storm = stormRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      canvas.style.display = 'block';
      if (storm) storm.style.opacity = '1';

      const start = performance.now();
      const totalMs = 1000;
      const frame = (now) => {
        if (cancelled) return;
        const elapsed = now - start;
        const progress = elapsed / totalMs;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (progress >= 1) {
          canvas.style.display = 'none';
          if (flash) flash.style.opacity = '0';
          if (storm) storm.style.opacity = '0';
          return;
        }
        const flicker = progress < 0.2 ? 0.92 : progress < 0.45 ? 0.52 : progress < 0.65 ? 0.68 : (1 - progress) * 0.45;
        if (flash) flash.style.opacity = String(flicker.toFixed(2));
        if (storm) storm.style.opacity = String(Math.max(0, 1 - progress * 0.85).toFixed(2));

        const w = canvas.width;
        const h = canvas.height;
        const cx = w * 0.5;
        const cy = h * 0.52;

        const ringR = progress * Math.hypot(w, h) * 0.65;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(37, 99, 235, ${(1 - progress) * 0.75})`;
        ctx.lineWidth = 10 * (1 - progress * 0.6);
        ctx.shadowColor = '#1d4ed8';
        ctx.shadowBlur = 28;
        ctx.stroke();
        ctx.restore();

        const radialCount = progress < 0.7 ? 8 : 4;
        for (let i = 0; i < radialCount; i++) {
          const angle = (Math.PI * 2 * i) / radialCount + (Math.random() - 0.5) * 0.45;
          const dist = Math.hypot(w, h) * (0.58 + Math.random() * 0.22);
          drawLayeredBolt(ctx, cx, cy, cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist, 145, 4, progress < 0.45 ? 1.2 : 0.82);
        }

        const crossCount = progress < 0.65 ? 3 : 1;
        for (let c = 0; c < crossCount; c++) {
          const edge = Math.floor(Math.random() * 4);
          let x1; let y1; let x2; let y2;
          if (edge === 0) { x1 = Math.random() * w; y1 = 0; x2 = Math.random() * w; y2 = h; }
          else if (edge === 1) { x1 = 0; y1 = Math.random() * h; x2 = w; y2 = Math.random() * h; }
          else if (edge === 2) { x1 = 0; y1 = Math.random() * h * 0.35; x2 = w; y2 = h * (0.65 + Math.random() * 0.35); }
          else { x1 = w; y1 = Math.random() * h * 0.35; x2 = 0; y2 = h * (0.65 + Math.random() * 0.35); }
          drawLayeredBolt(ctx, x1, y1, x2, y2, 130, 4, 0.95);
        }

        rafs.push(requestAnimationFrame(frame));
      };
      rafs.push(requestAnimationFrame(frame));
    };

    const pulseRing = () => {
      const el = ringRef.current;
      if (!el) return;
      el.style.transition = 'none';
      el.style.transform = 'scale(0.5)';
      el.style.opacity = '0.95';
      void el.getBoundingClientRect();
      el.style.transition = 'transform 380ms ease-out, opacity 380ms ease-out';
      el.style.transform = 'scale(3.1)';
      el.style.opacity = '0';
    };

    const animateSwing = (onImpact, stayDown = false) => {
      const start = performance.now();
      const total = stayDown ? 280 : 330;
      let impacted = false;
      const step = (now) => {
        if (cancelled) return;
        const t = Math.min(1, (now - start) / total);
        let angle;
        if (t < 0.25) {
          const p = t / 0.25;
          angle = 28 + 18 * Math.sin(p * Math.PI * 0.5);
        } else if (t < 0.55) {
          const p = (t - 0.25) / 0.30;
          angle = 46 - 82 * (p * p);
        } else {
          if (!impacted) {
            impacted = true;
            onImpact();
          }
          const p = (t - 0.55) / 0.45;
          angle = stayDown ? -36 + Math.sin(p * Math.PI) * 3 : -36 + 64 * (1 - Math.pow(1 - p, 2));
        }
        if (armRef.current) armRef.current.setAttribute('transform', `rotate(${angle.toFixed(1)} 128 34)`);
        if (t < 1) rafs.push(requestAnimationFrame(step));
      };
      rafs.push(requestAnimationFrame(step));
    };

    const animateSpinAndSlam = (onImpact) => {
      const spinMs = 600;
      const slamMs = 240;
      const start = performance.now();
      let impacted = false;
      let playedSpin = false;
      const step = (now) => {
        if (cancelled) return;
        const elapsed = now - start;
        const lCanvas = localCanvasRef.current;
        const lCtx = lCanvas ? lCanvas.getContext('2d') : null;
        if (elapsed < spinMs) {
          if (!playedSpin) {
            playedSpin = true;
            playThorHelicopterSpin();
          }
          const p = elapsed / spinMs;
          const eased = p < 0.7 ? p * p * 1.15 : p;
          const angle = 28 - eased * 1440;
          if (armRef.current) armRef.current.setAttribute('transform', `rotate(${angle.toFixed(1)} 134 32)`);
          if (lCtx) {
            lCtx.clearRect(0, 0, lCanvas.width, lCanvas.height);
            lCtx.save();
            lCtx.beginPath();
            lCtx.arc(192, 82, 58, 0, Math.PI * 2);
            lCtx.strokeStyle = `rgba(37, 99, 235, ${0.25 + p * 0.45})`;
            lCtx.lineWidth = 4 + p * 6;
            lCtx.shadowColor = '#1d4ed8';
            lCtx.shadowBlur = 18;
            lCtx.stroke();
            lCtx.restore();
            if (Math.random() < 0.55) {
              const a = Math.random() * Math.PI * 2;
              drawLayeredBolt(
                lCtx,
                192 + Math.cos(a) * 44,
                82 + Math.sin(a) * 44,
                192 + Math.cos(a + 0.7) * 66,
                82 + Math.sin(a + 0.7) * 66,
                16,
                2,
                0.35
              );
            }
          }
          rafs.push(requestAnimationFrame(step));
          return;
        }
        if (lCtx) lCtx.clearRect(0, 0, lCanvas.width, lCanvas.height);
        const slamT = Math.min(1, (elapsed - spinMs) / slamMs);
        let angle;
        if (slamT < 0.45) {
          const q = slamT / 0.45;
          angle = 48 - 84 * (q * q);
        } else {
          if (!impacted) {
            impacted = true;
            onImpact();
          }
          const q = (slamT - 0.45) / 0.55;
          angle = -36 + Math.sin(q * Math.PI) * 3;
        }
        if (armRef.current) armRef.current.setAttribute('transform', `rotate(${angle.toFixed(1)} 128 34)`);
        if (slamT < 1) rafs.push(requestAnimationFrame(step));
      };
      rafs.push(requestAnimationFrame(step));
    };

    timers.push(setTimeout(() => {
      animateSwing(() => {
        pulseRing();
        flashLocalSparks(1);
        playMiniHammerSound(1);
      }, false);
    }, 90));

    timers.push(setTimeout(() => {
      animateSwing(() => {
        pulseRing();
        flashLocalSparks(1);
        playMiniHammerSound(1.05);
      }, false);
    }, 590));

    timers.push(setTimeout(() => {
      if (isSuper) {
        animateSpinAndSlam(() => {
          pulseRing();
          flashLocalSparks(1.8);
          triggerFullScreenThunder();
          playFullThunderSound();
        });
      } else {
        animateSwing(() => {
          pulseRing();
          flashLocalSparks(1.2);
          playMiniHammerSound(1.18);
        }, true);
      }
    }, 1090));

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      rafs.forEach(cancelAnimationFrame);
    };
  }, [isSuper]);

  const portalOverlay = typeof document !== 'undefined'
    ? createPortal(
        <>
          <div
            ref={stormRef}
            style={{
              position: 'fixed',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 9996,
              opacity: 0,
              transition: 'opacity 140ms ease',
              background: 'radial-gradient(circle at 50% 50%, rgba(15, 23, 42, 0.55), rgba(2, 6, 23, 0.88))'
            }}
          />
          <div
            ref={flashRef}
            style={{
              position: 'fixed',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 9997,
              opacity: 0,
              transition: 'opacity 75ms ease',
              background: 'radial-gradient(circle at 50% 50%, rgba(147,197,253,0.75), rgba(29,78,216,0.52) 45%, rgba(15,23,42,0.25) 85%, transparent)'
            }}
          />
          <canvas
            ref={fullCanvasRef}
            style={{
              position: 'fixed',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              zIndex: 9998,
              display: 'none'
            }}
          />
        </>,
        document.body
      )
    : null;

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      {portalOverlay}
      <canvas
        ref={localCanvasRef}
        width={280}
        height={180}
        style={{ position: 'absolute', pointerEvents: 'none', top: -24, left: '50%', transform: 'translateX(-50%)' }}
      />
      <svg viewBox="0 -38 168 144" width="154" height="133" style={{ overflow: 'visible' }} aria-hidden="true">
        <defs>
          <linearGradient id="agThorUru" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="35%" stopColor="#94a3b8" />
            <stop offset="65%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="agThorGrip" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#92400e" />
            <stop offset="50%" stopColor="#5c280b" />
            <stop offset="100%" stopColor="#291003" />
          </linearGradient>
          <linearGradient id="agThorAnvil" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="50%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <ellipse cx="68" cy="96" rx="50" ry="7" fill="rgba(0,0,0,0.6)" />
        <g>
          <path d="M26 84 L110 84 L117 94 Q68 99 19 94 Z" fill="url(#agThorAnvil)" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="1.2" />
          <ellipse cx="68" cy="84" rx="42" ry="6.5" fill="#1e293b" stroke="#7dd3fc" strokeOpacity="0.65" strokeWidth="1.4" />
          <ellipse cx="68" cy="84" rx="28" ry="3.8" fill="none" stroke="#38bdf8" strokeOpacity="0.6" strokeWidth="1" />
        </g>
        <circle ref={ringRef} cx="68" cy="84" r="12" fill="none" stroke="#7dd3fc" strokeWidth="2.5" style={{ transformOrigin: '68px 84px', opacity: 0 }} />
        <g ref={armRef} transform="rotate(28 128 34)">
          <path d="M128 32 Q140 36 138 44 Q134 48 128 38" fill="none" stroke="#6b3410" strokeWidth="2" strokeLinecap="round" />
          <rect x="64" y="28.5" width="64" height="7" rx="1.5" fill="url(#agThorGrip)" stroke="#111827" strokeWidth="1" />
          <path d="M74 28.5 L80 35.5 M84 28.5 L90 35.5 M94 28.5 L100 35.5 M104 28.5 L110 35.5 M114 28.5 L120 35.5" stroke="#3b1a06" strokeWidth="1.1" />
          <rect x="67" y="28.2" width="3.5" height="7.6" rx="0.6" fill="#94a3b8" stroke="#1e293b" strokeWidth="0.6" />
          <rect x="122" y="28" width="4" height="8" rx="0.8" fill="#cbd5e1" stroke="#1e293b" strokeWidth="0.7" />
          <circle cx="128" cy="32" r="4.2" fill="url(#agThorUru)" stroke="#0f172a" strokeWidth="0.9" />
          <polygon points="38,14 74,14 79,19 79,45 74,50 38,50 33,45 33,19" fill="url(#agThorUru)" stroke="#0f172a" strokeWidth="1.5" />
          <polygon points="38,14 74,14 70,18 42,18" fill="#e2e8f0" opacity="0.55" />
          <polygon points="38,50 74,50 70,46 42,46" fill="#0f172a" opacity="0.65" />
          <polygon points="33,19 38,14 42,18 37.5,22 37.5,42 42,46 38,50 33,45" fill="#475569" opacity="0.5" />
          <polygon points="79,19 74,14 70,18 74.5,22 74.5,42 70,46 74,50 79,45" fill="#1e293b" opacity="0.7" />
          <polygon points="42,19 70,19 74,23 74,41 70,45 42,45 38,41 38,23" fill="#475569" fillOpacity="0.45" stroke="#94a3b8" strokeOpacity="0.55" strokeWidth="0.9" />
          <g stroke="#cbd5e1" strokeOpacity="0.8" strokeWidth="1.15" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M56 24.5 C61 29, 62 35, 56 39 C50 35, 51 29, 56 24.5 Z" />
            <path d="M49.5 36.2 C52.5 29.8, 59.5 29.8, 62.5 36.2 C58.5 39.8, 53.5 39.8, 49.5 36.2 Z" />
            <path d="M41 24 L41 21.2 L44 21.2 M71 24 L71 21.2 L68 21.2 M41 40 L41 42.8 L44 42.8 M71 40 L71 42.8 L68 42.8" />
          </g>
        </g>
      </svg>
    </div>
  );
}
