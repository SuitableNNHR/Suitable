import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import CampusMap from '../../components/CampusMap';
import AppHeader from '../../components/AppHeader';
import BottomNavigation from '../../components/BottomNavigation';
import { supabase } from '../../lib/supabase';

function detectCampus(item) {
  const text = `${item.address || ''} ${item.description || ''} ${item.building_name || ''} ${item.stop_name || ''}`.toLowerCase();
  if (text.includes('marietta')) return 'Marietta';
  if (text.includes('kennesaw')) return 'Kennesaw';
  if (item.latitude != null) {
    return Number(item.latitude) >= 33.99 ? 'Kennesaw' : 'Marietta';
  }
  return 'Kennesaw';
}

function CampusMapScreen() {
  const [loading, setLoading] = useState(true);
  const [buildings, setBuildings] = useState([]);
  const [stops, setStops] = useState([]);
  const [selectedCampus, setSelectedCampus] = useState('All');
  const [activeLayer, setActiveLayer] = useState('all'); // 'all' | 'buildings' | 'shuttles'
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadMapData();
  }, []);

  const loadMapData = async () => {
    setLoading(true);

    const [buildingsRes, stopsRes] = await Promise.all([
      supabase
        .from('buildings')
        .select('building_id, building_name, building_code, address, description, latitude, longitude')
        .order('building_name', { ascending: true }),

      supabase
        .from('shuttle_stops')
        .select('stop_id, stop_name, latitude, longitude, shuttle_routes(route_name)')
        .order('stop_order', { ascending: true }),
    ]);

    setBuildings(
      (buildingsRes.data || []).map((b) => ({ ...b, campus: detectCampus(b) }))
    );
    setStops(
      (stopsRes.data || []).map((s) => ({ ...s, campus: detectCampus(s) }))
    );
    setLoading(false);
  };

  const filteredBuildings = buildings.filter((b) => {
    const campusMatch = selectedCampus === 'All' || b.campus === selectedCampus;
    const q = search.toLowerCase();
    const searchMatch =
      b.building_name?.toLowerCase().includes(q) ||
      b.building_code?.toLowerCase().includes(q) ||
      b.address?.toLowerCase().includes(q);
    return campusMatch && searchMatch;
  });

  const filteredStops = stops.filter(
    (s) => selectedCampus === 'All' || s.campus === selectedCampus
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      {/* Header }
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>Campus Map & Buildings</Text>
        <View style={{ width: 24 }} />
      </View> */}
      <AppHeader
        title="Campus Map & Buildings"
        subtitle="Kennesaw & Marietta Campuses"
      />

      {/* Campus Switcher */}
      <View style={styles.tabs}>
        {['All', 'Kennesaw', 'Marietta'].map((campus) => (
          <TouchableOpacity
            key={campus}
            style={[styles.tab, selectedCampus === campus && styles.activeTab]}
            onPress={() => setSelectedCampus(campus)}
          >
            <Text style={[styles.tabText, selectedCampus === campus && styles.activeTabText]}>
              {campus}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Layer Switcher ('all' | 'buildings' | 'shuttles') */}
      <View style={styles.layerRow}>
        {[
          { key: 'all', label: 'All Pins' },
          { key: 'buildings', label: 'Buildings' },
          { key: 'shuttles', label: 'Bus Stops' },
        ].map((layer) => (
          <TouchableOpacity
            key={layer.key}
            style={[styles.layerChip, activeLayer === layer.key && styles.activeLayerChip]}
            onPress={() => setActiveLayer(layer.key)}
          >
            <Text
              style={[
                styles.layerChipText,
                activeLayer === layer.key && styles.activeLayerChipText,
              ]}
            >
              {layer.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Map View */}
      <View style={styles.mapContainer}>
        <CampusMap
          buildings={filteredBuildings}
          stops={filteredStops}
          activeLayer={activeLayer}
        />
      </View>

      {/* Building Search & Details List */}
      <View style={styles.listSection}>
        <TextInput
          style={styles.search}
          placeholder="Search building name or code..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />

        <ScrollView>
          {filteredBuildings.length === 0 ? (
            <Text style={styles.emptyText}>No buildings found.</Text>
          ) : (
            filteredBuildings.map((b) => (
              <View key={b.building_id} style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.buildingName}>
                    {b.building_name}
                    {b.building_code ? ` (${b.building_code})` : ''}
                  </Text>
                  <Text style={styles.campusBadge}>{b.campus}</Text>
                </View>
                {b.address ? <Text style={styles.metaText}>{b.address}</Text> : null}
                {b.description ? <Text style={styles.descText}>{b.description}</Text> : null}
              </View>
            ))
          )}
        </ScrollView>
      </View>

      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F9FAFB' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: { fontSize: 18, fontWeight: '700', color: '#111827' },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  activeTab: { borderBottomWidth: 3, borderBottomColor: '#FDBB30' },
  tabText: { fontSize: 13, color: '#6B7280', fontWeight: '600' },
  activeTabText: { color: '#111827', fontWeight: '700' },
  layerRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  layerChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  activeLayerChip: { backgroundColor: '#17233C' },
  layerChipText: { fontSize: 12, fontWeight: '600', color: '#374151' },
  activeLayerChipText: { color: '#FDBB30' },
  mapContainer: { height: 240, width: '100%', backgroundColor: '#E5E7EB' },
  listSection: { flex: 1, paddingHorizontal: 12, paddingTop: 10 },
  search: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    marginBottom: 8,
    fontSize: 14,
  },
  emptyText: { textAlign: 'center', color: '#6B7280', marginTop: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  buildingName: { fontSize: 15, fontWeight: '700', color: '#111827', flex: 1 },
  campusBadge: {
    fontSize: 11,
    fontWeight: '700',
    backgroundColor: '#17233C',
    color: '#FDBB30',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  metaText: { fontSize: 12, color: '#4B5563', marginTop: 3 },
  descText: { fontSize: 12, color: '#6B7280', marginTop: 3 },
});

export default CampusMapScreen;
