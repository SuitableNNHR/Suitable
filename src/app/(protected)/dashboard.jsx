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
import AppHeader from '../../components/AppHeader';
import BottomNavigation from '../../components/BottomNavigation';
import { supabase } from '../../lib/supabase';

export default function DashboardPageScreen() {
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
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }
  //changing from 106 return

  const isAdmin = profile?.role === 'admin';

  const quickActions = [
    ...(isAdmin
      ? [
          {
            title: 'Admin Console (Roles & Orgs)',
            subtitle: 'Assign Presidents, Admins & create clubs',
            icon: 'shield-checkmark',
            route: '/admin',
            bg: '#E31837',
            textColor: '#FFFFFF',
            iconColor: '#FDBB30',
          },
        ]
      : []),
    {
      title: 'Campus Events & Create Event',
      subtitle: 'Browse, RSVP, or post new org events',
      icon: 'calendar',
      route: '/activity',
      bg: '#FDBB30',
      textColor: '#17233C',
      iconColor: '#17233C',
    },
    {
      title: 'Organizations & Leadership',
      subtitle: 'Join clubs, manage officers & updates',
      icon: 'people',
      route: '/organizations',
      bg: '#17233C',
      textColor: '#FFFFFF',
      iconColor: '#FDBB30',
    },
    {
      title: 'Campus Map (Kennesaw & Marietta)',
      subtitle: 'Explore buildings, codes & shuttle stops',
      icon: 'map',
      route: '/campusmap',
      bg: '#FDBB30',
      textColor: '#17233C',
      iconColor: '#17233C',
    },
    {
      title: 'Dining Menus (The Commons & Stingers)',
      subtitle: 'View daily campus dining hall menus',
      icon: 'restaurant',
      route: '/diningmenu',
      bg: '#17233C',
      textColor: '#FFFFFF',
      iconColor: '#FDBB30',
    },
    {
      title: 'Big Owl Bus Routes',
      subtitle: 'View shuttle routes, stops & schedules',
      icon: 'bus',
      route: '/busroute',
      bg: '#E31837',
      textColor: '#FFFFFF',
      iconColor: '#FFFFFF',
    },
    {
      title: 'Event QR Check-In',
      subtitle: 'Scan event QR code to log attendance',
      icon: 'qr-code',
      route: '/qrscanner',
      bg: '#17233C',
      textColor: '#FFFFFF',
      iconColor: '#FDBB30',
    },
  ];

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader
        title="Suitable Dashboard"
        subtitle={
          profile
            ? `${profile.first_name || ''} ${profile.last_name || ''} • ${(
                profile.role || 'Student'
              ).toUpperCase()}`
            : 'KSU Campus Companion'
        }
        showBack={false}
        rightElement={
          <Pressable onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Log Out</Text>
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Stats Banner */}
        <View style={styles.statsBanner}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{myOrganizations.length}</Text>
            <Text style={styles.statLabel}>My Clubs</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{rsvpCount}</Text>
            <Text style={styles.statLabel}>Events RSVPed</Text>
          </View>
        </View>

        {/* Vertically Scrollable Themed Quick Actions */}
        <Text style={styles.sectionHeader}>Campus Quick Actions</Text>
        {quickActions.map((item) => (
          <TouchableOpacity
            key={item.title}
            style={[styles.actionCard, { backgroundColor: item.bg }]}
            onPress={() => router.push(item.route)}
          >
            <View style={styles.actionIconWrap}>
              <Ionicons name={item.icon} size={26} color={item.iconColor} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionTitle, { color: item.textColor }]}>{item.title}</Text>
              <Text style={[styles.actionSub, { color: item.textColor, opacity: 0.85 }]}>
                {item.subtitle}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={item.textColor} />
          </TouchableOpacity>
        ))}

        {/* My Organizations */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>My Organizations</Text>
          {myOrganizations.length === 0 ? (
            <Text style={styles.emptyText}>No memberships yet. Tap Organizations above to join!</Text>
          ) : (
            myOrganizations.map((m) => (
              <TouchableOpacity
                key={m.membership_id}
                style={styles.listRow}
                onPress={() =>
                  router.push({
                    pathname: '/organization-profile',
                    params: { id: m.organizations?.organization_id },
                  })
                }
              >
                <Text style={styles.linkText}>{m.organizations?.name}</Text>
                <Text style={styles.rolePill}>
                  {m.position} {m.status === 'pending' ? '(Pending)' : ''}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Upcoming Events */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Upcoming Events</Text>
          {events.length === 0 ? (
            <Text style={styles.emptyText}>No upcoming events scheduled.</Text>
          ) : (
            events.map((ev) => (
              <TouchableOpacity
                key={ev.event_id}
                style={styles.listRow}
                onPress={() =>
                  router.push({
                    pathname: '/activitydetails',
                    params: { id: ev.event_id },
                  })
                }
              >
                <Text style={styles.linkText}>{ev.event_name}</Text>
                <Text style={styles.dateText}>{ev.event_date}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F4F6' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logoutBtn: { backgroundColor: '#E31837', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  logoutText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  scrollContent: { padding: 14, paddingBottom: 30 },
  statsBanner: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statBox: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: '#E5E7EB' },
  statNum: { fontSize: 22, fontWeight: '800', color: '#17233C' },
  statLabel: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  sectionHeader: { fontSize: 17, fontWeight: '800', color: '#17233C', marginBottom: 10 },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    gap: 12,
  },
  actionIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionTitle: { fontSize: 15, fontWeight: '800' },
  actionSub: { fontSize: 12, marginTop: 2 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginTop: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#17233C', marginBottom: 10 },
  emptyText: { color: '#6B7280', fontSize: 13 },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  linkText: { color: '#17233C', fontWeight: '700', fontSize: 14, flex: 1 },
  rolePill: {
    fontSize: 11,
    fontWeight: '700',
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  dateText: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
});