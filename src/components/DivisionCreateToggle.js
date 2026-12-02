'use client';

import { useState } from 'react';
import { SubmitButton } from './Motion';

export function DivisionCreateToggle({ calonKetua, createAction, hasError }) {
  const [open, setOpen] = useState(Boolean(hasError));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Struktur &amp; Divisi Perusahaan
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Lihat seluruh satuan divisi, Ketua Divisi penanggung jawab, dan daftar anggotanya.
          </p>
        </div>
        <button type="button" onClick={() => setOpen((v) => !v)} className="btn-primary shrink-0">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            )}
          </svg>
          {open ? 'Tutup Form' : 'Tambah Divisi Baru'}
        </button>
      </div>

      {open && (
        <div className="beam-wrapper shadow-xl shadow-indigo-500/15 animate-fade-scale">
          <div className="beam-inner p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Formulir Tambah Divisi</h2>
            <form action={createAction} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600">Nama Divisi *</span>
                <input name="name" required placeholder="Contoh: Pengadaan" className="input-field" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600">Deskripsi</span>
                <input name="description" placeholder="Deskripsi singkat (opsional)" className="input-field" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600">Ketua Divisi</span>
                <select name="head_id" className="input-field">
                  <option value="">-- Pilih Ketua Divisi (opsional) --</option>
                  {calonKetua.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.full_name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-end">
                <SubmitButton loadingText="Menyimpan..." className="btn-primary w-full">
                  Simpan Divisi
                </SubmitButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
