'use client';

import { useEffect, useRef } from 'react';

export function AmbientCanvas({ variant = 'light', className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;
    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999 };
    const isDark = variant === 'dark';
    const count = isDark ? 48 : 30;
    const maxDist = isDark ? 135 : 120;

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * 1200,
      y: Math.random() * 800,
      vx: (Math.random() - 0.5) * (isDark ? 0.55 : 0.35),
      vy: (Math.random() - 0.5) * (isDark ? 0.55 : 0.35),
      r: Math.random() * (isDark ? 2.4 : 2.1) + 1.1,
      hue: isDark ? 210 + Math.random() * 80 : 230 + Math.random() * 45,
    }));

    function resize() {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const p of particles) {
        if (p.x > width) p.x = Math.random() * width;
        if (p.y > height) p.y = Math.random() * height;
      }
    }

    function onMove(e) {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }

    function onLeave() {
      mouse.x = -9999;
      mouse.y = -9999;
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Soft cursor aurora glow
      if (mouse.x > -500 && mouse.y > -500) {
        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, isDark ? 190 : 170);
        if (isDark) {
          grad.addColorStop(0, 'rgba(167, 139, 250, 0.24)');
          grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.10)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          grad.addColorStop(0, 'rgba(99, 102, 241, 0.11)');
          grad.addColorStop(0.5, 'rgba(139, 92, 246, 0.05)');
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Gentle magnetic pull toward cursor
        const mdx = mouse.x - p.x;
        const mdy = mouse.y - p.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 160 && mdist > 8) {
          p.vx += (mdx / mdist) * 0.018;
          p.vy += (mdy / mdist) * 0.018;
        }

        // Speed damping
        const speed = Math.hypot(p.vx, p.vy);
        const maxSpd = isDark ? 1.15 : 0.85;
        if (speed > maxSpd) {
          p.vx = (p.vx / speed) * maxSpd;
          p.vy = (p.vy / speed) * maxSpd;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        p.x = Math.max(0, Math.min(width, p.x));
        p.y = Math.max(0, Math.min(height, p.y));

        // Connect nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isDark ? 0.28 : 0.16);
            ctx.strokeStyle = isDark
              ? `rgba(199, 210, 254, ${alpha})`
              : `rgba(99, 102, 241, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        // Connect particle to cursor
        if (mdist < 150) {
          const alpha = (1 - mdist / 150) * (isDark ? 0.45 : 0.25);
          ctx.strokeStyle = isDark
            ? `rgba(125, 211, 252, ${alpha})`
            : `rgba(124, 58, 237, ${alpha})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        // Draw glowing dot
        ctx.fillStyle = isDark
          ? `hsla(${p.hue}, 95%, 82%, 0.85)`
          : `hsla(${p.hue}, 80%, 60%, 0.45)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
