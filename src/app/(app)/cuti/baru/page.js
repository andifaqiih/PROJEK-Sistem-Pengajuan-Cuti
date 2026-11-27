import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { ajukanCuti } from '@/lib/actions';
import { sisaKuota } from '@/lib/cuti';

export default async function AjukanCuti({ searchParams }) {
  const me = await currentUser();
  const tahun = new Date().getFullYear();
  const { rows: jenis } = await q('select id, name from leave_types order by id');
  const { rows: rekan } = me.division_id
    ? await q(
        'select id, full_name from users where division_id=$1 and id<>$2 and active=true order by full_name',
        [me.division_id, me.id]
      )
    : { rows: [] };
  const sisa = await sisaKuota(me.id, Number(me.quota_tahunan), tahun);
  const error = searchParams?.error;

  return (
    <div className="max-w-xl bg-white p-6 rounded-xl shadow">
      <h1 className="text-xl font-bold mb-1">Ajukan Cuti</h1>
      <p className="text-sm text-slate-600 mb-4">Sisa kuota cuti tahunan: {sisa} hari</p>
      {error && <p className="bg-red-50 text-red-700 p-2 rounded mb-3 text-sm">{error}</p>}

      <form action={ajukanCuti} className="space-y-3">
        <select name="leave_type_id" required className="w-full border rounded p-2">
          <option value="">Pilih jenis cuti</option>
          {jenis.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}
        </select>
        <label className="text-sm flex gap-2 items-center">
          <input type="checkbox" name="half_day" /> Setengah hari (0.5)
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm space-y-1">
            <span className="text-slate-600 block">Tanggal mulai</span>
            <input type="date" name="start_date" required className="w-full border rounded p-2" />
          </label>
          <label className="text-sm space-y-1">
            <span className="text-slate-600 block">Tanggal selesai</span>
            <input type="date" name="end_date" className="w-full border rounded p-2" title="Tanggal selesai (diabaikan jika setengah hari)" />
          </label>
        </div>
        <textarea name="reason" required placeholder="Alasan cuti" className="w-full border rounded p-2" />
        <select name="handover_user_id" className="w-full border rounded p-2">
          <option value="">Rekan pengganti (opsional)</option>
          {rekan.map((r) => <option key={r.id} value={r.id}>{r.full_name}</option>)}
        </select>
        <textarea name="task_notes" placeholder="Catatan tugas / handover" className="w-full border rounded p-2" />
        <textarea name="address" placeholder="Alamat selama cuti" className="w-full border rounded p-2" />
        <input name="emergency_contact" placeholder="Nomor darurat" className="w-full border rounded p-2" />
        <input name="attachment_note" placeholder="Link/nama file surat dokter (wajib untuk Cuti Sakit)" className="w-full border rounded p-2" />
        <button className="w-full bg-indigo-600 text-white py-2 rounded">Ajukan</button>
      </form>
    </div>
  );
}
