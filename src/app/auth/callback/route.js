import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET(request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  // Si Supabase no devuelve el código PKCE, volvemos al acceso.
  if (!code) {
    return NextResponse.redirect(
      new URL('/actualizar-contrasena?error=enlace-invalido', requestUrl.origin)
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      new URL('/actualizar-contrasena?error=enlace-invalido', requestUrl.origin)
    );
  }

  // La sesión queda guardada en las cookies por el cliente SSR.
  return NextResponse.redirect(
    new URL('/actualizar-contrasena', requestUrl.origin)
  );
}
