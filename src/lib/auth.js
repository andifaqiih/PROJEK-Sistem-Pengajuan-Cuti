import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { q } from './db';
import { verifyToken, COOKIE } from './session';

export async function currentUser() {
  const token = cookies().get(COOKIE)?.value;
  const sesi = token ? await verifyToken(token) : null;
  if (!sesi) redirect('/login');

  const userId = Number(sesi.sub);
  if (!Number.isInteger(userId)) redirect('/login');

  const { rows: [u] } = await q(
    `select u.id, u.username, u.full_name, u.role, u.quota_tahunan, u.division_id, d.name division_name
     from users u left join divisions d on d.id=u.division_id
     where u.id=$1 and u.active=true`,
    [userId]
  );
  if (!u) redirect('/login');
  return u;
}
