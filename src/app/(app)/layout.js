import { currentUser } from '@/lib/auth';
import { logout } from '@/lib/actions';
import { q } from '@/lib/db';
import { AppShell } from '@/components/AppShell';
import { PageTransition } from '@/components/Motion';
import { AmbientCanvas } from '@/components/AmbientCanvas';

export const dynamic = 'force-dynamic';

const MENU = [
  { href: '/dashboard', label: 'Dashboard', icon: 'dashboard', roles: ['admin', 'user', 'ketua', 'hrd'] },
  { href: '/cuti', label: 'Cuti Saya', icon: 'cuti', roles: ['user', 'ketua', 'hrd'] },
  { href: '/cuti/baru', label: 'Ajukan Cuti', icon: 'baru', roles: ['user', 'ketua', 'hrd'] },
  { href: '/verifikasi', label: 'Verifikasi', icon: 'verifikasi', roles: ['ketua'] },
  { href: '/persetujuan', label: 'Persetujuan HRD', icon: 'persetujuan', roles: ['hrd'] },
  { href: '/admin/users', label: 'Pengguna', icon: 'users', roles: ['admin'] },
  { href: '/admin/divisi', label: 'Divisi', icon: 'divisi', roles: ['admin'] },
];

export default async function AppLayout({ children }) {
  const me = await currentUser();
  const visibleMenu = MENU.filter((m) => m.roles.includes(me.role));

  const badges = {};
  if (me.role === 'ketua') {
    const { rows: [r] } = await q(
      `select count(*) as c from leave_requests lr
       join users u on u.id=lr.user_id
       join divisions d on d.id=u.division_id
       where d.head_id=$1 and u.role='user' and lr.status='Pending'`,
      [me.id]
    );
    badges['/verifikasi'] = Number(r?.c || 0);
  } else if (me.role === 'hrd') {
    const { rows: [r] } = await q(
      `select count(*) as c from leave_requests lr
       join users u on u.id=lr.user_id
       left join divisions d on d.id=u.division_id
       where (u.role='user' and lr.status='Approved by Leader')
          or (u.role='user' and d.head_id is null and lr.status='Pending')
          or (u.role in ('ketua', 'hrd') and lr.status='Pending')`
    );
    badges['/persetujuan'] = Number(r?.c || 0);
  }

  return (
    <div className="relative min-h-screen bg-slate-50 bg-dot-grid overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <AmbientCanvas variant="light" />
        <div className="absolute -top-32 -left-20 h-96 w-96 rounded-full bg-indigo-200/35 blur-3xl animate-float-slow" />
        <div className="absolute top-1/3 -right-28 h-96 w-96 rounded-full bg-violet-200/30 blur-3xl animate-float-reverse" />
      </div>

      <AppShell user={me} menu={visibleMenu} badges={badges} logoutAction={logout}>
        <PageTransition>{children}</PageTransition>
      </AppShell>
    </div>
  );
}
