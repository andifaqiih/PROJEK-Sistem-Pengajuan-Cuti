const STATUS_STYLE = {
  'Pending': {
    wrap: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    dot: 'bg-amber-500',
    label: 'Menunggu',
    pulse: true,
  },
  'Approved by Leader': {
    wrap: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    dot: 'bg-sky-500',
    label: 'Disetujui Ketua',
    pulse: true,
  },
  'Approved': {
    wrap: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dot: 'bg-emerald-500',
    label: 'Disetujui',
  },
  'Rejected': {
    wrap: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    dot: 'bg-rose-500',
    label: 'Ditolak',
  },
  'Cancelled': {
    wrap: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    dot: 'bg-slate-400',
    label: 'Dibatalkan',
  },
};

const ROLE_STYLE = {
  admin: { wrap: 'bg-purple-50 text-purple-700 ring-purple-600/20', label: 'Admin' },
  hrd: { wrap: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20', label: 'HRD' },
  ketua: { wrap: 'bg-sky-50 text-sky-700 ring-sky-600/20', label: 'Ketua Divisi' },
  user: { wrap: 'bg-slate-100 text-slate-700 ring-slate-500/20', label: 'Karyawan' },
};

export function StatusBadge({ status }) {
  const s = STATUS_STYLE[status] ?? {
    wrap: 'bg-slate-100 text-slate-700 ring-slate-500/20',
    dot: 'bg-slate-400',
    label: status,
  };
  return (
    <span
      title={status}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset transition ${s.wrap}`}
    >
      <span className="relative flex h-2 w-2 items-center justify-center">
        {s.pulse && <span className={`absolute inline-flex h-full w-full rounded-full animate-pulse-ring ${s.dot}`} />}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${s.dot}`} />
      </span>
      {s.label}
    </span>
  );
}

export function RoleBadge({ role }) {
  const r = ROLE_STYLE[role] ?? { wrap: 'bg-slate-100 text-slate-700 ring-slate-500/20', label: role };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${r.wrap}`}>
      {r.label}
    </span>
  );
}

export function Avatar({ name, size = 'md' }) {
  const initials = String(name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  const sizeCls = size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-11 w-11 text-sm' : 'h-9 w-9 text-xs';
  return (
    <div
      className={`${sizeCls} shrink-0 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold grid place-items-center shadow-sm transition-transform duration-200 hover:scale-105`}
    >
      {initials}
    </div>
  );
}

export function AlertError({ message }) {
  if (!message) return null;
  return (
    <div className="animate-slide-right flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      <svg className="h-5 w-5 shrink-0 text-rose-500 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
          clipRule="evenodd"
        />
      </svg>
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="card p-10 text-center flex flex-col items-center justify-center animate-fade-scale">
      <div className="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 grid place-items-center mb-3 animate-float-slow">
        <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 text-sm text-slate-500 max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
