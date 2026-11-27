const WARNA = {
  'Pending': 'bg-yellow-100 text-yellow-800',
  'Approved by Leader': 'bg-blue-100 text-blue-800',
  'Approved': 'bg-green-100 text-green-800',
  'Rejected': 'bg-red-100 text-red-800',
  'Cancelled': 'bg-slate-200 text-slate-700',
};

export function StatusBadge({ status }) {
  return <span className={`text-xs px-2 py-1 rounded ${WARNA[status] ?? ''}`}>{status}</span>;
}
