import { login } from '@/lib/actions';
import { AlertError } from '@/components/ui';
import { LoginForm } from '@/components/LoginForm';

export default function LoginPage({ searchParams }) {
  const error = searchParams?.error;

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50 overflow-hidden">
      {/* Left Hero Panel */}
      <div className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-600 to-indigo-800 animate-gradient-flow p-12 text-white flex-col justify-between">
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-white/15 blur-3xl animate-float-slow" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-violet-300/25 blur-3xl animate-float-reverse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-sky-300/10 blur-3xl animate-float-slow" />

        <div className="relative flex items-center gap-3 animate-fade-up">
          <div className="h-11 w-11 rounded-2xl bg-white/15 backdrop-blur grid place-items-center ring-1 ring-white/25 transition-transform duration-300 hover:scale-110 hover:rotate-3">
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
          <span className="animate-fade-up stagger-1 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur ring-1 ring-white/20">
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-300 animate-pulse-ring" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
            </span>
            Terintegrasi &amp; Transparan
          </span>
          <h1 className="animate-fade-up stagger-2 text-4xl font-extrabold tracking-tight leading-tight">
            Kelola pengajuan cuti tim dengan lebih cepat dan rapi.
          </h1>
          <p className="animate-fade-up stagger-3 text-indigo-100/90 text-sm leading-relaxed">
            Ajukan cuti dalam hitungan detik, pantau sisa kuota tahunan otomatis, dan proses persetujuan berjenjang
            antara Ketua Divisi dan HRD dalam satu dashboard.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2">
            {[
              ['Alur Persetujuan Berjenjang', 'Verifikasi Ketua Divisi lalu persetujuan final HRD.', 'stagger-3'],
              ['Perhitungan Kuota Otomatis', 'Hari kerja dihitung otomatis tanpa perlu kalkulasi manual.', 'stagger-4'],
              ['Pelacakan Status Real-Time', 'Pantau setiap pengajuan beserta catatan dari atasan.', 'stagger-5'],
            ].map(([title, desc, stagger]) => (
              <div
                key={title}
                className={`animate-slide-right ${stagger} flex items-start gap-3 rounded-xl bg-white/10 p-3 backdrop-blur-sm ring-1 ring-white/15 transition-all duration-300 hover:bg-white/15 hover:translate-x-1`}
              >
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
      <div className="relative flex items-center justify-center p-6 sm:p-10">
        <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-indigo-200/30 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-72 w-72 rounded-full bg-violet-200/30 blur-3xl animate-float-reverse" />
        <div className="relative w-full flex justify-center">
          <LoginForm
            action={login}
            errorNode={error ? <AlertError message="Username atau password salah. Silakan periksa kembali." /> : null}
          />
        </div>
      </div>
    </div>
  );
}
