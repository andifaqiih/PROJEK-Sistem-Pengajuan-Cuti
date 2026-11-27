import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { batalkanCuti } from '@/lib/actions';
import { StatusBadge } from '@/components/ui';

export default async function CutiSaya({ searchParams }) {
  const me = await currentUser();
  const { rows } = await q(`
    select r.id, r.start_date, r.end_date, r.days, r.status, r.leader_note, r.hrd_note, r.cancel_reason, t.name jenis
    from leave_requests r join leave_types t on t.id=r.leave_type_id
    where r.user_id=$1 order by r.created_at desc`, [me.id]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Riwayat Cuti Saya</h1>
      {searchParams?.error && <p className="bg-red-50 text-red-700 p-2 rounded text-sm">{searchParams.error}</p>}
      {rows.length === 0 && <p>Belum ada pengajuan.</p>}
      {rows.map((r) => (
        <div key={r.id} className="bg-white rounded-xl shadow p-4 space-y-1">
          <div className="flex justify-between items-center">
            <p className="font-semibold">{r.jenis}</p>
            <StatusBadge status={r.status} />
          </div>
          <p className="text-sm">{r.start_date} s/d {r.end_date} ({Number(r.days)} hari)</p>
          {r.leader_note && <p className="text-sm text-slate-600">Catatan Ketua: {r.leader_note}</p>}
          {r.hrd_note && <p className="text-sm text-slate-600">Catatan HRD: {r.hrd_note}</p>}
          {r.cancel_reason && <p className="text-sm text-slate-600">Alasan batal: {r.cancel_reason}</p>}
          {r.status === 'Pending' && (
            <form action={batalkanCuti} className="flex gap-2 pt-2">
              <input type="hidden" name="id" value={r.id} />
              <input name="alasan" required placeholder="Alasan pembatalan" className="border rounded p-1 text-sm flex-1" />
              <button className="text-sm bg-slate-700 text-white px-3 rounded">Batalkan</button>
            </form>
          )}
        </div>
      ))}
    </div>
  );
}
