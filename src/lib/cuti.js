import { q } from './db';

export const STATUS_AKTIF = ['Pending', 'Approved by Leader', 'Approved'];

const fmt = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const todayISO = () => fmt(new Date());

export function tambahHari(iso, n) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + n);
  return fmt(d);
}

// Hitung hari kerja (Senin-Jumat) antara dua tanggal inklusif
export function hitungHariKerja(start, end) {
  let d = new Date(`${start}T00:00:00`);
  const akhir = new Date(`${end}T00:00:00`);
  let n = 0;
  while (d <= akhir) {
    const h = d.getDay();
    if (h !== 0 && h !== 6) n++;
    d.setDate(d.getDate() + 1);
  }
  return n;
}

// Sisa kuota = kuota - hari yang sudah diajukan/disetujui (Pending ikut dihitung sebagai reservasi)
export async function sisaKuota(userId, quota, tahun) {
  const awalTahun = `${tahun}-01-01`;
  const akhirTahun = `${tahun}-12-31`;
  const { rows: [r] } = await q(
    `select coalesce(sum(r.days),0) terpakai
     from leave_requests r join leave_types t on t.id=r.leave_type_id
     where r.user_id=$1 and t.potong_kuota = true
       and r.status in ('Pending', 'Approved by Leader', 'Approved')
       and r.start_date >= $2 and r.start_date <= $3`,
    [userId, awalTahun, akhirTahun]
  );
  return quota - Number(r.terpakai);
}
