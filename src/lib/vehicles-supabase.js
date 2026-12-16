// Conversión entre el modelo que usa la interfaz y las columnas de Supabase.
// La interfaz mantiene camelCase; PostgreSQL usa snake_case.

export const VEHICLE_IMAGES_BUCKET = 'vehicle-images';

export function mapVehicleImageFromSupabase(row, supabase) {
  if (!row) return null;

  const { data } = supabase.storage
    .from(VEHICLE_IMAGES_BUCKET)
    .getPublicUrl(row.storage_path);

  return {
    id: row.id,
    storagePath: row.storage_path,
    url: data.publicUrl,
    altText: row.alt_text || '',
    sortOrder: row.sort_order ?? 0,
    isCover: Boolean(row.is_cover),
    mimeType: row.mime_type || '',
    fileSize: row.file_size ?? null,
  };
}

export function mapVehicleFromSupabase(row, supabase) {
  if (!row) return null;

  const title = [row.brand, row.model, row.version]
    .filter(Boolean)
    .join(' ')
    .trim();

  const images = Array.isArray(row.vehicle_images) && supabase
    ? [...row.vehicle_images]
        .sort((a, b) => Number(Boolean(b.is_cover)) - Number(Boolean(a.is_cover)) || (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((image) => mapVehicleImageFromSupabase(image, supabase))
    : [];

  return {
    id: row.id,
    slug: row.slug,
    brand: row.brand,
    model: row.model,
    version: row.version || '',
    title,
    year: row.year,
    kilometers: row.kilometers,
    price: row.price,
    priceLabel: row.price_label || 'Consultar',
    condition: row.condition,
    category: row.category,
    bodyStyle: row.body_style || '',
    engine: row.engine || '',
    power: row.power || '',
    transmission: row.transmission || '',
    fuel: row.fuel || '',
    traction: row.traction || '',
    color: row.color || '',
    shortDescription: row.description || '',
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    featured: Boolean(row.featured),
    status: row.status,
    images,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapVehicleToSupabase(vehicle) {
  const year = Number(vehicle.year);
  const parsedKilometers =
    vehicle.kilometers === '' || vehicle.kilometers === null || vehicle.kilometers === undefined
      ? null
      : Number(vehicle.kilometers);

  return {
    slug: String(vehicle.slug || '').trim(),
    brand: String(vehicle.brand || '').trim(),
    model: String(vehicle.model || '').trim(),
    version: String(vehicle.version || '').trim() || null,
    year,
    kilometers:
      Number.isFinite(parsedKilometers) && parsedKilometers >= 0
        ? parsedKilometers
        : null,
    price: null,
    price_label: String(vehicle.priceLabel || 'Consultar').trim() || 'Consultar',
    currency: null,
    category: vehicle.category,
    condition: vehicle.condition,
    body_style: String(vehicle.bodyStyle || '').trim() || null,
    engine: String(vehicle.engine || '').trim() || null,
    power: String(vehicle.power || '').trim() || null,
    transmission: String(vehicle.transmission || '').trim() || null,
    fuel: String(vehicle.fuel || '').trim() || null,
    traction: String(vehicle.traction || '').trim() || null,
    color: String(vehicle.color || '').trim() || null,
    description: String(vehicle.shortDescription || '').trim() || null,
    highlights: (Array.isArray(vehicle.highlights) ? vehicle.highlights : [])
      .map((item) => String(item).trim())
      .filter(Boolean),
    status: vehicle.status,
    featured: Boolean(vehicle.featured),
  };
}
