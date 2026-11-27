import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { keputusanKetua } from '@/lib/actions';
import { StatusBadge } from '@/components/ui';

export default async function Verifikasi({ searchParams }) {
  const me = await currentUser();
  if (me.role !== 'ketua') redirect('/dashboard');
  const { rows } = await q(`
    select r.id, r.start_date, r.end_date, r.days, r.reason, r.task_notes, r.status,
           u.full_name pemohon, t.name jenis, h.full_name rekan
    from leave_requests r
    join users u on u.id=r.user_id
    join divisions d on d.id=u.division_id
    join leave_types t on t.id=r.leave_type_id
    left join users h on h.id=r.handover_user_id
    where d.head_id=$1 and u.role='user' and r.status='Pending'
    order by r.created_at`, [me.id]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Verifikasi Pengajuan</h1>
      {searchParams?.error && <p className="bg-red-50 text-red-700 p-2 rounded text-sm">{searchParams.error}</p>}
      {rows.length === 0 && <p>Tidak ada pengajuan yang menunggu verifikasi.</p>}
      {rows.map((r) => (
        <div key={r.id} className="bg-white rounded-xl shadow p-4 space-y-1">
          <div className="flex justify-between items-center">
            <p className="font-semibold">{r.pemohon}</p>
            <StatusBadge status={r.status} />
          </div>
          <p className="text-sm">{r.jenis} · {r.start_date} s/d {r.end_date} ({Number(r.days)} hari)</p>
          <p className="text-sm">Alasan: {r.reason}</p>
          <p className="text-sm">Rekan pengganti: {r.rekan ?? '-'}</p>
          <p className="text-sm">Catatan tugas: {r.task_notes ?? '-'}</p>
          <form action={keputusanKetua} className="pt-2 space-y-2">
            <input type="hidden" name="id" value={r.id} />
            <textarea name="catatan" placeholder="Catatan (wajib jika menolak)" className="w-full border rounded p-2 text-sm" />
            <div className="flex gap-2">
              <button name="aksi" value="approve" className="bg-green-600 text-white px-3 py-1 rounded">Setujui</button>
              <button name="aksi" value="reject" className="bg-red-600 text-white px-3 py-1 rounded">Tolak</button>
            </div>
          </form>
        </div>
      ))}
    </div>
  );
}
