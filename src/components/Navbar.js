'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Avatar, RoleBadge } from './ui';

export function Navbar({ user, menu, logoutAction }) {
  const pathname = usePathname();
  const navRef = useRef(null);
  const itemRefs = useRef({});
  const [pill, setPill] = useState({ left: 0, width: 0, opacity: 0 });
  const [hoveredHref, setHoveredHref] = useState(null);

  const activeHref =
    menu.find((m) =>
      m.href === '/cuti' ? pathname === '/cuti' : pathname === m.href || pathname.startsWith(`${m.href}/`)
    )?.href ?? null;

  const targetHref = hoveredHref ?? activeHref;

  useEffect(() => {
    function syncPill() {
      const el = targetHref ? itemRefs.current[targetHref] : null;
      const container = navRef.current;
      if (el && container) {
        const cRect = container.getBoundingClientRect();
        const eRect = el.getBoundingClientRect();
        setPill({ left: eRect.left - cRect.left, width: eRect.width, opacity: 1 });
      } else {
        setPill((p) => ({ ...p, opacity: 0 }));
      }
    }
    syncPill();
    window.addEventListener('resize', syncPill);
    return () => window.removeEventListener('resize', syncPill);
  }, [targetHref, menu]);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl shadow-sm shadow-indigo-500/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white grid place-items-center shadow-md shadow-indigo-500/30 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
              />
            </svg>
          </div>
          <div>
            <span className="font-extrabold text-slate-900 tracking-tight block leading-none transition-colors group-hover:text-indigo-700">
              CutiFlow
            </span>
            <span className="text-[11px] text-slate-500 font-medium">Sistem Manajemen Cuti</span>
          </div>
        </Link>

        {/* Spring-Gliding Pill Navigation */}
        <nav
          ref={navRef}
          onMouseLeave={() => setHoveredHref(null)}
          className="relative flex flex-wrap items-center gap-1 rounded-2xl bg-slate-100/80 p-1 ring-1 ring-inset ring-slate-200/70"
        >
          <span
            aria-hidden="true"
            style={{
              transform: `translateX(${pill.left}px)`,
              width: `${pill.width}px`,
              opacity: pill.opacity,
              transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), width 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease',
            }}
            className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-xl bg-white shadow-sm shadow-indigo-500/15 ring-1 ring-indigo-200/70"
          />
          {menu.map((m) => {
            const isActive = m.href === activeHref;
            return (
              <Link
                key={m.href}
                href={m.href}
                ref={(el) => {
                  itemRefs.current[m.href] = el;
                }}
                onMouseEnter={() => setHoveredHref(m.href)}
                className={`relative z-10 px-3.5 py-1.5 rounded-xl text-sm transition-colors duration-200 ${
                  isActive
                    ? 'font-bold text-indigo-700'
                    : 'font-medium text-slate-600 hover:text-indigo-700'
                }`}
              >
                {m.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 pr-1">
            <Avatar name={user.full_name} size="sm" />
            <div className="hidden sm:block leading-tight">
              <p className="text-sm font-semibold text-slate-800">{user.full_name}</p>
              <div className="mt-0.5">
                <RoleBadge role={user.role} />
              </div>
            </div>
          </div>
          <form action={logoutAction}>
            <button
              title="Keluar"
              className="group inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-all duration-200 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 hover:-translate-y-0.5 active:scale-95"
            >
              <svg
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                />
              </svg>
              <span>Keluar</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
