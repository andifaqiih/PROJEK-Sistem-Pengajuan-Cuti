import Link from 'next/link';
import { currentUser } from '@/lib/auth';
import { logout } from '@/lib/actions';

export const dynamic = 'force-dynamic';

const MENU = [
  { href: '/dashboard', label: 'Dashboard', roles: ['admin', 'user', 'ketua', 'hrd'] },
  { href: '/cuti', label: 'Cuti Saya', roles: ['user', 'ketua', 'hrd'] },
  { href: '/cuti/baru', label: 'Ajukan Cuti', roles: ['user', 'ketua', 'hrd'] },
  { href: '/verifikasi', label: 'Verifikasi', roles: ['ketua'] },
  { href: '/persetujuan', label: 'Persetujuan HRD', roles: ['hrd'] },
  { href: '/admin/users', label: 'Pengguna', roles: ['admin'] },
  { href: '/admin/divisi', label: 'Divisi', roles: ['admin'] },
];

export default async function AppLayout({ children }) {
  const me = await currentUser();
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <span className="font-bold text-indigo-700">Sistem Cuti</span>
          <nav className="flex flex-wrap gap-3 text-sm">
            {MENU.filter((m) => m.roles.includes(me.role)).map((m) => (
              <Link key={m.href} href={m.href} className="text-slate-600 hover:text-indigo-700">
                {m.label}
              </Link>
            ))}
          </nav>
          <div className="text-sm flex items-center gap-3">
            <span>{me.full_name} ({me.role})</span>
            <form action={logout}>
              <button className="text-red-600">Keluar</button>
            </form>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-4">{children}</main>
    </div>
  );
}
