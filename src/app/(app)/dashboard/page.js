import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { sisaKuota, todayISO } from '@/lib/cuti';

function Kartu({ label, nilai }) {
  return (
    <div className="bg-white rounded-xl shadow p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold">{nilai}</p>
    </div>
  );
}

export default async function Dashboard() {
  const me = await currentUser();
  const tahun = new Date().getFullYear();
  const hari = todayISO();
  let kartu = [];

  if (me.role === 'admin') {
    const { rows: [s] } = await q(`
      select (select count(*) from users where active) aktif,
             (select count(*) from users where not active) nonaktif,
             (select count(*) from leave_requests where status='Pending') pending,
             (select count(*) from divisions) divisi`);
    kartu = [['Karyawan aktif', s.aktif], ['Karyawan nonaktif', s.nonaktif], ['Pengajuan pending', s.pending], ['Total divisi', s.divisi]];
  } else if (me.role === 'user') {
    const sisa = await sisaKuota(me.id, Number(me.quota_tahunan), tahun);
    const { rows: [s] } = await q(`
      select count(*) total, count(*) filter (where t.name='Cuti Sakit') sakit
      from leave_requests r join leave_types t on t.id=r.leave_type_id
      where r.user_id=$1`, [me.id]);
    kartu = [['Sisa cuti tahunan', sisa], ['Cuti sakit diajukan', s.sakit], ['Total pengajuan', s.total]];
  } else if (me.role === 'ketua') {
    const { rows: [s] } = await q(`
      select count(*) masuk,
             count(*) filter (where r.status='Pending') pending,
             count(*) filter (where r.status='Approved' and r.start_date <= $2 and r.end_date >= $2) sedang_cuti
      from leave_requests r
      join users u on u.id=r.user_id
      join divisions d on d.id=u.division_id
      where d.head_id=$1 and u.role='user'`, [me.id, hari]);
    kartu = [['Pengajuan masuk', s.masuk], ['Pending verifikasi', s.pending], ['Anggota sedang cuti', s.sedang_cuti]];
  } else {
    const awalBulan = `${hari.slice(0, 7)}-01`;
    const { rows: [s] } = await q(`
      select count(*) filter (where r.created_at >= $2) bulan_ini,
             count(*) filter (where (u.role='user' and r.status='Approved by Leader')
                                 or (u.role='user' and d.head_id is null and r.status='Pending')
                                 or (u.role in ('ketua', 'hrd') and r.status='Pending')) pending,
             count(*) filter (where r.status='Approved' and r.start_date <= $1 and r.end_date >= $1) sedang_cuti
      from leave_requests r
      join users u on u.id=r.user_id
      left join divisions d on d.id=u.division_id`, [hari, awalBulan]);
    kartu = [['Pengajuan bulan ini', s.bulan_ini], ['Menunggu persetujuan final', s.pending], ['Sedang cuti hari ini', s.sedang_cuti]];
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Halo, {me.full_name}</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kartu.map(([label, nilai]) => <Kartu key={label} label={label} nilai={String(nilai)} />)}
      </div>
      {me.role === 'user' && <p className="mt-4 text-sm text-slate-600">Divisi: {me.division_name ?? '-'}</p>}
    </div>
  );
}
