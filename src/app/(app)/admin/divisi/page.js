import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { buatDivisi } from '@/lib/actions';
import { AlertError, Avatar, RoleBadge } from '@/components/ui';
import { TiltCard } from '@/components/Motion';
import { DivisionCreateToggle } from '@/components/DivisionCreateToggle';

const THEMES = [
  { strip: 'from-indigo-500 via-violet-500 to-purple-500', pill: 'bg-indigo-50 text-indigo-700', iconBg: 'bg-indigo-100 text-indigo-600' },
  { strip: 'from-rose-500 via-pink-500 to-fuchsia-500', pill: 'bg-rose-50 text-rose-700', iconBg: 'bg-rose-100 text-rose-600' },
  { strip: 'from-emerald-500 via-teal-500 to-cyan-500', pill: 'bg-emerald-50 text-emerald-700', iconBg: 'bg-emerald-100 text-emerald-600' },
  { strip: 'from-amber-500 via-orange-500 to-rose-500', pill: 'bg-amber-50 text-amber-700', iconBg: 'bg-amber-100 text-amber-600' },
  { strip: 'from-sky-500 via-blue-500 to-indigo-500', pill: 'bg-sky-50 text-sky-700', iconBg: 'bg-sky-100 text-sky-600' },
  { strip: 'from-violet-500 via-purple-500 to-indigo-500', pill: 'bg-violet-50 text-violet-700', iconBg: 'bg-violet-100 text-violet-600' },
  { strip: 'from-cyan-500 via-teal-500 to-emerald-500', pill: 'bg-cyan-50 text-cyan-700', iconBg: 'bg-cyan-100 text-cyan-600' },
];

export default async function KelolaDivisi({ searchParams }) {
  const me = await currentUser();
  if (me.role !== 'admin') redirect('/dashboard');

  const { rows: divisi } = await q(`
    select d.id, d.name, d.description, d.head_id, h.full_name head, h.username head_username
    from divisions d left join users h on h.id=d.head_id
    order by d.name`);

  const { rows: anggotaRows } = await q(`
    select id, username, full_name, role, division_id, quota_tahunan
    from users
    where division_id is not null and active=true
    order by case role when 'ketua' then 1 when 'hrd' then 2 else 3 end, full_name`);

  const { rows: calonKetua } = await q(`
    select id, full_name from users
    where role='ketua' and id not in (select head_id from divisions where head_id is not null)
    order by full_name`);

  const membersByDiv = {};
  for (const m of anggotaRows) {
    if (!membersByDiv[m.division_id]) membersByDiv[m.division_id] = [];
    membersByDiv[m.division_id].push(m);
  }

  return (
    <div className="space-y-6">
      <DivisionCreateToggle
        calonKetua={calonKetua}
        createAction={buatDivisi}
        hasError={Boolean(searchParams?.error)}
      />

      <AlertError message={searchParams?.error} />

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="card p-4 flex items-center justify-between animate-fade-up stagger-1">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Divisi</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{divisi.length}</p>
          </div>
          <span className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 grid place-items-center font-bold text-sm">
            #
          </span>
        </div>
        <div className="card p-4 flex items-center justify-between animate-fade-up stagger-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Memiliki Ketua</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {divisi.filter((d) => d.head_id).length}
            </p>
          </div>
          <span className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 grid place-items-center font-bold text-sm">
            ✓
          </span>
        </div>
        <div className="card p-4 flex items-center justify-between col-span-2 sm:col-span-1 animate-fade-up stagger-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Anggota Divisi</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{anggotaRows.length}</p>
          </div>
          <span className="h-9 w-9 rounded-xl bg-violet-50 text-violet-600 grid place-items-center font-bold text-sm">
            ★
          </span>
        </div>
      </div>

      {/* Gorgeous Bento Grid of Division Cards */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {divisi.map((d, i) => {
          const theme = THEMES[i % THEMES.length];
          const members = membersByDiv[d.id] || [];
          return (
            <TiltCard
              key={d.id}
              maxTilt={4.5}
              style={{ animationDelay: `${Math.min(i, 7) * 65}ms` }}
              className="card hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-200/80 overflow-hidden flex flex-col animate-fade-up"
            >
              {/* Colored Gradient Top Ribbon */}
              <div className={`h-2 w-full bg-gradient-to-r ${theme.strip}`} />

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                {/* Division Title & Desc */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`h-9 w-9 rounded-xl ${theme.iconBg} grid place-items-center font-extrabold text-sm shrink-0`}>
                        {d.name.slice(0, 2).toUpperCase()}
                      </div>
                      <h2 className="text-base font-extrabold text-slate-900 leading-tight">{d.name}</h2>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${theme.pill}`}>
                      {members.length} anggota
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {d.description || 'Belum ada deskripsi divisi.'}
                  </p>
                </div>

                {/* Head of Division Highlight */}
                <div className="rounded-xl bg-slate-50/90 border border-slate-100 p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {d.head ? (
                      <>
                        <Avatar name={d.head} size="sm" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Ketua Divisi
                          </p>
                          <p className="text-xs font-bold text-slate-800 truncate">{d.head}</p>
                        </div>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Ketua belum ditetapkan</span>
                    )}
                  </div>
                  {d.head_username && (
                    <code className="text-[11px] font-mono text-slate-400 shrink-0">@{d.head_username}</code>
                  )}
                </div>

                {/* Member List Inside Card */}
                <div className="space-y-2 pt-1 border-t border-slate-100">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Anggota Tim
                  </p>
                  {members.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-1">Belum ada anggota terdaftar.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {members.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 bg-white border border-slate-100/90 hover:border-indigo-200/70 hover:bg-indigo-50/30 transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Avatar name={m.full_name} size="sm" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-800 truncate">{m.full_name}</p>
                              <p className="text-[10px] font-mono text-slate-400 truncate">@{m.username}</p>
                            </div>
                          </div>
                          <RoleBadge role={m.role} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </TiltCard>
          );
        })}
      </div>
    </div>
  );
}
