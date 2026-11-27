// Add imports
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Platform,
  Pressable,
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
import AppHeader from '../../components/AppHeader';
import BottomNavigation from '../../components/BottomNavigation';
import { supabase } from '../../lib/supabase';

function ActivitiesScreen() {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [rsvpEventIds, setRsvpEventIds] = useState([]);
  const [dbUserId, setDbUserId] = useState(null);

  useEffect(() => {
    loadEventsAndRsvps();
  }, []);

  const loadEventsAndRsvps = async () => {
    setLoading(true);

    // 1. Load events joined with organization name
    const { data: eventsData } = await supabase
      .from('events')
      .select('event_id, event_name, description, event_date, event_time, location, organization_id, organizations(name)')
      .order('event_date', { ascending: true });

    setEvents(eventsData || []);

    // 2. Get current user's integer user_id and existing RSVPs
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

        const { data: rsvpRows } = await supabase
          .from('rsvps')
          .select('event_id')
          .eq('user_id', userRow.user_id);

        setRsvpEventIds((rsvpRows || []).map((r) => r.event_id));
      }
    }

    setLoading(false);
  };

  const toggleRsvp = async (eventId) => {
    if (!dbUserId) return;

    const alreadyRsvped = rsvpEventIds.includes(eventId);

    if (alreadyRsvped) {
      setRsvpEventIds((prev) => prev.filter((id) => id !== eventId));
      await supabase
        .from('rsvps')
        .delete()
        .eq('user_id', dbUserId)
        .eq('event_id', eventId);
    } else {
      setRsvpEventIds((prev) => [...prev, eventId]);
      await supabase.from('rsvps').insert({
        user_id: dbUserId,
        event_id: eventId,
        status: 'Going',
      });
    }
  };

  const filteredEvents = events.filter((ev) => {
    const query = search.toLowerCase();
    const nameMatch = ev.event_name?.toLowerCase().includes(query);
    const orgMatch = ev.organizations?.name?.toLowerCase().includes(query);
    return nameMatch || orgMatch;
  });

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Campus Activities"
        subtitle="Events & Student Gatherings"
        rightElement={
          <TouchableOpacity
            style={{ backgroundColor: '#FDBB30', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}
            onPress={() => router.push('/eventform')}
          >
            <Text style={{ color: '#17233C', fontWeight: '800', fontSize: 12 }}>+ Create Event</Text>
          </TouchableOpacity>
        }
      />
      <View style={styles.container}>
        <TextInput
          placeholder="Search Activities or Organizations..."
          placeholderTextColor="#9CA3AF"
          style={styles.search}
          value={search}
          onChangeText={setSearch}
        />

        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => String(item.event_id)}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No activities found.</Text>
          }
          renderItem={({ item }) => {
            const isSaved = rsvpEventIds.includes(item.event_id);
            return (
              <TouchableOpacity
                style={styles.card}
                onPress={() =>
                  router.push({
                    pathname: '/activitydetails',
                    params: { id: item.event_id },
                  })
                }
              >
                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{item.event_name}</Text>
                    {item.organizations?.name ? (
                      <Text style={styles.orgText}>
                        {item.organizations.name}
                      </Text>
                    ) : null}
                    <Text style={styles.metaText}>
                      {item.event_date}
                      {item.event_time ? ` at ${item.event_time.slice(0, 5)}` : ''}
                    </Text>
                    {item.location ? (
                      <Text style={styles.metaText}>{item.location}</Text>
                    ) : null}
                  </View>

                  <TouchableOpacity
                    onPress={() => toggleRsvp(item.event_id)}
                    style={styles.heartBtn}
                  >
                    <Ionicons
                      name={isSaved ? 'heart' : 'heart-outline'}
                      size={26}
                      color={isSaved ? '#DC2626' : '#6B7280'}
                    />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
  },
  search: {
    margin: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 24,
    color: '#6B7280',
  },
  card: {
    marginHorizontal: 12,
    marginVertical: 6,
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
  },
  orgText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B45309',
    marginBottom: 4,
  },
  metaText: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 2,
  },
  heartBtn: {
    padding: 6,
  },
});

export default ActivitiesScreen;
