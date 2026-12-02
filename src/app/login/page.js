import { login } from '@/lib/actions';
import { AlertError } from '@/components/ui';
import { LoginForm } from '@/components/LoginForm';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { LoginHeroVisual } from '@/components/LoginHeroVisual';

export default function LoginPage({ searchParams }) {
  const error = searchParams?.error;

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50 overflow-hidden">
      {/* Left Interactive Constellation Hero Panel */}
      <div className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 animate-gradient-flow p-10 xl:p-12 text-white flex-col justify-between">
        <AmbientCanvas variant="dark" />
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-3xl animate-float-reverse" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl animate-float-slow" />

        <div className="relative z-10 flex items-center gap-3 animate-fade-up">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-slate-950 grid place-items-center shadow-lg shadow-indigo-500/30 transition-transform duration-300 hover:scale-110 hover:rotate-6">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
              />
            </svg>
          </div>
          <div>
            <p className="text-xl font-extrabold tracking-tight">CutiFlow</p>
            <p className="text-xs text-indigo-200/80">Next-Gen Leave Management</p>
          </div>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <div className="space-y-3">
            <span className="animate-fade-up stagger-1 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur ring-1 ring-white/20">
              <span className="relative flex h-2 w-2 items-center justify-center">
                <span className="absolute inline-flex h-full w-full rounded-full bg-cyan-300 animate-pulse-ring" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
              </span>
              Gerakkan kursor di layar — Interaktif Real-Time
            </span>
            <h1 className="animate-fade-up stagger-2 text-4xl font-extrabold tracking-tight leading-tight">
              Kelola cuti tim dengan{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-indigo-200 to-fuchsia-300 bg-clip-text text-transparent">
                pengalaman modern.
              </span>
            </h1>
          </div>

          <div className="animate-fade-up stagger-3">
            <LoginHeroVisual />
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            {[
              ['2-Level', 'Approval Ketua & HRD', 'stagger-4'],
              ['Otomatis', 'Hitung Hari Kerja', 'stagger-5'],
              ['Real-Time', 'Pantau Sisa Kuota', 'stagger-6'],
            ].map(([big, small, stagger]) => (
              <div
                key={big}
                className={`animate-fade-up ${stagger} rounded-xl border border-white/15 bg-white/5 p-3 backdrop-blur-sm transition-all duration-300 hover:bg-white/15 hover:-translate-y-1`}
              >
                <p className="text-sm font-extrabold text-cyan-200">{big}</p>
                <p className="text-[11px] text-indigo-100/75 mt-0.5 leading-snug">{small}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-indigo-200/60">
          &copy; {new Date().getFullYear()} CutiFlow · Sistem Manajemen Cuti Karyawan
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="relative flex items-center justify-center p-6 sm:p-10 bg-dot-grid">
        <AmbientCanvas variant="light" />
        <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-72 w-72 rounded-full bg-violet-200/40 blur-3xl animate-float-reverse" />
        <div className="relative z-10 w-full flex justify-center">
          <LoginForm
            action={login}
            errorNode={error ? <AlertError message="Username atau password salah. Silakan periksa kembali." /> : null}
          />
        </div>
      </div>
    </div>
  );
}
