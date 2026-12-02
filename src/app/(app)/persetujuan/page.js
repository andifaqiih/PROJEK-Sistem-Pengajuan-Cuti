import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { keputusanHrd } from '@/lib/actions';
import { AlertError, Avatar, EmptyState, RoleBadge, StatusBadge } from '@/components/ui';
import { TiltCard } from '@/components/Motion';

export default async function PersetujuanHrd({ searchParams }) {
  const me = await currentUser();
  if (me.role !== 'hrd') redirect('/dashboard');

  const { rows } = await q(`
    select r.id, r.start_date, r.end_date, r.days, r.reason, r.leader_note, r.status,
           u.full_name pemohon, u.role peran, d.name divisi, t.name jenis
    from leave_requests r
    join users u on u.id=r.user_id
    left join divisions d on d.id=u.division_id
    join leave_types t on t.id=r.leave_type_id
    where (u.role='user' and r.status='Approved by Leader')
       or (u.role='user' and d.head_id is null and r.status='Pending')
       or (u.role in ('ketua', 'hrd') and r.status='Pending')
    order by r.created_at`);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Persetujuan Final HRD</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Berikan keputusan final atas pengajuan cuti yang telah terverifikasi.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
          {rows.length > 0 && (
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-500 animate-pulse-ring" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-indigo-500" />
            </span>
          )}
          {rows.length} menunggu keputusan
        </span>
      </div>

      <AlertError message={searchParams?.error} />

      {rows.length === 0 ? (
        <EmptyState
          title="Antrean persetujuan kosong"
          description="Tidak ada pengajuan cuti yang menunggu persetujuan final HRD saat ini."
        />
      ) : (
        <div className="space-y-5">
          {rows.map((r, i) => (
            <TiltCard
              key={r.id}
              maxTilt={2.5}
              style={{ animationDelay: `${Math.min(i, 6) * 70}ms` }}
              className="card hover:shadow-xl hover:shadow-indigo-500/10 overflow-hidden animate-fade-up"
            >
              <div className="grid lg:grid-cols-5">
                {/* Left Details Panel */}
                <div className="lg:col-span-3 p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={r.pemohon} size="lg" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-slate-900">{r.pemohon}</p>
                          <RoleBadge role={r.peran} />
                          {r.divisi && (
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                              {r.divisi}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          <span className="font-semibold text-indigo-600">{r.jenis}</span> · {r.start_date} s/d {r.end_date} ({Number(r.days)} hari)
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>

                  <div className="space-y-2.5 bg-slate-50/90 rounded-2xl p-4 border border-slate-100 text-sm">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Alasan Pengajuan</p>
                      <p className="text-slate-700 mt-0.5">{r.reason}</p>
                    </div>
                    {r.leader_note && (
                      <div className="rounded-xl bg-sky-50 border border-sky-100 px-3 py-2 text-xs text-sky-800">
                        <span className="font-semibold">Catatan Ketua Divisi:</span> {r.leader_note}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Decision Console */}
                <div className="lg:col-span-2 bg-slate-50/80 border-t lg:border-t-0 lg:border-l border-slate-100 p-6 flex flex-col justify-center">
                  <form action={keputusanHrd} className="space-y-3">
                    <input type="hidden" name="id" value={r.id} />
                    <label className="space-y-1.5 block">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Keputusan Final HRD
                      </span>
                      <textarea
                        name="catatan"
                        rows={3}
                        placeholder="Catatan HRD (wajib diisi jika menolak)..."
                        className="input-field bg-white"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        name="aksi"
                        value="approve"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-emerald-500 hover:-translate-y-0.5 active:scale-95"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                        Setujui Final
                      </button>
                      <button
                        name="aksi"
                        value="reject"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-rose-500 hover:-translate-y-0.5 active:scale-95"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Tolak
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      )}
    </div>
  );
}
