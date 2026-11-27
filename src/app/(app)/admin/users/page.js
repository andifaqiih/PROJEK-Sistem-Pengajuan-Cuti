import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { buatUser } from '@/lib/actions';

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
      <h1 className="text-2xl font-bold">Manajemen Pengguna</h1>
      {searchParams?.error && <p className="bg-red-50 text-red-700 p-2 rounded text-sm">{searchParams.error}</p>}

      <form action={buatUser} className="bg-white p-4 rounded-xl shadow grid md:grid-cols-2 gap-3">
        <input name="full_name" required placeholder="Nama lengkap" className="border rounded p-2" />
        <input name="username" required placeholder="Username" className="border rounded p-2" />
        <input name="email" type="email" required placeholder="Email" className="border rounded p-2" />
        <input name="password" type="password" required placeholder="Password awal" className="border rounded p-2" />
        <input name="quota_tahunan" type="number" step="0.5" defaultValue="12" className="border rounded p-2" />
        <select name="role" className="border rounded p-2">
          <option value="user">Karyawan</option>
          <option value="ketua">Ketua Divisi</option>
          <option value="hrd">HRD</option>
          <option value="admin">Admin</option>
        </select>
        <select name="division_id" className="border rounded p-2">
          <option value="">- tanpa divisi -</option>
          {divisi.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <button className="bg-indigo-600 text-white py-2 rounded">Tambah Pengguna</button>
      </form>

      <table className="w-full bg-white text-sm rounded-xl shadow overflow-hidden">
        <thead className="bg-slate-100 text-left">
          <tr><th className="p-2">Nama</th><th>Username</th><th>Email</th><th>Role</th><th>Divisi</th><th>Kuota</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-t">
              <td className="p-2">{u.full_name}</td>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.divisi ?? '-'}</td>
              <td>{Number(u.quota_tahunan)} hari</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
