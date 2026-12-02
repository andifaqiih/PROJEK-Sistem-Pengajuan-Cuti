import Link from 'next/link';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { sisaKuota, todayISO } from '@/lib/cuti';
import { RoleBadge, StatusBadge } from '@/components/ui';
import { CountUp, QuotaRing, TiltCard } from '@/components/Motion';
import { AmbientCanvas } from '@/components/AmbientCanvas';

const ACCENTS = [
  { bg: 'bg-indigo-50', text: 'text-indigo-600', ring: 'ring-indigo-100' },
  { bg: 'bg-amber-50', text: 'text-amber-600', ring: 'ring-amber-100' },
  { bg: 'bg-emerald-50', text: 'text-emerald-600', ring: 'ring-emerald-100' },
  { bg: 'bg-violet-50', text: 'text-violet-600', ring: 'ring-violet-100' },
];

const STAGGERS = ['stagger-1', 'stagger-2', 'stagger-3', 'stagger-4', 'stagger-5', 'stagger-6'];

function StatCard({ label, nilai, satuan, index }) {
  const accent = ACCENTS[index % ACCENTS.length];
  const stagger = STAGGERS[index % STAGGERS.length];
  return (
    <TiltCard
      maxTilt={8}
      className={`group card hover:shadow-xl hover:shadow-indigo-500/15 hover:border-indigo-200/80 p-5 animate-fade-up ${stagger}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            <CountUp value={nilai} />
            {satuan && <span className="ml-1 text-sm font-medium text-slate-400">{satuan}</span>}
          </p>
        </div>
        <div
          className={`h-11 w-11 rounded-2xl ${accent.bg} ${accent.text} ring-4 ${accent.ring} grid place-items-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
            />
          </svg>
        </div>
      </div>
    </TiltCard>
  );
}

export default async function Dashboard() {
  const me = await currentUser();
  const tahun = new Date().getFullYear();
  const hari = todayISO();
  let kartu = [];
  let recent = [];
  let quotaInfo = null;

  if (me.role === 'admin') {
    const { rows: [s] } = await q(`
      select (select count(*) from users where active) aktif,
             (select count(*) from users where not active) nonaktif,
             (select count(*) from leave_requests where status='Pending') pending,
             (select count(*) from divisions) divisi`);
    kartu = [
      ['Karyawan Aktif', s.aktif, 'orang'],
      ['Karyawan Nonaktif', s.nonaktif, 'orang'],
      ['Pengajuan Pending', s.pending, 'berkas'],
      ['Total Divisi', s.divisi, 'divisi'],
    ];
    const { rows } = await q(`
      select r.id, r.start_date, r.end_date, r.days, r.status, u.full_name pemohon, t.name jenis
      from leave_requests r
      join users u on u.id=r.user_id
      join leave_types t on t.id=r.leave_type_id
      order by r.created_at desc limit 5`);
    recent = rows;
  } else if (me.role === 'user') {
    const totalKuota = Number(me.quota_tahunan);
    const sisa = await sisaKuota(me.id, totalKuota, tahun);
    quotaInfo = { sisa, total: totalKuota };
    const { rows: [s] } = await q(`
      select count(*) total, count(*) filter (where t.name='Cuti Sakit') sakit
      from leave_requests r join leave_types t on t.id=r.leave_type_id
      where r.user_id=$1`, [me.id]);
    kartu = [
      ['Sisa Cuti Tahunan', sisa, 'hari'],
      ['Cuti Sakit Diajukan', s.sakit, 'kali'],
      ['Total Pengajuan', s.total, 'berkas'],
    ];
    const { rows } = await q(`
      select r.id, r.start_date, r.end_date, r.days, r.status, t.name jenis
      from leave_requests r join leave_types t on t.id=r.leave_type_id
      where r.user_id=$1 order by r.created_at desc limit 5`, [me.id]);
    recent = rows;
  } else if (me.role === 'ketua') {
    const totalKuota = Number(me.quota_tahunan);
    const sisa = await sisaKuota(me.id, totalKuota, tahun);
    quotaInfo = { sisa, total: totalKuota };
    const { rows: [s] } = await q(`
      select count(*) masuk,
             count(*) filter (where r.status='Pending') pending,
             count(*) filter (where r.status='Approved' and r.start_date <= $2 and r.end_date >= $2) sedang_cuti
      from leave_requests r
      join users u on u.id=r.user_id
      join divisions d on d.id=u.division_id
      where d.head_id=$1 and u.role='user'`, [me.id, hari]);
    kartu = [
      ['Pengajuan Masuk', s.masuk, 'berkas'],
      ['Pending Verifikasi', s.pending, 'berkas'],
      ['Anggota Sedang Cuti', s.sedang_cuti, 'orang'],
      ['Sisa Cuti Pribadi', sisa, 'hari'],
    ];
    const { rows } = await q(`
      select r.id, r.start_date, r.end_date, r.days, r.status, u.full_name pemohon, t.name jenis
      from leave_requests r
      join users u on u.id=r.user_id
      join divisions d on d.id=u.division_id
      join leave_types t on t.id=r.leave_type_id
      where d.head_id=$1 and u.role='user'
      order by r.created_at desc limit 5`, [me.id]);
    recent = rows;
  } else {
    const awalBulan = `${hari.slice(0, 7)}-01`;
    const totalKuota = Number(me.quota_tahunan);
    const sisa = await sisaKuota(me.id, totalKuota, tahun);
    quotaInfo = { sisa, total: totalKuota };
    const { rows: [s] } = await q(`
      select count(*) filter (where r.created_at >= $2) bulan_ini,
             count(*) filter (where (u.role='user' and r.status='Approved by Leader')
                                 or (u.role='user' and d.head_id is null and r.status='Pending')
                                 or (u.role in ('ketua', 'hrd') and r.status='Pending')) pending,
             count(*) filter (where r.status='Approved' and r.start_date <= $1 and r.end_date >= $1) sedang_cuti
      from leave_requests r
      join users u on u.id=r.user_id
      left join divisions d on d.id=u.division_id`, [hari, awalBulan]);
    kartu = [
      ['Pengajuan Bulan Ini', s.bulan_ini, 'berkas'],
      ['Menunggu Persetujuan Final', s.pending, 'berkas'],
      ['Sedang Cuti Hari Ini', s.sedang_cuti, 'orang'],
      ['Sisa Cuti Pribadi', sisa, 'hari'],
    ];
    const { rows } = await q(`
      select r.id, r.start_date, r.end_date, r.days, r.status, u.full_name pemohon, t.name jenis
      from leave_requests r
      join users u on u.id=r.user_id
      join leave_types t on t.id=r.leave_type_id
      order by r.created_at desc limit 5`);
    recent = rows;
  }

  const pctKuota = quotaInfo && quotaInfo.total > 0
    ? Math.max(0, Math.min(100, Math.round((quotaInfo.sisa / quotaInfo.total) * 100)))
    : 0;

  return (
    <div className="space-y-6">
      {/* Interactive Constellation Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-900 to-violet-900 animate-gradient-flow p-6 sm:p-8 text-white shadow-xl shadow-indigo-900/25">
        <AmbientCanvas variant="dark" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute right-24 -bottom-16 h-48 w-48 rounded-full bg-fuchsia-400/20 blur-3xl animate-float-reverse" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-0.5 text-xs font-semibold backdrop-blur ring-1 ring-white/25">
                <span className="relative flex h-2 w-2 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-cyan-300 animate-pulse-ring" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
                </span>
                {hari}
              </span>
              {me.division_name && (
                <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-0.5 text-xs font-semibold backdrop-blur ring-1 ring-white/25">
                  Divisi {me.division_name}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Halo,{' '}
              <span className="bg-gradient-to-r from-white via-cyan-100 to-indigo-200 bg-clip-text text-transparent">
                {me.full_name}
              </span>
            </h1>
            <p className="text-sm text-indigo-100/85 max-w-xl">
              {me.role === 'admin' && 'Kelola data pengguna, kuota cuti, dan struktur divisi perusahaan dari satu tempat.'}
              {me.role === 'hrd' && 'Tinjau pengajuan cuti yang siap diputuskan dan pantau kehadiran tim hari ini.'}
              {me.role === 'ketua' && 'Verifikasi pengajuan cuti anggota divisi Anda agar operasional tim tetap berjalan lancar.'}
              {me.role === 'user' && 'Pantau sisa kuota tahunan Anda dan ajukan permohonan cuti dengan cepat.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            {me.role !== 'admin' && (
              <Link
                href="/cuti/baru"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-lg shadow-indigo-950/20 transition-all duration-200 hover:bg-cyan-50 hover:-translate-y-0.5 hover:shadow-xl active:scale-95"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Ajukan Cuti
              </Link>
            )}
            {me.role === 'ketua' && (
              <Link
                href="/verifikasi"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur transition-all duration-200 hover:bg-white/25 hover:-translate-y-0.5 active:scale-95"
              >
                Verifikasi Tim
              </Link>
            )}
            {me.role === 'hrd' && (
              <Link
                href="/persetujuan"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur transition-all duration-200 hover:bg-white/25 hover:-translate-y-0.5 active:scale-95"
              >
                Persetujuan HRD
              </Link>
            )}
            {me.role === 'admin' && (
              <>
                <Link
                  href="/admin/users"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-lg transition-all duration-200 hover:bg-cyan-50 hover:-translate-y-0.5 active:scale-95"
                >
                  Kelola Pengguna
                </Link>
                <Link
                  href="/admin/divisi"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur transition-all duration-200 hover:bg-white/25 hover:-translate-y-0.5 active:scale-95"
                >
                  Kelola Divisi
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 3D Tilt KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kartu.map(([label, nilai, satuan], i) => (
          <StatCard key={label} label={label} nilai={nilai} satuan={satuan} index={i} />
        ))}
      </div>

      {/* Glowing Beam Quota Ring + Recent Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        {quotaInfo && (
          <div className="beam-wrapper shadow-lg shadow-indigo-500/10 animate-fade-up stagger-4">
            <div className="beam-inner p-6 h-full flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900">Kuota Cuti {tahun}</h2>
                <RoleBadge role={me.role} />
              </div>

              <QuotaRing sisa={quotaInfo.sisa} total={quotaInfo.total} />

              <div className="space-y-2">
                <p className="text-center text-xs text-slate-500">
                  <span className="font-bold text-indigo-600">{pctKuota}%</span> kuota tahunan masih tersedia.
                </p>
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Divisi</span>
                  <span className="font-semibold text-slate-800">{me.division_name ?? 'Belum ditentukan'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className={`card p-6 space-y-4 animate-fade-up stagger-5 ${quotaInfo ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Aktivitas Pengajuan Terbaru</h2>
            <Link
              href={me.role === 'ketua' ? '/verifikasi' : me.role === 'hrd' ? '/persetujuan' : '/cuti'}
              className="group inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <span>Lihat semua</span>
              <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-sm text-slate-500">
              Belum ada aktivitas pengajuan cuti saat ini.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recent.map((r, i) => (
                <div
                  key={r.id}
                  className={`animate-slide-right ${STAGGERS[i % STAGGERS.length]} -mx-2 px-3 py-3 rounded-xl flex flex-wrap items-center justify-between gap-3 transition-all duration-200 hover:bg-indigo-50/50 hover:translate-x-1`}
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-slate-800">
                      {r.pemohon ? `${r.pemohon} · ` : ''}
                      {r.jenis}
                    </p>
                    <p className="text-xs text-slate-500">
                      {r.start_date} s/d {r.end_date} · <span className="font-medium text-slate-700">{Number(r.days)} hari</span>
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
