'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useFormStatus } from 'react-dom';

export function PageTransition({ children }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="animate-fade-up">
      {children}
    </div>
  );
}

/**
 * True 3D Perspective Tilt Card with dynamic cursor-following holographic glare!
 */
export function TiltCard({ children, className = '', maxTilt = 7, style }) {
  const ref = useRef(null);
  const [transform, setTransform] = useState('perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  function handleMove(e) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * maxTilt * 2;
    const ry = (px - 0.5) * maxTilt * 2;
    setTransform(`perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.015,1.015,1.015)`);
    setGlare({ x: px * 100, y: py * 100, opacity: 1 });
  }

  function handleLeave() {
    setTransform('perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
    setGlare((g) => ({ ...g, opacity: 0 }));
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        ...style,
        transform,
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease',
        transformStyle: 'preserve-3d',
      }}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(280px circle at ${glare.x}% ${glare.y}%, rgba(99, 102, 241, 0.14), rgba(168, 85, 247, 0.06) 45%, transparent 75%)`,
        }}
      />
      <div className="relative z-20">{children}</div>
    </div>
  );
}

/**
 * Animated Radial SVG Gauge Ring with luminous gradient & CountUp center.
 */
export function QuotaRing({ sisa, total }) {
  const pct = total > 0 ? Math.max(0, Math.min(100, (sisa / total) * 100)) : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setOffset(circumference - (pct / 100) * circumference);
    });
    return () => cancelAnimationFrame(id);
  }, [pct, circumference]);

  return (
    <div className="relative h-36 w-36 mx-auto flex items-center justify-center">
      <svg className="h-36 w-36 -rotate-90 drop-shadow-[0_0_12px_rgba(99,102,241,0.35)]" viewBox="0 0 128 128">
        <defs>
          <linearGradient id="quotaRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="55%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <circle cx="64" cy="64" r={radius} strokeWidth="10" stroke="#e2e8f0" fill="none" />
        <circle
          cx="64"
          cy="64"
          r={radius}
          strokeWidth="10"
          stroke="url(#quotaRingGrad)"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1150ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
          <CountUp value={sisa} />
        </span>
        <span className="text-[11px] font-semibold text-slate-400">dari {total} hari</span>
      </div>
    </div>
  );
}

export function CountUp({ value, duration = 750 }) {
  const target = Number(value);
  const isNum = Number.isFinite(target);
  const [display, setDisplay] = useState(isNum ? 0 : value);

  useEffect(() => {
    if (!isNum) {
      setDisplay(value);
      return;
    }
    const hasDecimal = !Number.isInteger(target);
    let frameId;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = target * eased;
      setDisplay(hasDecimal ? Number(current.toFixed(1)) : Math.round(current));
      if (progress < 1) frameId = requestAnimationFrame(step);
      else setDisplay(target);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target, isNum, value, duration]);

  return <>{display}</>;
}

export function AnimatedProgressBar({ percent }) {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setWidth(clamped));
    return () => cancelAnimationFrame(id);
  }, [clamped]);

  return (
    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
      <div
        className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-cyan-500 shimmer-bar transition-[width] duration-1000 ease-out"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

/**
 * Magnetic + Click-Ripple Submit Button with live loading spinner.
 */
export function SubmitButton({ children, loadingText = 'Memproses...', className = 'btn-primary w-full', ...props }) {
  const { pending } = useFormStatus();
  const btnRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState([]);

  function onMove(e) {
    const el = btnRef.current;
    if (!el || pending) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.08;
    const dy = (e.clientY - (r.top + r.height / 2)) * 0.14;
    setOffset({ x: Math.max(-6, Math.min(6, dx)), y: Math.max(-4, Math.min(4, dy)) });
  }

  function onLeave() {
    setOffset({ x: 0, y: 0 });
  }

  function onClick(e) {
    const el = btnRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
      setTimeout(() => setRipples((prev) => prev.filter((rp) => rp.id !== id)), 650);
    }
    props.onClick?.(e);
  }

  return (
    <button
      ref={btnRef}
      type="submit"
      disabled={pending}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onClick}
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
      className={className}
      {...props}
    >
      {ripples.map((rp) => (
        <span
          key={rp.id}
          aria-hidden="true"
          style={{
            left: rp.x - 16,
            top: rp.y - 16,
            animation: 'rippleExpand 0.6s ease-out forwards',
          }}
          className="pointer-events-none absolute h-8 w-8 rounded-full bg-white/40"
        />
      ))}
      {pending ? (
        <>
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-85" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
          <span>{loadingText}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
