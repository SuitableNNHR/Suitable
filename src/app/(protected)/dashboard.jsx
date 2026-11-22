// Add imports
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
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
import { supabase } from '../../lib/supabase';

function DashboardPageScreen() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [events, setEvents] = useState([]);
  const [myOrganizations, setMyOrganizations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [rsvpCount, setRsvpCount] = useState(0);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);

    // 1. Get authenticated Supabase user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace('/login');
      return;
    }

    // 2. Match email to public.users to get integer user_id
    const { data: userRow } = await supabase
      .from('users')
      .select('user_id, first_name, last_name, role')
      .eq('email', user.email)
      .single();

    setProfile(userRow || null);

    // 3. Fetch upcoming events (event_date is SQL 'date' -> YYYY-MM-DD)
    const today = new Date().toISOString().split('T');
    const { data: upcoming } = await supabase
      .from('events')
      .select('event_id, event_name, event_date, event_time, location, organization_id')
      .gte('event_date', today)
      .order('event_date', { ascending: true })
      .limit(5);

    setEvents(upcoming || []);

    // 4. Fetch user-specific memberships, notifications, and RSVP count
    if (userRow?.user_id) {
      const [orgsRes, notifRes, rsvpRes] = await Promise.all([
        supabase
          .from('memberships')
          .select('membership_id, position, organizations(organization_id, name)')
          .eq('user_id', userRow.user_id),

        supabase
          .from('notifications')
          .select('notification_id, title, message, is_read, created_at')
          .eq('user_id', userRow.user_id)
          .order('created_at', { ascending: false })
          .limit(5),

        supabase
          .from('rsvps')
          .select('rsvp_id', { count: 'exact', head: true })
          .eq('user_id', userRow.user_id)
          .eq('status', 'Going'),
      ]);

      setMyOrganizations(orgsRes.data || []);
      setNotifications(notifRes.data || []);
      setRsvpCount(rsvpRes.count || 0);
    }

    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/login');
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        {/* Header with Greeting & Logout */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Dashboard</Text>
            {profile ? (
              <Text style={styles.welcomeSub}>
                Welcome, {profile.first_name} {profile.last_name}
              </Text>
            ) : null}
          </View>

          <Pressable onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Log Out</Text>
          </Pressable>
        </View>

        {/* Achievements / RSVPs */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Activity Summary</Text>
          <Text>🎯 {rsvpCount} Events RSVPed</Text>
        </View>

        {/* My Organizations (from memberships -> organizations) */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>My Organizations</Text>
          {myOrganizations.length === 0 ? (
            <Text style={styles.emptyText}>Not a member of any organizations yet.</Text>
          ) : (
            myOrganizations.map((item) => (
              <TouchableOpacity
                key={item.membership_id}
                onPress={() =>
                  router.push({
                    pathname: '/organizations',
                    params: { id: item.organizations?.organization_id },
                  })
                }
              >
                <Text style={styles.link}>
                  {item.organizations?.name} ({item.position})
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Upcoming Events (from events) */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Upcoming Activities</Text>
          {events.length === 0 ? (
            <Text style={styles.emptyText}>No upcoming events scheduled.</Text>
          ) : (
            events.map((event) => (
              <TouchableOpacity
                key={event.event_id}
                onPress={() =>
                  router.push({
                    pathname: '/activitydetails',
                    params: { id: event.event_id },
                  })
                }
              >
                <Text style={styles.link}>
                  {event.event_name} • {event.event_date}
                  {event.location ? ` (${event.location})` : ''}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Notifications (from notifications) */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Announcements & Notifications</Text>
          {notifications.length === 0 ? (
            <Text style={styles.emptyText}>No new notifications.</Text>
          ) : (
            notifications.map((notif) => (
              <View key={notif.notification_id} style={styles.notifItem}>
                <Text style={styles.notifTitle}>{notif.title}</Text>
                <Text style={styles.notifBody}>{notif.message}</Text>
              </View>
            ))
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push('/activity')}
            >
              <Ionicons name="calendar-outline" size={24} color="#111827" />
              <Text style={styles.actionLabel}>Events</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push('/qrscanner')}
            >
              <Ionicons name="qr-code-outline" size={24} color="#111827" />
              <Text style={styles.actionLabel}>Scan QR</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push('/campusmap')}
            >
              <Ionicons name="map-outline" size={24} color="#111827" />
              <Text style={styles.actionLabel}>Campus Map</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push('/diningmenu')}
            >
              <Ionicons name="restaurant-outline" size={24} color="#111827" />
              <Text style={styles.actionLabel}>Dining Menu</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push('/busroute')}
            >
              <Ionicons name="bus-outline" size={24} color="#111827" />
              <Text style={styles.actionLabel}>Bus Routes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    margin: 15,
  },
  title: { fontSize: 26, fontWeight: '700', color: '#111827' },
  welcomeSub: { fontSize: 14, color: '#4B5563', marginTop: 2 },
  logoutBtn: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutText: { color: '#B91C1C', fontWeight: '600', fontSize: 14 },
  card: {
    backgroundColor: '#F5F5F5',
    margin: 10,
    padding: 15,
    borderRadius: 10,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
  emptyText: { color: '#6B7280', fontStyle: 'italic' },
  link: { color: '#007AFF', marginVertical: 4, fontWeight: '500' },
  notifItem: { marginBottom: 8 },
  notifTitle: { fontWeight: '600', color: '#111827' },
  notifBody: { color: '#4B5563', fontSize: 13 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'warp', gap:12, justifyContent: 'space-around' },
  actionBtn: { width: '30%', alignItems: 'center', backgroundColor: '#FFFFFF', paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB', gap: 4 },
});

export default DashboardPageScreen;
