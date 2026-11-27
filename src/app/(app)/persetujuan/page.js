import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { keputusanHrd } from '@/lib/actions';
import { StatusBadge } from '@/components/ui';

export default async function PersetujuanHrd({ searchParams }) {
  const me = await currentUser();
  if (me.role !== 'hrd') redirect('/dashboard');
  const { rows } = await q(`
    select r.id, r.start_date, r.end_date, r.days, r.reason, r.leader_note, r.status,
           u.full_name pemohon, u.role peran, t.name jenis
    from leave_requests r
    join users u on u.id=r.user_id
    left join divisions d on d.id=u.division_id
    join leave_types t on t.id=r.leave_type_id
    where (u.role='user' and r.status='Approved by Leader')
       or (u.role='user' and d.head_id is null and r.status='Pending')
       or (u.role in ('ketua', 'hrd') and r.status='Pending')
    order by r.created_at`);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Persetujuan Final HRD</h1>
      {searchParams?.error && <p className="bg-red-50 text-red-700 p-2 rounded text-sm">{searchParams.error}</p>}
      {rows.length === 0 && <p>Tidak ada pengajuan yang menunggu persetujuan final.</p>}
      {rows.map((r) => (
        <div key={r.id} className="bg-white rounded-xl shadow p-4 space-y-1">
          <div className="flex justify-between items-center">
            <p className="font-semibold">{r.pemohon} <span className="text-xs text-slate-500">({r.peran})</span></p>
            <StatusBadge status={r.status} />
          </div>
          <p className="text-sm">{r.jenis} · {r.start_date} s/d {r.end_date} ({Number(r.days)} hari)</p>
          <p className="text-sm">Alasan: {r.reason}</p>
          {r.leader_note && <p className="text-sm text-slate-600">Catatan Ketua Divisi: {r.leader_note}</p>}
          <form action={keputusanHrd} className="pt-2 space-y-2">
            <input type="hidden" name="id" value={r.id} />
            <textarea name="catatan" placeholder="Catatan (wajib jika menolak)" className="w-full border rounded p-2 text-sm" />
            <div className="flex gap-2">
              <button name="aksi" value="approve" className="bg-green-600 text-white px-3 py-1 rounded">Setujui Final</button>
              <button name="aksi" value="reject" className="bg-red-600 text-white px-3 py-1 rounded">Tolak</button>
            </div>
          </form>
        </div>
      ))}
    </div>
  );
}
