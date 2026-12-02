'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Avatar, RoleBadge } from './ui';

export function Navbar({ user, menu, logoutAction }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md transition-shadow">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white grid place-items-center shadow-sm shadow-indigo-500/25 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-md group-hover:shadow-indigo-500/35">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
              />
            </svg>
          </div>
          <div>
            <span className="font-bold text-slate-900 tracking-tight block leading-none transition-colors group-hover:text-indigo-700">
              CutiFlow
            </span>
            <span className="text-[11px] text-slate-500 font-medium">Sistem Manajemen Cuti</span>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-1">
          {menu.map((m) => {
            const active =
              m.href === '/cuti'
                ? pathname === '/cuti'
                : pathname === m.href || pathname.startsWith(`${m.href}/`);
            return (
              <Link
                key={m.href}
                href={m.href}
                className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 active:scale-95 ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm shadow-indigo-500/10 ring-1 ring-inset ring-indigo-200/70'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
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
              className="group inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-all duration-200 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95"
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
