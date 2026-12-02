import { login } from '@/lib/actions';
import { AlertError } from '@/components/ui';

const DEMO_AKUN = [
  { role: 'Admin', username: 'admin' },
  { role: 'HRD', username: 'hrd' },
  { role: 'Ketua Divisi', username: 'ketua' },
  { role: 'Karyawan', username: 'karyawan' },
];

export default function LoginPage({ searchParams }) {
  const error = searchParams?.error;

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      {/* Left Hero Panel */}
      <div className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 text-white flex-col justify-between">
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-white/15 backdrop-blur grid place-items-center ring-1 ring-white/25">
            <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
              />
            </svg>
          </div>
          <div>
            <p className="text-xl font-bold tracking-tight">CutiFlow</p>
            <p className="text-xs text-indigo-100/80">Sistem Manajemen Cuti Karyawan</p>
          </div>
        </div>

        <div className="relative space-y-6 max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur ring-1 ring-white/20">
            <span className="h-2 w-2 rounded-full bg-emerald-300" />
            Terintegrasi &amp; Transparan
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
            Kelola pengajuan cuti tim dengan lebih cepat dan rapi.
          </h1>
          <p className="text-indigo-100/90 text-sm leading-relaxed">
            Ajukan cuti dalam hitungan detik, pantau sisa kuota tahunan otomatis, dan proses persetujuan berjenjang
            antara Ketua Divisi dan HRD dalam satu dashboard.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2">
            {[
              ['Alur Persetujuan Berjenjang', 'Verifikasi Ketua Divisi lalu persetujuan final HRD.'],
              ['Perhitungan Kuota Otomatis', 'Hari kerja dihitung otomatis tanpa perlu kalkulasi manual.'],
              ['Pelacakan Status Real-Time', 'Pantau setiap pengajuan beserta catatan dari atasan.'],
            ].map(([title, desc]) => (
              <div key={title} className="flex items-start gap-3 rounded-xl bg-white/10 p-3 backdrop-blur-sm ring-1 ring-white/15">
                <div className="h-6 w-6 shrink-0 rounded-lg bg-emerald-400/20 text-emerald-200 grid place-items-center mt-0.5">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-xs text-indigo-100/80">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-indigo-200/75">&copy; {new Date().getFullYear()} CutiFlow · Sistem Manajemen Cuti</p>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex items-center justify-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white grid place-items-center shadow-sm">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
                />
              </svg>
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">CutiFlow</span>
          </div>

          <div className="card p-7 sm:p-8 space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Masuk ke Akun</h2>
              <p className="mt-1 text-sm text-slate-500">Masukkan username atau email Anda untuk melanjutkan.</p>
            </div>

            {error && <AlertError message="Username atau password salah. Silakan periksa kembali." />}

            <form action={login} className="space-y-4">
              <label className="space-y-1.5 block">
                <span className="text-sm font-semibold text-slate-700 block">Username atau Email</span>
                <input
                  name="username"
                  required
                  autoComplete="username"
                  placeholder="contoh: karyawan"
                  className="input-field"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-sm font-semibold text-slate-700 block">Password</span>
                <input
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="input-field"
                />
              </label>

              <label className="flex items-center gap-2.5 text-sm text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="remember"
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Ingat saya selama 30 hari</span>
              </label>

              <button type="submit" className="btn-primary w-full py-3">
                Masuk
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Akun Demo Tersedia</span>
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono font-semibold text-indigo-700">
                Password: 057
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_AKUN.map((a) => (
                <div
                  key={a.username}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-1.5 text-xs border border-slate-100"
                >
                  <span className="text-slate-500">{a.role}</span>
                  <code className="font-semibold text-slate-800">{a.username}</code>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
