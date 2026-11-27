'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { q } from './db';
import { createToken, COOKIE } from './session';
import { currentUser } from './auth';
import { hitungHariKerja, todayISO, tambahHari, sisaKuota, STATUS_AKTIF } from './cuti';

const v = (fd, k) => String(fd.get(k) ?? '').trim();
const kembali = (path, pesan) => redirect(`${path}?error=${encodeURIComponent(pesan)}`);
const isUniqueError = (e) =>
  e?.code === '23505' || e?.errcode === 2067 || /UNIQUE constraint failed/i.test(e?.message || '');

// ---------- Login / logout ----------
export async function login(fd) {
  const id = v(fd, 'username');
  const pass = v(fd, 'password');
  const { rows: [u] } = await q(
    'select * from users where (username=$1 or email=$1) and active=true',
    [id]
  );
  if (!u || !(await bcrypt.compare(pass, u.password_hash))) redirect('/login?error=1');

  const token = await createToken({ sub: String(u.id), role: u.role });
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: fd.get('remember') ? 60 * 60 * 24 * 30 : undefined,
  });
  redirect('/dashboard');
}

export async function logout() {
  cookies().delete(COOKIE);
  redirect('/login');
}

// ---------- Karyawan ----------
export async function ajukanCuti(fd) {
  const me = await currentUser();
  const back = '/cuti/baru';
  const typeId = Number(v(fd, 'leave_type_id'));
  const half = fd.get('half_day') === 'on';
  const start = v(fd, 'start_date');
  const end = half ? start : v(fd, 'end_date');

  const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
  if (!typeId || !start || !end || !v(fd, 'reason')) kembali(back, 'Lengkapi field wajib');
  if (!ISO_DATE.test(start) || !ISO_DATE.test(end)) kembali(back, 'Format tanggal tidak valid');
  if (end < start) kembali(back, 'Tanggal selesai sebelum tanggal mulai');

  const { rows: [t] } = await q('select * from leave_types where id=$1', [typeId]);
  if (!t) kembali(back, 'Jenis cuti tidak valid');

  if (t.min_notice_days > 0 && start < tambahHari(todayISO(), t.min_notice_days)) {
    kembali(back, `Pengajuan minimal H-${t.min_notice_days} sebelum tanggal mulai`);
  }
  if (t.requires_attachment && !v(fd, 'attachment_note')) kembali(back, 'Surat dokter wajib dilampirkan');

  const days = half
    ? (hitungHariKerja(start, start) ? 0.5 : 0)
    : hitungHariKerja(start, end);
  if (days === 0) kembali(back, 'Rentang tanggal tidak berisi hari kerja');

  const { rows: [bentrok] } = await q(
    `select 1 from leave_requests
     where user_id=$1 and status in ('Pending', 'Approved by Leader', 'Approved')
       and start_date<=$2 and end_date>=$3 limit 1`,
    [me.id, end, start]
  );
  if (bentrok) kembali(back, 'Tanggal bertabrakan dengan cuti lain');

  if (t.potong_kuota) {
    const sisa = await sisaKuota(me.id, Number(me.quota_tahunan), Number(start.slice(0, 4)));
    if (days > sisa) kembali(back, `Sisa kuota tidak cukup (sisa ${sisa} hari)`);
  }

  await q(
    `insert into leave_requests
     (user_id, leave_type_id, start_date, end_date, days, half_day, reason, handover_user_id,
      task_notes, address, emergency_contact, attachment_note)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [
      me.id, typeId, start, end, days, half, v(fd, 'reason'),
      Number(v(fd, 'handover_user_id')) || null,
      v(fd, 'task_notes'), v(fd, 'address'), v(fd, 'emergency_contact'), v(fd, 'attachment_note'),
    ]
  );
  revalidatePath('/cuti');
  revalidatePath('/dashboard');
  revalidatePath('/verifikasi');
  revalidatePath('/persetujuan');
  redirect('/cuti');
}

export async function batalkanCuti(fd) {
  const me = await currentUser();
  const id = Number(v(fd, 'id'));
  const alasan = v(fd, 'alasan');
  if (!alasan) kembali('/cuti', 'Alasan pembatalan wajib diisi');

  await q(
    `update leave_requests set status='Cancelled', cancel_reason=$1
     where id=$2 and user_id=$3 and status='Pending'`,
    [alasan, id, me.id]
  );
  revalidatePath('/cuti');
  revalidatePath('/dashboard');
  revalidatePath('/verifikasi');
  revalidatePath('/persetujuan');
  redirect('/cuti');
}

// ---------- Ketua Divisi ----------
export async function keputusanKetua(fd) {
  const me = await currentUser();
  if (me.role !== 'ketua') redirect('/dashboard');
  const back = '/verifikasi';
  const id = Number(v(fd, 'id'));
  const aksi = v(fd, 'aksi');
  const catatan = v(fd, 'catatan');
  if (!['approve', 'reject'].includes(aksi)) kembali(back, 'Aksi tidak valid');
  if (aksi === 'reject' && !catatan) kembali(back, 'Catatan wajib jika menolak');

  await q(
    `update leave_requests set status=$1, leader_id=$2, leader_note=$3
     where id=$4 and status='Pending'
       and user_id in (
         select u.id from users u
         join divisions d on d.id=u.division_id
         where u.role='user' and d.head_id=$2
       )`,
    [aksi === 'approve' ? 'Approved by Leader' : 'Rejected', me.id, catatan, id]
  );
  revalidatePath(back);
  revalidatePath('/dashboard');
  revalidatePath('/persetujuan');
  revalidatePath('/cuti');
  redirect(back);
}

// ---------- HRD ----------
export async function keputusanHrd(fd) {
  const me = await currentUser();
  if (me.role !== 'hrd') redirect('/dashboard');
  const back = '/persetujuan';
  const id = Number(v(fd, 'id'));
  const aksi = v(fd, 'aksi');
  const catatan = v(fd, 'catatan');
  if (!['approve', 'reject'].includes(aksi)) kembali(back, 'Aksi tidak valid');
  if (aksi === 'reject' && !catatan) kembali(back, 'Catatan wajib jika menolak');

  // Alur 1: karyawan -> sudah disetujui ketua (atau tanpa ketua divisi). Alur 2: ketua/hrd -> langsung Pending di HRD.
  await q(
    `update leave_requests set status=$1, hrd_id=$2, hrd_note=$3
     where id=$4
       and exists (
         select 1 from users u
         left join divisions d on d.id=u.division_id
         where u.id=leave_requests.user_id
           and ((u.role='user' and leave_requests.status='Approved by Leader')
             or (u.role='user' and d.head_id is null and leave_requests.status='Pending')
             or (u.role in ('ketua', 'hrd') and leave_requests.status='Pending'))
       )`,
    [aksi === 'approve' ? 'Approved' : 'Rejected', me.id, catatan, id]
  );
  revalidatePath(back);
  revalidatePath('/dashboard');
  revalidatePath('/cuti');
  redirect(back);
}

// ---------- Admin ----------
export async function buatUser(fd) {
  const me = await currentUser();
  if (me.role !== 'admin') redirect('/dashboard');
  const back = '/admin/users';
  const username = v(fd, 'username');
  const email = v(fd, 'email');
  const pass = v(fd, 'password');
  const nama = v(fd, 'full_name');
  const role = v(fd, 'role');
  const rawKuota = v(fd, 'quota_tahunan');
  const kuota = rawKuota === '' ? 12 : Number(rawKuota);
  const divisi = Number(v(fd, 'division_id')) || null;

  if (!username || !email || !pass || !nama) kembali(back, 'Semua field wajib diisi');
  if (Number.isNaN(kuota) || kuota < 0) kembali(back, 'Kuota tahunan tidak valid');
  if (!['user', 'ketua', 'hrd', 'admin'].includes(role)) kembali(back, 'Role tidak valid');

  const hash = await bcrypt.hash(pass, 10);
  try {
    await q(
      `insert into users (username, email, password_hash, full_name, role, division_id, quota_tahunan)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [username, email, hash, nama, role, divisi, kuota]
    );
  } catch (e) {
    if (isUniqueError(e)) kembali(back, 'Username atau email sudah dipakai');
    throw e;
  }
  revalidatePath(back);
  revalidatePath('/dashboard');
  revalidatePath('/admin/divisi');
  redirect(back);
}

export async function buatDivisi(fd) {
  const me = await currentUser();
  if (me.role !== 'admin') redirect('/dashboard');
  const back = '/admin/divisi';
  const name = v(fd, 'name');
  const description = v(fd, 'description');
  const head = Number(v(fd, 'head_id')) || null;
  if (!name) kembali(back, 'Nama divisi wajib diisi');

  try {
    const { rows: [d] } = await q(
      'insert into divisions (name, description, head_id) values ($1,$2,$3) returning id',
      [name, description, head]
    );
    if (head) await q('update users set division_id=$1 where id=$2', [d.id, head]);
  } catch (e) {
    if (isUniqueError(e)) kembali(back, 'Nama divisi sudah ada atau ketua sudah memimpin divisi lain');
    throw e;
  }
  revalidatePath(back);
  revalidatePath('/dashboard');
  revalidatePath('/admin/users');
  redirect(back);
}
