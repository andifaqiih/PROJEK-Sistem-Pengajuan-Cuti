import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { keputusanKetua } from '@/lib/actions';
import { AlertError, Avatar, EmptyState, StatusBadge } from '@/components/ui';
import { TiltCard } from '@/components/Motion';

export default async function Verifikasi({ searchParams }) {
  const me = await currentUser();
  if (me.role !== 'ketua') redirect('/dashboard');

  const { rows } = await q(
    `select r.id, r.start_date, r.end_date, r.days, r.reason, r.task_notes, r.status,
            u.full_name pemohon, t.name jenis, h.full_name rekan
     from leave_requests r
     join users u on u.id=r.user_id
     join divisions d on d.id=u.division_id
     join leave_types t on t.id=r.leave_type_id
     left join users h on h.id=r.handover_user_id
     where d.head_id=$1 and u.role='user' and r.status='Pending'
     order by r.created_at`,
    [me.id]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Verifikasi Pengajuan</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Tinjau pengajuan cuti anggota divisi Anda sebelum diteruskan ke HRD.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-700 ring-1 ring-inset ring-amber-600/20">
          {rows.length > 0 && (
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span className="absolute inline-flex h-full w-full rounded-full bg-amber-500 animate-pulse-ring" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-500" />
            </span>
          )}
          {rows.length} menunggu verifikasi
        </span>
      </div>

      <AlertError message={searchParams?.error} />

      {rows.length === 0 ? (
        <EmptyState
          title="Semua pengajuan sudah diverifikasi"
          description="Tidak ada pengajuan cuti anggota divisi yang menunggu verifikasi saat ini."
        />
      ) : (
        <div className="space-y-4">
          {rows.map((r, i) => (
            <TiltCard
              key={r.id}
              maxTilt={3}
              style={{ animationDelay: `${Math.min(i, 6) * 70}ms` }}
              className="card hover:shadow-xl hover:shadow-indigo-500/10 p-6 space-y-4 animate-fade-up"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={r.pemohon} size="lg" />
                  <div>
                    <p className="font-bold text-slate-900">{r.pemohon}</p>
                    <p className="text-xs text-slate-500">
                      {r.jenis} · {r.start_date} s/d {r.end_date} ·{' '}
                      <span className="font-semibold text-slate-700">{Number(r.days)} hari</span>
                    </p>
                  </div>
                </div>
                <StatusBadge status={r.status} />
              </div>

              <div className="grid sm:grid-cols-3 gap-3 text-sm bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="sm:col-span-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Alasan</p>
                  <p className="text-slate-700 mt-0.5">{r.reason}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Rekan Pengganti</p>
                  <p className="text-slate-700 mt-0.5">{r.rekan ?? '-'}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Catatan Tugas</p>
                  <p className="text-slate-700 mt-0.5">{r.task_notes || '-'}</p>
                </div>
              </div>

              <form action={keputusanKetua} className="space-y-3 pt-1">
                <input type="hidden" name="id" value={r.id} />
                <textarea
                  name="catatan"
                  rows={2}
                  placeholder="Tambahkan catatan verifikasi (wajib diisi jika menolak)..."
                  className="input-field"
                />
                <div className="flex flex-wrap gap-2.5">
                  <button
                    name="aksi"
                    value="approve"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Setujui &amp; Teruskan ke HRD
                  </button>
                  <button
                    name="aksi"
                    value="reject"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-500"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Tolak
                  </button>
                </div>
              </form>
            </TiltCard>
          ))}
        </div>
      )}
    </div>
  );
}
