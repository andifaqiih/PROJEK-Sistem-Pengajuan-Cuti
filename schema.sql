create table if not exists divisions (
  id serial primary key,
  name varchar(100) unique not null,
  description text,
  head_id int unique,
  created_at timestamptz default now()
);

create table if not exists users (
  id serial primary key,
  username varchar(50) unique not null,
  email varchar(150) unique not null,
  password_hash text not null,
  full_name varchar(150) not null,
  role varchar(10) not null check (role in ('admin','user','ketua','hrd')),
  division_id int references divisions(id) on delete set null,
  quota_tahunan numeric(4,1) not null default 12,
  active boolean not null default true,
  joined_at date not null default current_date
);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'divisions_head_fk'
  ) then
    alter table divisions add constraint divisions_head_fk
      foreign key (head_id) references users(id) on delete set null;
  end if;
end $$;

create table if not exists leave_types (
  id serial primary key,
  name varchar(100) unique not null,
  potong_kuota boolean not null default false,
  min_notice_days int not null default 0,
  requires_attachment boolean not null default false
);

insert into leave_types (name, potong_kuota, min_notice_days, requires_attachment) values
  ('Cuti Tahunan', true, 3, false),
  ('Cuti Sakit', false, 0, true),
  ('Cuti Menikah', false, 0, false),
  ('Cuti Melahirkan', false, 0, false),
  ('Cuti Duka', false, 0, false),
  ('Cuti Lainnya', false, 0, false)
on conflict do nothing;

create table if not exists leave_requests (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  leave_type_id int not null references leave_types(id),
  start_date date not null,
  end_date date not null,
  days numeric(4,1) not null,
  half_day boolean not null default false,
  reason text not null,
  handover_user_id int references users(id),
  task_notes text,
  address text,
  emergency_contact varchar(50),
  attachment_note text,
  status varchar(30) not null default 'Pending',
  leader_id int references users(id),
  leader_note text,
  hrd_id int references users(id),
  hrd_note text,
  cancel_reason text,
  created_at timestamptz default now(),
  check (end_date >= start_date)
);
