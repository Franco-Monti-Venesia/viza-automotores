import VehicleDetailClient from '@/components/vehicle-detail-client';
import { getPublicVehicleBySlug } from '@/lib/vehicles-public';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const vehicle = await getPublicVehicleBySlug(slug);
  if (!vehicle) return { title: 'Vehículo no encontrado | Viza Automotores' };
  return {
    title: `${vehicle.title} ${vehicle.year} | Precio a consultar`,
    description: `${vehicle.shortDescription || 'Conocé este vehículo disponible.'} Consultá en Viza Automotores, Cruz Alta, Córdoba.`,
    openGraph: {
      title: `${vehicle.title} ${vehicle.year} | Viza Automotores`,
      description: vehicle.shortDescription || 'Conocé este vehículo en Viza Automotores.',
    },
  };
}

export default async function VehiclePage({ params }) {
  const { slug } = await params;
  const vehicle = await getPublicVehicleBySlug(slug);
  return <VehicleDetailClient initialVehicle={vehicle} slug={slug} />;
}
