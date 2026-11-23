import type { UserRole } from '@/types/posyandu';

export interface VerifiedSessionPayload {
  uid: string;
  email: string;
  role: UserRole;
  nama: string;
  posyanduId?: string;
  posyanduNama?: string;
  jabatan?: string;
  noHp?: string;
  exp: number;
}

export const SESSION_COOKIE_NAME = 'posyandu_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam

function getSigningSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    `${process.env.NEXT_PUBLIC_SUPABASE_URL || 'posyandugo'}::${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'local-fallback'}::hmac-v1`
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(getSigningSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signSessionToken(
  payload: Omit<VerifiedSessionPayload, 'exp'>,
  ttlMs: number = SESSION_TTL_MS
): Promise<string> {
  const fullPayload: VerifiedSessionPayload = {
    ...payload,
    exp: Date.now() + ttlMs,
  };
  const encoder = new TextEncoder();
  const bodyB64 = toBase64Url(encoder.encode(JSON.stringify(fullPayload)));
  const key = await importHmacKey();
  const sigBuf = await crypto.subtle.sign('HMAC', key, encoder.encode(bodyB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuf));
  return `${bodyB64}.${sigB64}`;
}

export async function verifySessionToken(
  token?: string | null
): Promise<VerifiedSessionPayload | null> {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [bodyB64, sigB64] = parts;
  if (!bodyB64 || !sigB64) return null;

  try {
    const encoder = new TextEncoder();
    const key = await importHmacKey();
    const sigBytes = fromBase64Url(sigB64);
    const sigBuffer = sigBytes.buffer.slice(
      sigBytes.byteOffset,
      sigBytes.byteOffset + sigBytes.byteLength
    ) as ArrayBuffer;

    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBuffer,
      encoder.encode(bodyB64)
    );
    if (!isValid) return null;

    const decoded = new TextDecoder().decode(fromBase64Url(bodyB64));
    const parsed = JSON.parse(decoded) as VerifiedSessionPayload;
    if (!parsed?.uid || !parsed?.role || !parsed?.exp) return null;
    if (Date.now() > parsed.exp) return null;

    return parsed;
  } catch {
    return null;
  }
}
