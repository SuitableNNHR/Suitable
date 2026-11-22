// npm install leaflet react-leaflet
import React, { useEffect, useState } from 'react';

export default function CampusMap({ buildings = [], stops = [], activeLayer = 'all' }) {
  const [LeafletModules, setLeafletModules] = useState(null);

  useEffect(() => {
    // Only load Leaflet in the browser to avoid "window is not defined" during static rendering
    if (typeof window === 'undefined') return;

    Promise.all([import('react-leaflet'), import('leaflet')]).then(([rl, L]) => {
      // Point default marker icons to unpkg CDN so Metro doesn't fail on local CSS image URLs
      const Leaflet = L.default || L;
      delete Leaflet.Icon.Default.prototype._getIconUrl;
      Leaflet.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com',
        iconUrl: 'https://unpkg.com',
        shadowUrl: 'https://unpkg.com',
      });

      setLeafletModules({
        MapContainer: rl.MapContainer,
        TileLayer: rl.TileLayer,
        Marker: rl.Marker,
        Popup: rl.Popup,
      });
    });
  }, []);

  if (!LeafletModules) {
    return <div style={{ height: '100%', width: '100%', backgroundColor: '#e5e7eb' }} />;
  }

  const { MapContainer, TileLayer, Marker, Popup } = LeafletModules;

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <MapContainer center={[34.0381, -84.5827]} zoom={15} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {(activeLayer === 'all' || activeLayer === 'buildings') &&
          buildings.map((b) => (
            <Marker key={`b-${b.building_id}`} position={[Number(b.latitude), Number(b.longitude)]}>
              <Popup>
                <strong>{b.building_name}</strong> ({b.building_code})
              </Popup>
            </Marker>
          ))}

        {(activeLayer === 'all' || activeLayer === 'shuttles') &&
          stops.map((s) => (
            <Marker key={`s-${s.stop_id}`} position={[Number(s.latitude), Number(s.longitude)]}>
              <Popup>
                <strong>Bus Stop: {s.stop_name}</strong>
                <br />
                {s.shuttle_routes?.route_name}
              </Popup>
            </Marker>
          ))}
      </MapContainer>
    </div>
  );
}
