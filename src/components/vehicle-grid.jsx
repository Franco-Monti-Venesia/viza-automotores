'use client';
import VehicleCard from './vehicle-card';

export default function VehicleGrid({ vehicles = [], featuredOnly = false, limit }) {
  let visible = featuredOnly ? vehicles.filter((vehicle) => vehicle.featured && vehicle.status === 'Disponible') : vehicles.filter((vehicle) => vehicle.status !== 'Borrador');
  if (limit) visible = visible.slice(0, limit);
  return (
    <div className="vehicle-grid">
      {visible.map((vehicle) => <VehicleCard key={vehicle.id} vehicle={vehicle} />)}
      {visible.length === 0 && <div className="empty-state">No hay vehículos para mostrar por el momento.</div>}
    </div>
  );
}
