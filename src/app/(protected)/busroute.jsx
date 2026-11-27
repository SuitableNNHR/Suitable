import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomNavigation from '../../components/BottomNavigation';
import AppHeader from '../../components/AppHeader';
import { supabase } from '../../lib/supabase';

function BusRouteScreen() {
  const [loading, setLoading] = useState(true);
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [stops, setStops] = useState([]);

  useEffect(() => {
    loadRoutes();
  }, []);

  useEffect(() => {
    if (selectedRouteId) {
      loadStopsAndSchedules(selectedRouteId);
    }
  }, [selectedRouteId]);

  const loadRoutes = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('shuttle_routes')
      .select('route_id, route_name, description, start_location, end_location, is_active')
      .eq('is_active', true)
      .order('route_id', { ascending: true });

    const list = data || [];
    setRoutes(list);
    if (list.length > 0) {
      setSelectedRouteId(list.route_id);
    } else {
      setLoading(false);
    }
  };

  const loadStopsAndSchedules = async (routeId) => {
    setLoading(true);
    const { data } = await supabase
      .from('shuttle_stops')
      .select(
        'stop_id, stop_name, stop_order, latitude, longitude, buildings(building_name), shuttle_schedules(schedule_id, arrival_time, departure_time, day_of_week, is_active)'
      )
      .eq('route_id', routeId)
      .order('stop_order', { ascending: true });

    setStops(data || []);
    setLoading(false);
  };

  const activeRoute = routes.find((r) => r.route_id === selectedRouteId);

  return (
    <SafeAreaView style={styles.screen}>
      {/* Header }
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>Big Owl Bus Routes</Text>
        <View style={{ width: 24 }} />
      </View> */ }

      <AppHeader
        title="Big Owl Bus Routes"
        subtitle="Kennesaw & Marietta Shuttles"
      />

      {/* Route Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.routeTabs}>
        {routes.map((r) => {
          const active = r.route_id === selectedRouteId;
          return (
            <TouchableOpacity
              key={r.route_id}
              style={[styles.routeChip, active && styles.activeRouteChip]}
              onPress={() => setSelectedRouteId(r.route_id)}
            >
              <Text style={[styles.routeChipText, active && styles.activeRouteChipText]}>
                {r.route_name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#FDBB30" />
        </View>
      ) : (
        <ScrollView style={styles.content}>
          {activeRoute ? (
            <View style={styles.routeCard}>
              <Text style={styles.routeTitle}>{activeRoute.route_name}</Text>
              {activeRoute.start_location && activeRoute.end_location ? (
                <Text style={styles.routePath}>
                  {activeRoute.start_location} → {activeRoute.end_location}
                </Text>
              ) : null}
              {activeRoute.description ? (
                <Text style={styles.routeDesc}>{activeRoute.description}</Text>
              ) : null}
            </View>
          ) : null}

          {stops.length === 0 ? (
            <Text style={styles.emptyText}>No stops scheduled for this route.</Text>
          ) : (
            stops.map((stop) => {
              const activeSchedules = (stop.shuttle_schedules || []).filter(
                (s) => s.is_active !== false
              );
              return (
                <View key={stop.stop_id} style={styles.stopCard}>
                  <View style={styles.stopHeader}>
                    <View style={styles.orderBadge}>
                      <Text style={styles.orderText}>{stop.stop_order}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.stopName}>{stop.stop_name}</Text>
                      {stop.buildings?.building_name ? (
                        <Text style={styles.buildingRef}>
                          Near {stop.buildings.building_name}
                        </Text>
                      ) : null}
                    </View>
                  </View>

                  {activeSchedules.length > 0 ? (
                    <View style={styles.scheduleList}>
                      {activeSchedules.map((sch) => (
                        <Text key={sch.schedule_id} style={styles.scheduleText}>
                          • {sch.day_of_week}: Arrives {sch.arrival_time?.slice(0, 5)}
                          {sch.departure_time
                            ? ` / Departs ${sch.departure_time.slice(0, 5)}`
                            : ''}
                        </Text>
                      ))}
                    </View>
                  ) : (
                    <Text style={styles.noSchedule}>Check Passio GO for live times</Text>
                  )}
                </View>
              );
            })
          )}
        </ScrollView>
      )}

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
  routeTabs: {
    maxHeight: 54,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  routeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  activeRouteChip: { backgroundColor: '#17233C' },
  routeChipText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  activeRouteChipText: { color: '#FDBB30' },
  content: { flex: 1, padding: 12 },
  routeCard: {
    backgroundColor: '#FFFBEB',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 12,
  },
  routeTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  routePath: { fontSize: 13, fontWeight: '600', color: '#B45309', marginTop: 4 },
  routeDesc: { fontSize: 13, color: '#4B5563', marginTop: 4 },
  emptyText: { textAlign: 'center', color: '#6B7280', marginTop: 24 },
  stopCard: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
  },
  stopHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  orderBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FDBB30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  orderText: { fontWeight: '800', color: '#111827', fontSize: 13 },
  stopName: { fontSize: 15, fontWeight: '700', color: '#111827' },
  buildingRef: { fontSize: 12, color: '#6B7280' },
  scheduleList: { marginTop: 8, paddingLeft: 38, gap: 3 },
  scheduleText: { fontSize: 12, color: '#374151' },
  noSchedule: { marginTop: 6, paddingLeft: 38, fontSize: 12, color: '#9CA3AF', fontStyle: 'italic' },
});

export default BusRouteScreen;
