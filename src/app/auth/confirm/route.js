import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

const allowedOtpTypes = new Set([
  'recovery',
]);

export async function GET(request) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  const requestedNext = searchParams.get('next');

  // Solo aceptamos redirecciones internas, nunca URLs externas.
  const next =
    requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//')
      ? requestedNext
      : '/actualizar-contrasena';

  if (!tokenHash || !allowedOtpTypes.has(type)) {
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
