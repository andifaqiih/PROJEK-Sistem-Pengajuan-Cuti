'use client';

import { useMemo, useState } from 'react';
import { Avatar, RoleBadge } from './ui';
import { SubmitButton, TiltCard } from './Motion';

export function UsersDirectory({ users, divisi, createAction, hasError }) {
  const [search, setSearch] = useState('');
  const [filterDiv, setFilterDiv] = useState('ALL');
  const [filterRole, setFilterRole] = useState('ALL');
  const [view, setView] = useState('grid');
  const [showForm, setShowForm] = useState(Boolean(hasError));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (filterDiv !== 'ALL') {
        const divName = u.divisi ?? 'Tanpa Divisi';
        if (divName !== filterDiv) return false;
      }
      if (filterRole !== 'ALL' && u.role !== filterRole) return false;
      if (q) {
        const hay = `${u.full_name} ${u.username} ${u.email} ${u.divisi || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, search, filterDiv, filterRole]);

  const roleCounts = useMemo(() => {
    const c = { total: users.length, ketua: 0, user: 0, hrd: 0, admin: 0 };
    for (const u of users) {
      if (c[u.role] !== undefined) c[u.role]++;
    }
    return c;
  }, [users]);

  return (
    <div className="space-y-6">
      {/* Header + Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Manajemen Pengguna
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Direktori karyawan, ketua divisi, HRD, dan pengaturan kuota cuti tahunan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="btn-primary shrink-0"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
            {showForm ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            )}
          </svg>
          {showForm ? 'Tutup Form' : 'Tambah Pengguna Baru'}
        </button>
      </div>

      {/* Summary Mini Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          ['Total Akun', roleCounts.total, 'from-indigo-500 to-violet-500'],
          ['Ketua Divisi', roleCounts.ketua, 'from-sky-500 to-cyan-500'],
          ['Karyawan', roleCounts.user, 'from-emerald-500 to-teal-500'],
          ['Admin & HRD', roleCounts.admin + roleCounts.hrd, 'from-fuchsia-500 to-purple-500'],
        ].map(([label, val, grad], i) => (
          <div
            key={label}
            style={{ animationDelay: `${i * 60}ms` }}
            className="card p-4 flex items-center justify-between animate-fade-up"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{val}</p>
            </div>
            <div className={`h-2.5 w-10 rounded-full bg-gradient-to-r ${grad}`} />
          </div>
        ))}
      </div>

      {/* Collapsible Create User Panel */}
      {showForm && (
        <div className="beam-wrapper shadow-xl shadow-indigo-500/15 animate-fade-scale">
          <div className="beam-inner p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Formulir Tambah Pengguna</h2>
              <span className="text-xs text-slate-400">Field bertanda * wajib diisi</span>
            </div>
            <form action={createAction} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600">Nama Lengkap *</span>
                <input name="full_name" required placeholder="Contoh: Rina Wijaya" className="input-field" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600">Username *</span>
                <input name="username" required placeholder="rina.w" className="input-field" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600">Email *</span>
                <input name="email" type="email" required placeholder="rina@cuti.test" className="input-field" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600">Password Awal *</span>
                <input name="password" type="password" required placeholder="••••••••" className="input-field" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600">Role</span>
                <select name="role" className="input-field">
                  <option value="user">Karyawan</option>
                  <option value="ketua">Ketua Divisi</option>
                  <option value="hrd">HRD</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600">Divisi</span>
                <select name="division_id" className="input-field">
                  <option value="">-- Tanpa divisi --</option>
                  {divisi.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600">Kuota Tahunan (hari)</span>
                <input name="quota_tahunan" type="number" step="0.5" min="0" defaultValue="12" className="input-field" />
              </label>
              <div className="flex items-end">
                <SubmitButton loadingText="Menyimpan..." className="btn-primary w-full">
                  Simpan Pengguna
                </SubmitButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search + Filters + View Switcher */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <svg
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, username, email, atau divisi..."
              className="input-field pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="input-field w-auto py-2 text-xs font-semibold"
            >
              <option value="ALL">Semua Role</option>
              <option value="user">Karyawan</option>
              <option value="ketua">Ketua Divisi</option>
              <option value="hrd">HRD</option>
              <option value="admin">Admin</option>
            </select>

            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setView('grid')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  view === 'grid' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Kartu
              </button>
              <button
                type="button"
                onClick={() => setView('table')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  view === 'table' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Tabel
              </button>
            </div>
          </div>
        </div>

        {/* Division Filter Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {['ALL', ...divisi.map((d) => d.name)].map((dName) => {
            const active = filterDiv === dName;
            return (
              <button
                key={dName}
                type="button"
                onClick={() => setFilterDiv(dName)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                {dName === 'ALL' ? `Semua Divisi (${users.length})` : dName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">
          Tidak ada pengguna yang cocok dengan filter pencarian.
        </div>
      ) : view === 'grid' ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((u, i) => (
            <TiltCard
              key={u.id}
              maxTilt={5}
              style={{ animationDelay: `${Math.min(i, 9) * 40}ms` }}
              className="card hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-200/80 p-5 space-y-4 animate-fade-up"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={u.full_name} size="lg" />
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">{u.full_name}</p>
                    <p className="text-xs font-mono text-slate-400 truncate">@{u.username}</p>
                  </div>
                </div>
                <RoleBadge role={u.role} />
              </div>

              <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Email</span>
                  <span className="truncate font-medium text-slate-700">{u.email}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Divisi</span>
                  <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                    {u.divisi ?? 'Sistem'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Kuota Cuti</span>
                  <span className="font-bold text-slate-800">{Number(u.quota_tahunan)} hari / tahun</span>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden animate-fade-up">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Pengguna</th>
                  <th className="px-4 py-3.5">Username</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Divisi</th>
                  <th className="px-4 py-3.5">Kuota</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-indigo-50/40 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.full_name} size="sm" />
                        <div>
                          <p className="font-semibold text-slate-900">{u.full_name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600">@{u.username}</td>
                    <td className="px-4 py-3.5">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{u.divisi ?? '-'}</td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {Number(u.quota_tahunan)} hari
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {Boolean(u.active) ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                          Nonaktif
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
