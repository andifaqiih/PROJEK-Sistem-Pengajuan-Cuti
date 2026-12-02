import './globals.css';

export const metadata = {
  title: 'CutiFlow — Sistem Manajemen Cuti Karyawan',
  description: 'Platform pengajuan dan persetujuan cuti karyawan secara cepat, transparan, dan terstruktur.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
