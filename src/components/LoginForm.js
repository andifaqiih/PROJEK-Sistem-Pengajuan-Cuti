'use client';

import { useState } from 'react';
import { SubmitButton } from './Motion';

const DEMO_AKUN = [
  { role: 'Admin', username: 'admin', color: 'hover:border-purple-300 hover:bg-purple-50/80' },
  { role: 'HRD', username: 'hrd', color: 'hover:border-indigo-300 hover:bg-indigo-50/80' },
  { role: 'Ketua Divisi', username: 'ketua', color: 'hover:border-sky-300 hover:bg-sky-50/80' },
  { role: 'Karyawan', username: 'karyawan', color: 'hover:border-emerald-300 hover:bg-emerald-50/80' },
];

const SPARKLE_VECTORS = [
  { tx: '-26px', ty: '-22px', bg: 'bg-indigo-500' },
  { tx: '28px', ty: '-20px', bg: 'bg-violet-500' },
  { tx: '-18px', ty: '24px', bg: 'bg-cyan-400' },
  { tx: '22px', ty: '22px', bg: 'bg-fuchsia-500' },
  { tx: '0px', ty: '-30px', bg: 'bg-emerald-400' },
  { tx: '32px', ty: '2px', bg: 'bg-amber-400' },
];

export function LoginForm({ action, errorNode }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedDemo, setSelectedDemo] = useState('');
  const [burstKey, setBurstKey] = useState(0);

  function pilihDemo(u) {
    setSelectedDemo(u);
    setBurstKey((k) => k + 1);
    setUsername('');
    setPassword('');

    // Smooth typewriter auto-fill effect
    let idx = 0;
    const timer = setInterval(() => {
      idx++;
      setUsername(u.slice(0, idx));
      if (idx >= u.length) {
        clearInterval(timer);
        setPassword('057');
      }
    }, 32);
  }

  return (
    <div className="w-full max-w-md space-y-6 animate-fade-scale">
      <div className="lg:hidden flex items-center justify-center gap-2.5">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white grid place-items-center shadow-md shadow-indigo-500/25">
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

      {/* Animated Rotating Conic Border Beam Card */}
      <div className="beam-wrapper shadow-2xl shadow-indigo-500/15">
        <div className="beam-inner p-7 sm:p-8 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 mb-2">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
              Portal Karyawan &amp; HRD
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Masuk ke Akun</h2>
            <p className="mt-1 text-sm text-slate-500">Masukkan username atau email Anda untuk melanjutkan.</p>
          </div>

          {errorNode}

          <form action={action} className="space-y-4">
            <label className="space-y-1.5 block">
              <span className="text-sm font-semibold text-slate-700 block">Username atau Email</span>
              <input
                name="username"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

            <SubmitButton loadingText="Sedang masuk..." className="btn-primary w-full py-3">
              Masuk
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </SubmitButton>
          </form>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white/85 backdrop-blur-md p-4 space-y-2.5 shadow-sm animate-fade-up stagger-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-600">Klik Akun Demo untuk Auto-Fill</span>
          <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono font-semibold text-indigo-700">
            Password: 057
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_AKUN.map((a) => {
            const active = selectedDemo === a.username;
            return (
              <button
                key={a.username}
                type="button"
                onClick={() => pilihDemo(a.username)}
                className={`relative overflow-visible flex items-center justify-between rounded-xl px-3 py-2 text-xs border transition-all duration-200 hover:-translate-y-0.5 active:scale-95 ${
                  active
                    ? 'border-indigo-400 bg-indigo-50 ring-2 ring-indigo-500/20 shadow-sm'
                    : `border-slate-100 bg-slate-50/90 ${a.color}`
                }`}
              >
                {active && burstKey > 0 && (
                  <span key={burstKey} className="pointer-events-none absolute left-1/2 top-1/2">
                    {SPARKLE_VECTORS.map((sv, i) => (
                      <span
                        key={i}
                        style={{
                          '--tx': sv.tx,
                          '--ty': sv.ty,
                          animation: 'sparklePop 0.55s cubic-bezier(0.16,1,0.3,1) forwards',
                        }}
                        className={`absolute h-1.5 w-1.5 rounded-full ${sv.bg}`}
                      />
                    ))}
                  </span>
                )}
                <span className="text-slate-600 font-medium">{a.role}</span>
                <code className="font-bold text-slate-800">{a.username}</code>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
