// Conversión entre el modelo que usa la interfaz y las columnas de Supabase.
// La interfaz mantiene camelCase; PostgreSQL usa snake_case.

export function mapVehicleFromSupabase(row) {
  if (!row) return null;

  const title = [row.brand, row.model, row.version]
    .filter(Boolean)
    .join(' ')
    .trim();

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
    // Las imágenes se conectan en la siguiente etapa mediante vehicle_images
    // y el bucket vehicle-images. No se inventa una carpeta local.
    imageFolder: '',
    imageCount: 0,
    imageExtension: 'jpg',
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
