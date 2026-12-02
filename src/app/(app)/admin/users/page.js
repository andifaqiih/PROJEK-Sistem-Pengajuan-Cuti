import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { buatUser } from '@/lib/actions';
import { AlertError, Avatar, RoleBadge } from '@/components/ui';
import { SubmitButton } from '@/components/Motion';

export default async function KelolaUser({ searchParams }) {
  const me = await currentUser();
  if (me.role !== 'admin') redirect('/dashboard');

  const { rows: users } = await q(`
    select u.id, u.username, u.email, u.full_name, u.role, u.quota_tahunan, u.active, d.name divisi
    from users u left join divisions d on d.id=u.division_id
    order by u.full_name`);
  const { rows: divisi } = await q('select id, name from divisions order by name');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Manajemen Pengguna</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Tambah akun karyawan, atur peran, divisi, serta kuota cuti tahunan.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
          {users.length} pengguna terdaftar
        </span>
      </div>

      <AlertError message={searchParams?.error} />

      <div className="beam-wrapper shadow-lg shadow-indigo-500/10 animate-fade-up stagger-1">
        <div className="beam-inner p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Tambah Pengguna Baru</h2>
        <form action={buatUser} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-slate-600">Nama Lengkap *</span>
            <input name="full_name" required placeholder="Contoh: Rina Wijaya" className="input-field" />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-slate-600">Username *</span>
            <input name="username" required placeholder="rina.w" className="input-field" />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-slate-600">Email *</span>
            <input name="email" type="email" required placeholder="rina@cuti.test" className="input-field" />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-slate-600">Password Awal *</span>
            <input name="password" type="password" required placeholder="••••••••" className="input-field" />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-slate-600">Role</span>
            <select name="role" className="input-field">
              <option value="user">Karyawan</option>
              <option value="ketua">Ketua Divisi</option>
              <option value="hrd">HRD</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-slate-600">Divisi</span>
            <select name="division_id" className="input-field">
              <option value="">-- Tanpa divisi --</option>
              {divisi.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-slate-600">Kuota Tahunan (hari)</span>
            <input name="quota_tahunan" type="number" step="0.5" min="0" defaultValue="12" className="input-field" />
          </label>
          <div className="flex items-end">
            <SubmitButton loadingText="Menyimpan..." className="btn-primary w-full">
              + Tambah Pengguna
            </SubmitButton>
          </div>
        </form>
        </div>
      </div>

      <div className="card overflow-hidden animate-fade-up stagger-2">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200/80 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Pengguna</th>
                <th className="px-4 py-3.5">Username</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Divisi</th>
                <th className="px-4 py-3.5">Kuota</th>
                <th className="px-4 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u, i) => (
                <tr
                  key={u.id}
                  style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}
                  className="animate-slide-right hover:bg-indigo-50/40 transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={u.full_name} size="sm" />
                      <div>
                        <p className="font-semibold text-slate-900">{u.full_name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-600">{u.username}</td>
                  <td className="px-4 py-3.5">
                    <RoleBadge role={u.role} />
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{u.divisi ?? '-'}</td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {Number(u.quota_tahunan)} hari
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {Boolean(u.active) ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                        Nonaktif
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
