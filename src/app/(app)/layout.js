import { currentUser } from '@/lib/auth';
import { logout } from '@/lib/actions';
import { Navbar } from '@/components/Navbar';
import { PageTransition } from '@/components/Motion';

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
  const visibleMenu = MENU.filter((m) => m.roles.includes(me.role));

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-indigo-50/40 via-slate-50 to-slate-50">
      <Navbar user={me} menu={visibleMenu} logoutAction={logout} />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-7">
        <PageTransition>{children}</PageTransition>
      </main>
      <footer className="border-t border-slate-200/70 bg-white/60 py-4 text-center text-xs text-slate-400">
        CutiFlow · Sistem Manajemen Cuti Karyawan
      </footer>
    </div>
  );
}
