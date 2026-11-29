import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

const allowedOtpTypes = new Set([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]);

export async function GET(request) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  const requestedNext = searchParams.get('next');

  // Solo permitimos rutas internas para evitar redirecciones externas.
  const next =
    requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//')
      ? requestedNext
      : '/actualizar-contrasena';

  if (!tokenHash || !type || !allowedOtpTypes.has(type)) {
    return NextResponse.redirect(
      new URL('/administracion?error=enlace-invalido', origin)
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type,
  });

  if (error) {
    return NextResponse.redirect(
      new URL('/administracion?error=enlace-invalido', origin)
    );
  }

  return NextResponse.redirect(new URL(next, origin));
}
