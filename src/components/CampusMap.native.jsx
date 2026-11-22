import React from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

export default function CampusMap({ buildings = [], stops = [], activeLayer = 'all' }) {
  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 34.0381, // KSU Kennesaw Campus Center
          longitude: -84.5827,
          latitudeDelta: 0.015,
          longitudeDelta: 0.015,
        }}
      >
        {(activeLayer === 'all' || activeLayer === 'buildings') &&
          buildings.map((b) => (
            <Marker
              key={`b-${b.building_id}`}
              coordinate={{ latitude: Number(b.latitude), longitude: Number(b.longitude) }}
              title={b.building_name}
              description={b.building_code}
              pinColor="#FDBB30" // KSU Gold
            />
          ))}

        {(activeLayer === 'all' || activeLayer === 'shuttles') &&
          stops.map((s) => (
            <Marker
              key={`s-${s.stop_id}`}
              coordinate={{ latitude: Number(s.latitude), longitude: Number(s.longitude) }}
              title={s.stop_name}
              description={s.shuttle_routes?.route_name}
              pinColor="#0B1315" // KSU Black
            />
          ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
});
