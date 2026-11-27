import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { buatDivisi } from '@/lib/actions';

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
      <h1 className="text-2xl font-bold">Manajemen Divisi</h1>
      {searchParams?.error && <p className="bg-red-50 text-red-700 p-2 rounded text-sm">{searchParams.error}</p>}

      <form action={buatDivisi} className="bg-white p-4 rounded-xl shadow grid md:grid-cols-2 gap-3">
        <input name="name" required placeholder="Nama divisi" className="border rounded p-2" />
        <input name="description" placeholder="Deskripsi (opsional)" className="border rounded p-2" />
        <select name="head_id" className="border rounded p-2">
          <option value="">- pilih Ketua Divisi (opsional) -</option>
          {calonKetua.map((k) => <option key={k.id} value={k.id}>{k.full_name}</option>)}
        </select>
        <button className="bg-indigo-600 text-white py-2 rounded">Tambah Divisi</button>
      </form>

      <table className="w-full bg-white text-sm rounded-xl shadow overflow-hidden">
        <thead className="bg-slate-100 text-left">
          <tr><th className="p-2">Divisi</th><th>Ketua</th><th>Anggota</th><th>Deskripsi</th></tr>
        </thead>
        <tbody>
          {divisi.map((d) => (
            <tr key={d.id} className="border-t">
              <td className="p-2">{d.name}</td>
              <td>{d.head ?? '-'}</td>
              <td>{d.anggota}</td>
              <td>{d.description ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
