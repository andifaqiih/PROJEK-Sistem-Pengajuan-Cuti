import Link from 'next/link';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { batalkanCuti } from '@/lib/actions';
import { sisaKuota } from '@/lib/cuti';
import { AlertError, EmptyState, StatusBadge } from '@/components/ui';
import { CountUp, TiltCard } from '@/components/Motion';

function ApprovalSteps({ status }) {
  const steps = [
    { label: 'Diajukan', done: true },
    {
      label: 'Verifikasi Ketua',
      done: status === 'Approved by Leader' || status === 'Approved',
      active: status === 'Pending',
      failed: status === 'Rejected',
    },
    {
      label: 'Persetujuan HRD',
      done: status === 'Approved',
      active: status === 'Approved by Leader',
      failed: status === 'Rejected',
    },
  ];

  if (status === 'Cancelled') return null;

  return (
    <div className="flex flex-wrap items-center gap-2 pt-2">
      {steps.map((s, idx) => (
        <div key={s.label} className="flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium ${
              s.done
                ? 'bg-emerald-50 text-emerald-700'
                : s.failed
                ? 'bg-rose-50 text-rose-600'
                : s.active
                ? 'bg-amber-50 text-amber-700'
                : 'bg-slate-100 text-slate-400'
            }`}
          >
            <span className="relative flex h-2 w-2 items-center justify-center">
              {s.active && <span className="absolute inline-flex h-full w-full rounded-full bg-amber-500 animate-pulse-ring" />}
              <span
                className={`relative inline-flex h-1.5 w-1.5 rounded-full ${
                  s.done ? 'bg-emerald-500' : s.failed ? 'bg-rose-500' : s.active ? 'bg-amber-500' : 'bg-slate-300'
                }`}
              />
            </span>
            {s.label}
          </span>
          {idx < steps.length - 1 && <span className="text-slate-300">&rarr;</span>}
        </div>
      ))}
    </div>
  );
}

export default async function CutiSaya({ searchParams }) {
  const me = await currentUser();
  const tahun = new Date().getFullYear();
  const sisa = await sisaKuota(me.id, Number(me.quota_tahunan), tahun);

  const { rows } = await q(
    `select r.id, r.start_date, r.end_date, r.days, r.reason, r.status,
            r.leader_note, r.hrd_note, r.cancel_reason, t.name jenis
     from leave_requests r join leave_types t on t.id=r.leave_type_id
     where r.user_id=$1 order by r.created_at desc`,
    [me.id]
  );

  const menunggu = rows.filter((r) => r.status === 'Pending' || r.status === 'Approved by Leader').length;
  const disetujui = rows.filter((r) => r.status === 'Approved').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Riwayat Cuti Saya</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Pantau alur persetujuan dan sisa kuota cuti tahunan Anda secara real-time.
          </p>
        </div>
        <Link href="/cuti/baru" className="btn-primary shrink-0">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Ajukan Cuti Baru
        </Link>
      </div>

      {/* Mini Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          ['Sisa Kuota', sisa, 'hari', 'from-indigo-500 to-violet-500'],
          ['Total Pengajuan', rows.length, 'berkas', 'from-sky-500 to-cyan-500'],
          ['Sedang Diproses', menunggu, 'berkas', 'from-amber-500 to-orange-500'],
          ['Disetujui', disetujui, 'kali', 'from-emerald-500 to-teal-500'],
        ].map(([label, val, unit, grad], i) => (
          <div
            key={label}
            style={{ animationDelay: `${i * 55}ms` }}
            className="card p-4 flex items-center justify-between animate-fade-up"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                <CountUp value={val} />
                <span className="ml-1 text-xs font-medium text-slate-400">{unit}</span>
              </p>
            </div>
            <div className={`h-2.5 w-9 rounded-full bg-gradient-to-r ${grad}`} />
          </div>
        ))}
      </div>

      <AlertError message={searchParams?.error} />

      {rows.length === 0 ? (
        <EmptyState
          title="Belum ada pengajuan cuti"
          description="Anda belum pernah mengajukan cuti. Klik tombol di bawah untuk membuat pengajuan pertama Anda."
          action={
            <Link href="/cuti/baru" className="btn-primary">
              Ajukan Cuti Sekarang
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {rows.map((r, i) => (
            <TiltCard
              key={r.id}
              maxTilt={3}
              style={{ animationDelay: `${Math.min(i, 6) * 65}ms` }}
              className="card hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-200/80 p-5 sm:p-6 space-y-3 animate-fade-up"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="hidden sm:flex flex-col items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 px-3 py-2 text-center shrink-0">
                    <span className="text-[10px] font-bold uppercase text-indigo-500">Durasi</span>
                    <span className="text-lg font-extrabold text-indigo-700 leading-tight">{Number(r.days)}</span>
                    <span className="text-[10px] font-semibold text-indigo-500">hari</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">{r.jenis}</h2>
                      <span className="sm:hidden rounded-lg bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                        {Number(r.days)} hari
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 flex items-center gap-1.5">
                      <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
                        />
                      </svg>
                      <span>
                        {r.start_date} s/d {r.end_date}
                      </span>
                    </p>
                  </div>
                </div>
                <StatusBadge status={r.status} />
              </div>

              {r.reason && (
                <p className="text-sm text-slate-600 bg-slate-50/90 rounded-xl px-4 py-2.5 border border-slate-100">
                  <span className="font-semibold text-slate-700">Alasan:</span> {r.reason}
                </p>
              )}

              <ApprovalSteps status={r.status} />

              {(r.leader_note || r.hrd_note || r.cancel_reason) && (
                <div className="grid sm:grid-cols-2 gap-2 pt-1 text-xs">
                  {r.leader_note && (
                    <div className="rounded-xl bg-sky-50 border border-sky-100 px-3.5 py-2 text-sky-800">
                      <span className="font-semibold">Catatan Ketua Divisi:</span> {r.leader_note}
                    </div>
                  )}
                  {r.hrd_note && (
                    <div className="rounded-xl bg-indigo-50 border border-indigo-100 px-3.5 py-2 text-indigo-800">
                      <span className="font-semibold">Catatan HRD:</span> {r.hrd_note}
                    </div>
                  )}
                  {r.cancel_reason && (
                    <div className="rounded-xl bg-slate-100 border border-slate-200 px-3.5 py-2 text-slate-700 sm:col-span-2">
                      <span className="font-semibold">Alasan Pembatalan:</span> {r.cancel_reason}
                    </div>
                  )}
                </div>
              )}

              {r.status === 'Pending' && (
                <form action={batalkanCuti} className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-slate-100">
                  <input type="hidden" name="id" value={r.id} />
                  <input
                    name="alasan"
                    required
                    placeholder="Tulis alasan pembatalan jika ingin membatalkan..."
                    className="input-field py-2 text-xs flex-1"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 shrink-0"
                  >
                    Batalkan Pengajuan
                  </button>
                </form>
              )}
            </TiltCard>
          ))}
        </div>
      )}
    </div>
  );
}
