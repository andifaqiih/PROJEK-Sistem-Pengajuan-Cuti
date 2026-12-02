import Link from 'next/link';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { ajukanCuti } from '@/lib/actions';
import { sisaKuota } from '@/lib/cuti';
import { AlertError } from '@/components/ui';
import { LeaveForm } from '@/components/LeaveForm';
import { QuotaRing } from '@/components/Motion';

export default async function AjukanCuti({ searchParams }) {
  const me = await currentUser();
  const tahun = new Date().getFullYear();
  const { rows: jenis } = await q(
    'select id, name, potong_kuota, min_notice_days, requires_attachment from leave_types order by id'
  );
  const { rows: rekan } = me.division_id
    ? await q(
        'select id, full_name from users where division_id=$1 and id<>$2 and active=true order by full_name',
        [me.division_id, me.id]
      )
    : { rows: [] };
  const totalKuota = Number(me.quota_tahunan);
  const sisa = await sisaKuota(me.id, totalKuota, tahun);
  const pct = totalKuota > 0 ? Math.max(0, Math.min(100, Math.round((sisa / totalKuota) * 100))) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Ajukan Cuti Baru</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Isi formulir di bawah ini untuk mengajukan permohonan cuti Anda.
          </p>
        </div>
        <Link href="/cuti" className="btn-secondary text-xs">
          &larr; Kembali ke Riwayat
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 beam-wrapper shadow-lg shadow-indigo-500/10">
          <div className="beam-inner p-6 sm:p-7 space-y-5">
            <AlertError message={searchParams?.error} />
            <LeaveForm jenis={jenis} rekan={rekan} action={ajukanCuti} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="beam-wrapper shadow-md shadow-indigo-500/10 animate-fade-up stagger-1">
            <div className="beam-inner p-5 space-y-3 text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Kuota Cuti Tahunan {tahun}</p>
              <QuotaRing sisa={sisa} total={totalKuota} />
              <p className="text-sm text-slate-600">
                Sisa kuota cuti tahunan: <span className="font-bold text-indigo-600">{sisa} hari</span>
              </p>
            </div>
          </div>

          <div className="card p-5 space-y-3 bg-indigo-50/70 border-indigo-100 animate-fade-up stagger-2">
            <h2 className="text-sm font-bold text-indigo-900">Ketentuan Singkat</h2>
            <ul className="space-y-2 text-xs text-indigo-900/80 leading-relaxed">
              <li className="flex gap-2">
                <span className="text-indigo-500 font-bold">&bull;</span>
                <span>Cuti Tahunan diajukan minimal H-3 sebelum tanggal mulai dan memotong kuota.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-indigo-500 font-bold">&bull;</span>
                <span>Cuti Sakit wajib mencantumkan catatan/link surat dokter.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-indigo-500 font-bold">&bull;</span>
                <span>Hari Sabtu &amp; Minggu tidak dihitung sebagai hari kerja cuti.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-indigo-500 font-bold">&bull;</span>
                <span>Pengajuan berstatus Pending dapat dibatalkan dan kuota otomatis kembali.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
