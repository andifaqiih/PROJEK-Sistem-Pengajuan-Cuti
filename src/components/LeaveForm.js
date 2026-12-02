'use client';

import { useState, useMemo } from 'react';
import { SubmitButton } from './Motion';

function hitungHariKerjaClient(start, end) {
  if (!start || !end || end < start) return 0;
  const d = new Date(`${start}T00:00:00`);
  const akhir = new Date(`${end}T00:00:00`);
  if (Number.isNaN(d.getTime()) || Number.isNaN(akhir.getTime())) return 0;
  let n = 0;
  while (d <= akhir && n < 366) {
    const h = d.getDay();
    if (h !== 0 && h !== 6) n++;
    d.setDate(d.getDate() + 1);
  }
  return n;
}

export function LeaveForm({ jenis, rekan, action }) {
  const [typeId, setTypeId] = useState('');
  const [halfDay, setHalfDay] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const selectedType = useMemo(
    () => jenis.find((j) => String(j.id) === String(typeId)),
    [jenis, typeId]
  );

  const estimasiHari = useMemo(() => {
    if (!startDate) return null;
    if (halfDay) return hitungHariKerjaClient(startDate, startDate) ? 0.5 : 0;
    if (!endDate) return null;
    return hitungHariKerjaClient(startDate, endDate);
  }, [startDate, endDate, halfDay]);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-slate-700 block">
          Jenis Cuti <span className="text-rose-500">*</span>
        </label>
        <select
          name="leave_type_id"
          required
          value={typeId}
          onChange={(e) => setTypeId(e.target.value)}
          className="input-field"
        >
          <option value="">-- Pilih jenis cuti --</option>
          {jenis.map((j) => (
            <option key={j.id} value={j.id}>
              {j.name}
            </option>
          ))}
        </select>

        {selectedType && (
          <div className="flex flex-wrap gap-2 pt-1 animate-fade-scale">
            {Boolean(selectedType.potong_kuota) ? (
              <span className="inline-flex items-center rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                Memotong kuota tahunan
              </span>
            ) : (
              <span className="inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                Tidak memotong kuota
              </span>
            )}
            {Number(selectedType.min_notice_days) > 0 && (
              <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                Minimal H-{selectedType.min_notice_days} sebelum mulai
              </span>
            )}
            {Boolean(selectedType.requires_attachment) && (
              <span className="inline-flex items-center rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-600/20">
                Wajib melampirkan surat dokter
              </span>
            )}
          </div>
        )}
      </div>

      <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 cursor-pointer hover:bg-slate-100/70 transition">
        <input
          type="checkbox"
          name="half_day"
          checked={halfDay}
          onChange={(e) => setHalfDay(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        />
        <div>
          <span className="text-sm font-semibold text-slate-800 block">Cuti Setengah Hari (0,5 hari)</span>
          <span className="text-xs text-slate-500">Hanya perlu memilih tanggal mulai</span>
        </div>
      </label>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 block">
          <span className="text-sm font-semibold text-slate-700 block">
            Tanggal Mulai <span className="text-rose-500">*</span>
          </span>
          <input
            type="date"
            name="start_date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input-field"
          />
        </label>
        <label className="space-y-1.5 block">
          <span className="text-sm font-semibold text-slate-700 block">
            Tanggal Selesai {!halfDay && <span className="text-rose-500">*</span>}
          </span>
          <input
            type="date"
            name="end_date"
            required={!halfDay}
            disabled={halfDay}
            min={startDate || undefined}
            value={halfDay ? startDate : endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="input-field disabled:bg-slate-100 disabled:text-slate-400"
          />
        </label>
      </div>

      {estimasiHari !== null && (
        <div
          className={`animate-fade-scale rounded-xl px-4 py-2.5 text-sm font-medium flex items-center justify-between ${
            estimasiHari > 0
              ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
              : 'bg-rose-50 text-rose-700 border border-rose-100'
          }`}
        >
          <span>Estimasi durasi hari kerja (Senin–Jumat)</span>
          <span className="font-bold">{estimasiHari} hari</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-slate-700 block">
          Alasan Cuti <span className="text-rose-500">*</span>
        </label>
        <textarea
          name="reason"
          required
          rows={3}
          placeholder="Jelaskan alasan pengajuan cuti Anda..."
          className="input-field"
        />
      </div>

      <div className="pt-2 border-t border-slate-100 space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Informasi Serah Terima & Kontak (Opsional)
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 block">
            <span className="text-sm font-semibold text-slate-700 block">Rekan Pengganti</span>
            <select name="handover_user_id" className="input-field">
              <option value="">-- Pilih rekan pengganti --</option>
              {rekan.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.full_name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 block">
            <span className="text-sm font-semibold text-slate-700 block">Nomor Darurat</span>
            <input name="emergency_contact" placeholder="Contoh: 0812-3456-7890" className="input-field" />
          </label>
        </div>

        <label className="space-y-1.5 block">
          <span className="text-sm font-semibold text-slate-700 block">Catatan Tugas / Handover</span>
          <textarea
            name="task_notes"
            rows={2}
            placeholder="Daftar pekerjaan yang didelegasikan selama cuti..."
            className="input-field"
          />
        </label>

        <label className="space-y-1.5 block">
          <span className="text-sm font-semibold text-slate-700 block">Alamat Selama Cuti</span>
          <textarea name="address" rows={2} placeholder="Alamat tujuan / kota selama cuti..." className="input-field" />
        </label>

        <label className="space-y-1.5 block">
          <span className="text-sm font-semibold text-slate-700 block">
            Lampiran Surat Dokter{' '}
            {Boolean(selectedType?.requires_attachment) && <span className="text-rose-500">*</span>}
          </span>
          <input
            name="attachment_note"
            required={Boolean(selectedType?.requires_attachment)}
            placeholder="Link atau nama file surat dokter (wajib untuk Cuti Sakit)"
            className="input-field"
          />
        </label>
      </div>

      <SubmitButton loadingText="Mengirim pengajuan..." className="btn-primary w-full py-3">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
        </svg>
        Kirim Pengajuan Cuti
      </SubmitButton>
    </form>
  );
}
