import { login } from '@/lib/actions';

export default function LoginPage({ searchParams }) {
  const error = searchParams?.error;
  return (
    <div className="min-h-screen grid place-items-center bg-slate-100">
      <form action={login} className="bg-white p-6 rounded-xl shadow w-80 space-y-3">
        <h1 className="text-xl font-bold">Masuk</h1>
        {error && <p className="text-sm text-red-600">Username atau password salah</p>}
        <input name="username" required placeholder="Username atau email" className="w-full border rounded p-2" />
        <input name="password" type="password" required placeholder="Password" className="w-full border rounded p-2" />
        <label className="text-sm flex gap-2 items-center">
          <input type="checkbox" name="remember" /> Remember Me
        </label>
        <button className="w-full bg-indigo-600 text-white py-2 rounded">Masuk</button>
      </form>
    </div>
  );
}
