import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
} from '@/lib/session-token';
import type { UserRole } from '@/types/posyandu';

const BLOCKED_LEGACY_EMAILS = [
  'kadermelati@gmail.com',
  'bidanmelati@gmail.com',
  'kader@gmail.com',
  'bidan@gmail.com',
];

function createAuthedSupabaseClient(accessToken: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  });
}

export async function GET(request: NextRequest) {
  const raw = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(raw);
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.uid,
      email: session.email,
      role: session.role,
      nama: session.nama,
      posyanduId: session.posyanduId,
      posyanduNama: session.posyanduNama,
      posyandu: session.posyanduNama,
      jabatan: session.jabatan,
      noHp: session.noHp,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { accessToken?: string };
    const accessToken = body?.accessToken?.trim();

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Token autentikasi tidak ditemukan.' },
        { status: 400 }
      );
    }

    const sb = createAuthedSupabaseClient(accessToken);
    const { data: userData, error: userError } = await sb.auth.getUser(accessToken);
    if (userError || !userData?.user) {
      return NextResponse.json(
        { error: 'Sesi Supabase tidak valid atau telah kedaluwarsa.' },
        { status: 401 }
      );
    }

    const authUser = userData.user;
    const cleanEmail = (authUser.email || '').toLowerCase();

    if (BLOCKED_LEGACY_EMAILS.includes(cleanEmail)) {
      return NextResponse.json(
        {
          error:
            'Akun kader dan bidan lama telah dinonaktifkan. Gunakan akun Admin Posyandu terdaftar.',
        },
        { status: 403 }
      );
    }

    // Ambil profil otoritatif dari tabel public.profiles di database (server-side)
    const { data: profile } = await sb
      .from('profiles')
      .select('id, nama, email, role, posyandu, posyandu_id, no_hp')
      .eq('id', authUser.id)
      .maybeSingle();

    const rawRole = (profile?.role ||
      authUser.user_metadata?.role ||
      authUser.app_metadata?.role ||
      'admin_posyandu') as string;

    if (rawRole === 'kader' || rawRole === 'bidan') {
      return NextResponse.json(
        {
          error:
            'Peran kader/bidan lama telah dilebur menjadi Admin Posyandu. Hubungi Super Admin Puskesmas.',
        },
        { status: 403 }
      );
    }

    const role: UserRole = rawRole === 'super_admin' ? 'super_admin' : 'admin_posyandu';

    // Validasi persetujuan (ACC): Admin Posyandu wajib terikat ke unit posyandu_id aktif
    if (role === 'admin_posyandu' && !profile?.posyandu_id) {
      return NextResponse.json(
        {
          error:
            'Akun Anda masih dalam status MENUNGGU PERSETUJUAN (ACC) Super Admin Puskesmas Pembina. Silakan tunggu verifikasi sebelum masuk.',
          code: 'PENDING_APPROVAL',
        },
        { status: 403 }
      );
    }

    let posyanduNama: string | undefined =
      role === 'super_admin'
        ? undefined
        : profile?.posyandu || authUser.user_metadata?.posyandu || undefined;

    if (role === 'admin_posyandu' && profile?.posyandu_id) {
      const { data: posRow } = await sb
        .from('posyandu')
        .select('nama')
        .eq('id', profile.posyandu_id)
        .maybeSingle();
      if (posRow?.nama) {
        posyanduNama = posRow.nama;
      }
    }

    const nama =
      profile?.nama ||
      authUser.user_metadata?.nama ||
      (role === 'super_admin' ? 'Super Admin Puskesmas' : 'Admin Posyandu');

    const jabatan =
      role === 'super_admin'
        ? 'Super Admin • Puskesmas Pembina'
        : `Admin Pengelola ${posyanduNama || 'Posyandu'}`;

    const sessionToken = await signSessionToken({
      uid: authUser.id,
      email: cleanEmail,
      role,
      nama,
      posyanduId: profile?.posyandu_id || undefined,
      posyanduNama,
      jabatan,
      noHp: profile?.no_hp || authUser.user_metadata?.no_hp || undefined,
    });

    const response = NextResponse.json({
      authenticated: true,
      user: {
        id: authUser.id,
        email: cleanEmail,
        role,
        nama,
        posyanduId: profile?.posyandu_id || undefined,
        posyanduNama,
        posyandu: posyanduNama,
        jabatan,
        noHp: profile?.no_hp || authUser.user_metadata?.no_hp || undefined,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (err) {
    console.error('Session POST error:', err);
    return NextResponse.json(
      { error: 'Gagal memverifikasi sesi autentikasi.' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  // Bersihkan cookie legacy jika masih tersisa di browser lama
  for (const legacy of ['posyandu_auth_role', 'posyandu_auth_email', 'posyandu_auth_tenant']) {
    response.cookies.set(legacy, '', { path: '/', maxAge: 0 });
  }
  return response;
}
