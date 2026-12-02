'use client';

import { useEffect, useState } from 'react';

const STAGES = [
  { label: 'Pengajuan', sub: 'Andi · 2 hari', color: 'from-amber-400 to-orange-400' },
  { label: 'Ketua Divisi', sub: 'Budi · Verified', color: 'from-sky-400 to-cyan-400' },
  { label: 'HRD Final', sub: 'Siti · Approved', color: 'from-emerald-400 to-teal-400' },
];

export function LoginHeroVisual() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setActiveStep((s) => (s + 1) % 3);
    }, 2200);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative py-2" style={{ perspective: '1000px' }}>
      {/* Floating 3D Glass Preview Card */}
      <div className="animate-float-card relative rounded-2xl border border-white/25 bg-white/10 p-5 backdrop-blur-xl shadow-2xl shadow-indigo-950/35">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-400 text-slate-950 font-extrabold text-xs grid place-items-center shadow-lg">
              AK
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-tight">Cuti Tahunan · Live Flow</p>
              <p className="text-[11px] text-indigo-100/80">Otomatisasi alur persetujuan real-time</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-bold text-emerald-200 ring-1 ring-emerald-300/30">
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-300 animate-pulse-ring" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
            </span>
            {activeStep === 0 ? 'Diajukan' : activeStep === 1 ? 'Verifikasi' : 'Disetujui'}
          </span>
        </div>

        {/* Animated light beam connector */}
        <div className="relative grid grid-cols-3 gap-2">
          <div className="pointer-events-none absolute top-4 left-6 right-6 h-0.5 bg-white/15 overflow-hidden rounded-full">
            <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-cyan-300 to-transparent animate-beam-travel" />
          </div>

          {STAGES.map((st, idx) => {
            const done = idx <= activeStep;
            const current = idx === activeStep;
            return (
              <div
                key={st.label}
                className={`relative rounded-xl p-2.5 text-center transition-all duration-500 ${
                  current
                    ? 'bg-white/20 ring-1 ring-white/40 scale-105 shadow-lg'
                    : done
                    ? 'bg-white/10 ring-1 ring-white/15'
                    : 'bg-white/5 opacity-60'
                }`}
              >
                <div
                  className={`mx-auto mb-1.5 h-6 w-6 rounded-full bg-gradient-to-br ${st.color} text-slate-950 grid place-items-center text-[11px] font-extrabold transition-transform duration-500 ${
                    current ? 'scale-110 shadow-[0_0_16px_rgba(125,211,252,0.75)]' : ''
                  }`}
                >
                  {done ? '✓' : idx + 1}
                </div>
                <p className="text-[11px] font-bold text-white leading-tight">{st.label}</p>
                <p className="text-[10px] text-indigo-100/75 mt-0.5">{st.sub}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating decorative pill badge */}
      <div className="pointer-events-none absolute -right-3 -top-2 rounded-full border border-cyan-300/40 bg-slate-950/60 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-cyan-200 shadow-lg animate-float-reverse">
        ⚡ 100% Real-Time Sync
      </div>
    </div>
  );
}
