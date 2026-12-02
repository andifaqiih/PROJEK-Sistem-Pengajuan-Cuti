import { currentUser } from '@/lib/auth';
import { logout } from '@/lib/actions';
import { Navbar } from '@/components/Navbar';
import { PageTransition } from '@/components/Motion';
import { AmbientCanvas } from '@/components/AmbientCanvas';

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
    <div className="relative min-h-screen flex flex-col bg-slate-50 bg-dot-grid overflow-x-hidden">
      {/* Ambient Interactive Particle Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <AmbientCanvas variant="light" />
        <div className="absolute -top-32 -left-20 h-96 w-96 rounded-full bg-indigo-200/30 blur-3xl animate-float-slow" />
        <div className="absolute top-1/3 -right-28 h-96 w-96 rounded-full bg-violet-200/25 blur-3xl animate-float-reverse" />
      </div>

      <Navbar user={me} menu={visibleMenu} logoutAction={logout} />
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-7">
        <PageTransition>{children}</PageTransition>
      </main>
      <footer className="relative z-10 border-t border-slate-200/70 bg-white/70 backdrop-blur py-4 text-center text-xs text-slate-400">
        CutiFlow · Sistem Manajemen Cuti Karyawan
      </footer>
    </div>
  );
}
