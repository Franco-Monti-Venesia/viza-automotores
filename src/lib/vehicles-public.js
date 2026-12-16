import { createClient } from '@/utils/supabase/server';
import { mapVehicleFromSupabase } from '@/lib/vehicles-supabase';

export async function getPublicVehicles() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('vehicles')
    .select('*, vehicle_images(*)')
    .eq('status', 'Disponible')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('No se pudo cargar el catálogo desde Supabase:', error);
    return [];
  }

  return (data || []).map((row) => mapVehicleFromSupabase(row, supabase));
}

export async function getPublicVehicleBySlug(slug) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('vehicles')
    .select('*, vehicle_images(*)')
    .eq('slug', slug)
    .eq('status', 'Disponible')
    .maybeSingle();

  if (error) {
    console.error('No se pudo cargar el vehículo desde Supabase:', error);
    return null;
  }

  return mapVehicleFromSupabase(data, supabase);
}
