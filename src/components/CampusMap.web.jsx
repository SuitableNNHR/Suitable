// npm install leaflet react-leaflet
import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export default function CampusMap({ buildings = [], stops = [], activeLayer = 'all' }) {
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
