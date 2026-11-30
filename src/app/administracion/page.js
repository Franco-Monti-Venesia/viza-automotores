import AdminDemo from '@/components/admin-demo';
import { createClient } from '@/utils/supabase/server';

export const metadata = {
  title: 'Administración | Viza Automotores',
  robots: { index: false, follow: false },
};

// La página consulta cookies y permisos en cada solicitud.
// Evitamos que Next.js reutilice una respuesta entre usuarios.
export const dynamic = 'force-dynamic';

export default async function AdministrationPage() {
  const supabase = await createClient();

  // Si no hay sesión, Supabase puede devolver data: null.
  // En ese caso mostramos el formulario de acceso en lugar de romper la página.
  const {
    data: claimsData,
    error: claimsError,
  } = await supabase.auth.getClaims();

  const claims = claimsData?.claims ?? null;

  let initialAuthenticated = false;
  let displayName = '';

  if (!claimsError && claims?.sub) {
    const { data: profile, error: profileError } = await supabase
      .from('admin_profiles')
      .select('display_name, role')
      .eq('user_id', claims.sub)
      .maybeSingle();

    if (!profileError && profile?.role === 'admin') {
      initialAuthenticated = true;
      displayName = profile.display_name?.trim() || 'Administrador';
    }
  }

  return (
    <div className="admin-page">
      <AdminDemo
        initialAuthenticated={initialAuthenticated}
        displayName={displayName}
      />
    </div>
  );
}
