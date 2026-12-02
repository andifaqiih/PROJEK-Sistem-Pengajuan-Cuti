'use client';

import { useEffect, useState } from 'react';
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

export function CountUp({ value, duration = 650 }) {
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
      const eased = 1 - Math.pow(1 - progress, 3);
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
        className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-indigo-500 shimmer-bar transition-[width] duration-1000 ease-out"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

export function SubmitButton({ children, loadingText = 'Memproses...', className = 'btn-primary w-full', ...props }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className} {...props}>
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
