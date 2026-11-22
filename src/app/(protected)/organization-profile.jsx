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
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomNavigation from '../../components/BottomNavigation';
import { supabase } from '../../lib/supabase';

function getInitials(name = '') {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words.slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w)
    .join('')
    .toUpperCase();
}

function OrganizationProfile() {
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [org, setOrg] = useState(null);
  const [orgEvents, setOrgEvents] = useState([]);
  const [memberCount, setMemberCount] = useState(0);
  const [membership, setMembership] = useState(null);
  const [dbUserId, setDbUserId] = useState(null);
  const [tab, setTab] = useState('About');

  useEffect(() => {
    if (id) {
      loadOrganization();
    }
  }, [id]);

  const loadOrganization = async () => {
    setLoading(true);
    const orgId = Number(id);

    // 1. Load organization details, member count, and upcoming events
    const today = new Date().toISOString().split('T');

    const [orgRes, countRes, eventsRes] = await Promise.all([
      supabase
        .from('organizations')
        .select('organization_id, name, description, contact_email, created_at')
        .eq('organization_id', orgId)
        .single(),

      supabase
        .from('memberships')
        .select('membership_id', { count: 'exact', head: true })
        .eq('organization_id', orgId),

      supabase
        .from('events')
        .select('event_id, event_name, event_date, event_time, location')
        .eq('organization_id', orgId)
        .gte('event_date', today)
        .order('event_date', { ascending: true }),
    ]);

    setOrg(orgRes.data || null);
    setMemberCount(countRes.count || 0);
    setOrgEvents(eventsRes.data || []);

    // 2. Check current user's membership status
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user?.email) {
      const { data: userRow } = await supabase
        .from('users')
        .select('user_id')
        .eq('email', user.email)
        .single();

      if (userRow?.user_id) {
        setDbUserId(userRow.user_id);

        const { data: memRow } = await supabase
          .from('memberships')
          .select('membership_id, position')
          .eq('user_id', userRow.user_id)
          .eq('organization_id', orgId)
          .maybeSingle();

        setMembership(memRow || null);
      }
    }

    setLoading(false);
  };

  const handleToggleJoin = async () => {
    if (!dbUserId || !org) return;

    if (membership) {
      await supabase
        .from('memberships')
        .delete()
        .eq('membership_id', membership.membership_id);

      setMembership(null);
      setMemberCount((prev) => Math.max(0, prev - 1));
    } else {
      const { data: newMem } = await supabase
        .from('memberships')
        .insert({
          user_id: dbUserId,
          organization_id: org.organization_id,
          position: 'Member',
        })
        .select('membership_id, position')
        .single();

      if (newMem) {
        setMembership(newMem);
        setMemberCount((prev) => prev + 1);
      }
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }

  if (!org) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.centerBox}>
          <Text style={styles.emptyText}>Organization not found.</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.joinButton}>
            <Text style={styles.joinText}>Go Back</Text>
          </TouchableOpacity>
        </View>
        <BottomNavigation />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </TouchableOpacity>

        <Text style={styles.topTitle}>Organization Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView>
        {/* Banner */}
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{org.name}</Text>
        </View>

        {/* Logo + Name */}
        <View style={styles.profileSection}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>{getInitials(org.name)}</Text>
          </View>

          <View style={styles.nameArea}>
            <Text style={styles.name}>{org.name}</Text>
            <Text style={styles.tagline}>
              {membership
                ? `Member • Role: ${membership.position}`
                : 'Kennesaw State University Organization'}
            </Text>
          </View>
        </View>

        {/* Join / Leave Action */}
        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.joinButton, membership && styles.leaveButton]}
            onPress={handleToggleJoin}
          >
            <Text
              style={[styles.joinText, membership && styles.leaveText]}
            >
              {membership ? 'Leave Organization' : 'Join Organization'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {['About', 'Upcoming Events'].map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.tab, tab === item && styles.activeTab]}
              onPress={() => setTab(item)}
            >
              <Text
                style={[styles.tabText, tab === item && styles.activeTabText]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* About Tab */}
        {tab === 'About' && (
          <View style={styles.about}>
            <Text style={styles.description}>
              {org.description || 'No description available for this organization.'}
            </Text>

            <View style={styles.infoRow}>
              <Ionicons name="people-outline" size={18} color="#374151" />
              <Text style={styles.info}>
                {memberCount} {memberCount === 1 ? 'member' : 'members'}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="school-outline" size={18} color="#374151" />
              <Text style={styles.info}>Kennesaw State University</Text>
            </View>

            {org.contact_email ? (
              <View style={styles.infoRow}>
                <Ionicons name="mail-outline" size={18} color="#374151" />
                <Text style={styles.info}>{org.contact_email}</Text>
              </View>
            ) : null}
          </View>
        )}

        {/* Upcoming Events Tab */}
        {tab === 'Upcoming Events' && (
          <View style={styles.about}>
            <Text style={styles.sectionTitle}>Upcoming Events</Text>
            {orgEvents.length === 0 ? (
              <Text style={styles.description}>
                No upcoming events scheduled for this organization.
              </Text>
            ) : (
              orgEvents.map((ev) => (
                <TouchableOpacity
                  key={ev.event_id}
                  style={styles.eventCard}
                  onPress={() =>
                    router.push({
                      pathname: '/activity-details',
                      params: { id: ev.event_id },
                    })
                  }
                >
                  <Text style={styles.eventName}>{ev.event_name}</Text>
                  <Text style={styles.eventMeta}>
                    {ev.event_date}
                    {ev.event_time ? ` at ${ev.event_time.slice(0, 5)}` : ''}
                    {ev.location ? ` • ${ev.location}` : ''}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}
      </ScrollView>

      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  backBtn: {
    padding: 4,
  },
  topTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  banner: {
    height: 110,
    backgroundColor: '#17233C',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  bannerText: {
    color: '#FDBB30',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginTop: -22,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FDBB30',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  nameArea: {
    flex: 1,
    paddingTop: 24,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  tagline: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  buttons: {
    paddingHorizontal: 18,
    marginTop: 16,
    marginBottom: 12,
  },
  joinButton: {
    backgroundColor: '#FDBB30',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  leaveButton: {
    backgroundColor: '#FEE2E2',
  },
  joinText: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 15,
  },
  leaveText: {
    color: '#B91C1C',
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    marginTop: 6,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#E31837',
  },
    tabText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#E31837',
    fontWeight: '700',
  },
  about: {
    padding: 18,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: '#374151',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  info: {
    fontSize: 14,
    color: '#374151',
  },
  eventCard: {
    backgroundColor: '#F9FAFB',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
  },
  eventName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  eventMeta: {
    fontSize: 13,
    color: '#4B5563',
  },
});
export default OrganizationProfile;
