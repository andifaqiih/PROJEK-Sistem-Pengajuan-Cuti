import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { buatUser } from '@/lib/actions';
import { AlertError } from '@/components/ui';
import { UsersDirectory } from '@/components/UsersDirectory';

export default async function KelolaUser({ searchParams }) {
  const me = await currentUser();
  if (me.role !== 'admin') redirect('/dashboard');

  const { rows: users } = await q(`
    select u.id, u.username, u.email, u.full_name, u.role, u.quota_tahunan, u.active, d.name divisi
    from users u left join divisions d on d.id=u.division_id
    order by d.name is null, d.name, case u.role when 'ketua' then 1 when 'hrd' then 2 else 3 end, u.full_name`);
  const { rows: divisi } = await q('select id, name from divisions order by name');

  return (
    <div className="space-y-4">
      <AlertError message={searchParams?.error} />
      <UsersDirectory
        users={users}
        divisi={divisi}
        createAction={buatUser}
        hasError={Boolean(searchParams?.error)}
      />
    </div>
  );
}
