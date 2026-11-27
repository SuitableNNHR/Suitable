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
import AppHeader from '../../components/AppHeader';
import BottomNavigation from '../../components/BottomNavigation';
import { supabase } from '../../lib/supabase';

function DiningMenuScreen() {
  const [loading, setLoading] = useState(true);
  const [halls, setHalls] = useState([]);
  const [selectedHallId, setSelectedHallId] = useState(null);
  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    loadHalls();
  }, []);

  useEffect(() => {
    if (selectedHallId) {
      loadMenuForHall(selectedHallId);
    }
  }, [selectedHallId]);

  const loadHalls = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('dining_halls')
      .select('dining_hall_id, name, description, opening_time, closing_time, buildings(building_name, address)')
      .order('dining_hall_id', { ascending: true });

    const list = data || [];
    setHalls(list);
    if (list.length > 0) {
      setSelectedHallId(list.dining_hall_id);
    } else {
      setLoading(false);
    }
  };

  const loadMenuForHall = async (hallId) => {
    setLoading(true);
    const { data } = await supabase
      .from('menu_items')
      .select('menu_item_id, item_name, description, price, category, is_available, menu_date')
      .eq('dining_hall_id', hallId)
      .order('category', { ascending: true });

    setMenuItems(data || []);
    setLoading(false);
  };

  const activeHall = halls.find((h) => h.dining_hall_id === selectedHallId);

  return (
    <SafeAreaView style={styles.screen}>
      {/* Header }
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>Campus Dining Menus</Text>
        <View style={{ width: 24 }} />
      </View> */}
      <AppHeader
        title="Campus Dining Menus"
        subtitle="The Commons & Stingers"
      />

      {/* Dining Hall Selector (Kennesaw The Commons / Marietta Stingers) */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hallTabs}>
        {halls.map((hall) => {
          const active = hall.dining_hall_id === selectedHallId;
          return (
            <TouchableOpacity
              key={hall.dining_hall_id}
              style={[styles.hallChip, active && styles.activeHallChip]}
              onPress={() => setSelectedHallId(hall.dining_hall_id)}
            >
              <Text style={[styles.hallChipText, active && styles.activeHallChipText]}>
                {hall.name}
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
          {activeHall ? (
            <View style={styles.hallInfoCard}>
              <Text style={styles.hallTitle}>{activeHall.name}</Text>
              {activeHall.buildings?.building_name ? (
                <Text style={styles.hallMeta}>
                  📍 {activeHall.buildings.building_name}
                </Text>
              ) : null}
              {activeHall.opening_time && activeHall.closing_time ? (
                <Text style={styles.hallMeta}>
                  🕒 {activeHall.opening_time.slice(0, 5)} – {activeHall.closing_time.slice(0, 5)}
                </Text>
              ) : null}
              {activeHall.description ? (
                <Text style={styles.hallDesc}>{activeHall.description}</Text>
              ) : null}
            </View>
          ) : null}

          {menuItems.length === 0 ? (
            <Text style={styles.emptyText}>No menu items available for this dining hall.</Text>
          ) : (
            menuItems.map((item) => (
              <View key={item.menu_item_id} style={styles.menuCard}>
                <View style={styles.menuRow}>
                  <Text style={styles.itemName}>{item.item_name}</Text>
                  {item.price != null ? (
                    <Text style={styles.price}>${Number(item.price).toFixed(2)}</Text>
                  ) : null}
                </View>

                <View style={styles.badgeRow}>
                  {item.category ? (
                    <Text style={styles.categoryBadge}>{item.category}</Text>
                  ) : null}
                  <Text
                    style={[
                      styles.availText,
                      { color: item.is_available ? '#15803D' : '#B91C1C' },
                    ]}
                  >
                    {item.is_available ? 'Available' : 'Unavailable'}
                  </Text>
                </View>

                {item.description ? (
                  <Text style={styles.itemDesc}>{item.description}</Text>
                ) : null}
              </View>
            ))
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
  hallTabs: {
    maxHeight: 54,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  hallChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  activeHallChip: { backgroundColor: '#17233C' },
  hallChipText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  activeHallChipText: { color: '#FDBB30' },
  content: { flex: 1, padding: 12 },
  hallInfoCard: {
    backgroundColor: '#FFFBEB',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 12,
  },
  hallTitle: { fontSize: 17, fontWeight: '800', color: '#111827', marginBottom: 4 },
  hallMeta: { fontSize: 13, color: '#374151', marginTop: 2 },
  hallDesc: { fontSize: 13, color: '#4B5563', marginTop: 6 },
  emptyText: { textAlign: 'center', color: '#6B7280', marginTop: 24 },
  menuCard: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
  },
  menuRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { fontSize: 15, fontWeight: '700', color: '#111827', flex: 1 },
  price: { fontSize: 14, fontWeight: '700', color: '#111827' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  categoryBadge: {
    fontSize: 11,
    backgroundColor: '#F3F4F6',
    color: '#374151',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    fontWeight: '600',
  },
  availText: { fontSize: 12, fontWeight: '600' },
  itemDesc: { fontSize: 13, color: '#6B7280', marginTop: 6 },
});

export default DiningMenuScreen;
