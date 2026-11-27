import { SignJWT, jwtVerify } from 'jose';

export const COOKIE = 'sesi_cuti';
const secret = () => {
  const raw = process.env.JWT_SECRET;
  if (!raw) throw new Error('JWT_SECRET belum diatur di file .env');
  return new TextEncoder().encode(raw);
};

export function createToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret());
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload;
  } catch {
    return null;
  }
}
