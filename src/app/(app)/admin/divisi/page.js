import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { buatDivisi } from '@/lib/actions';
import { AlertError, Avatar } from '@/components/ui';
import { SubmitButton } from '@/components/Motion';

export default async function KelolaDivisi({ searchParams }) {
  const me = await currentUser();
  if (me.role !== 'admin') redirect('/dashboard');

  const { rows: divisi } = await q(`
    select d.id, d.name, d.description, h.full_name head,
           (select count(*) from users u where u.division_id=d.id) anggota
    from divisions d left join users h on h.id=d.head_id
    order by d.name`);
  const { rows: calonKetua } = await q(`
    select id, full_name from users
    where role='ketua' and id not in (select head_id from divisions where head_id is not null)
    order by full_name`);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Manajemen Divisi</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Atur struktur divisi perusahaan dan tetapkan Ketua Divisi penanggung jawab.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
          {divisi.length} divisi
        </span>
      </div>

      <AlertError message={searchParams?.error} />

      <div className="beam-wrapper shadow-lg shadow-indigo-500/10 animate-fade-up stagger-1">
        <div className="beam-inner p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Tambah Divisi Baru</h2>
        <form action={buatDivisi} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-slate-600">Nama Divisi *</span>
            <input name="name" required placeholder="Contoh: Keuangan" className="input-field" />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-slate-600">Deskripsi</span>
            <input name="description" placeholder="Deskripsi singkat (opsional)" className="input-field" />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-slate-600">Ketua Divisi</span>
            <select name="head_id" className="input-field">
              <option value="">-- Pilih Ketua Divisi (opsional) --</option>
              {calonKetua.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.full_name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <SubmitButton loadingText="Menyimpan..." className="btn-primary w-full">
              + Tambah Divisi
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
                <th className="px-5 py-3.5">Divisi</th>
                <th className="px-4 py-3.5">Ketua Divisi</th>
                <th className="px-4 py-3.5">Anggota</th>
                <th className="px-4 py-3.5">Deskripsi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {divisi.map((d, i) => (
                <tr
                  key={d.id}
                  style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}
                  className="animate-slide-right hover:bg-indigo-50/40 transition-colors"
                >
                  <td className="px-5 py-3.5 font-bold text-slate-900">{d.name}</td>
                  <td className="px-4 py-3.5">
                    {d.head ? (
                      <div className="flex items-center gap-2.5">
                        <Avatar name={d.head} size="sm" />
                        <span className="font-medium text-slate-800">{d.head}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400">Belum ditetapkan</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      {d.anggota} orang
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{d.description || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
