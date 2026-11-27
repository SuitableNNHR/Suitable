// Add imports
// qr code: npx expo install react-native-qrcode-svg react-native-svg
import React, { useEffect, useState } from 'react';
import QRCode from 'react-native-qrcode-svg';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import AppHeader from '../../components/AppHeader';
import { supabase } from '../../lib/supabase';
import BottomNavigation from '../../components/BottomNavigation';

function ActivityDetailsScreen() {
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [activity, setActivity] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const canManageEvent = true;

  const showMessage = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const loadActivity = async () => {
    setLoading(true);

    // 1. Fetch event joined with organization details
    const { data: eventData, error } = await supabase
      .from('events')
      .select(
        'event_id, event_name, description, event_date, event_time, location, organization_id, organizations(name, description, contact_email)'
      )
      .eq('event_id', Number(id))
      .single();

    if (error) {
      console.warn('Error loading activity:', error.message);
      setLoading(false);
      return;
    }

    setActivity(eventData);

    // 2. Check if user already has an RSVP in public.rsvps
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
        const { data: existingRsvp } = await supabase
          .from('rsvps')
          .select('rsvp_id')
          .eq('user_id', userRow.user_id)
          .eq('event_id', Number(id))
          .maybeSingle();

        setIsRegistered(Boolean(existingRsvp));
      }
    }

    const isCreator = userRow?.user_id && eventData.created_by_user_id === userRow.user_id;
    const isAdmin = userRow?.role === 'admin';
    let isOrgOfficer = false;

    if (eventData.organization_id && userRow?.user_id) {
      const { data: officerRow } = await supabase
        .from('memberships')
        .select('membership_id')
        .eq('user_id', userRow.user_id)
        .eq('organization_id', eventData.organization_id)
        .eq('status', 'approved')
        .neq('position', 'Member')
        .maybeSingle();
      isOrgOfficer = Boolean(officerRow);
    }

    const canManageEvent = isAdmin || isOrgOfficer || isCreator;

    setLoading(false);
  };

  useEffect(() => {
    if (id) {
      loadActivity();
    }
  }, [id]);

  const registerForEvent = async () => {
    if (!activity || submitting) return;
    setSubmitting(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user?.email) {
        router.replace('/login');
        return;
      }

      const { data: userRow, error: userError } = await supabase
        .from('users')
        .select('user_id')
        .eq('email', user.email)
        .single();

      if (userError || !userRow) {
        throw new Error('User profile not found.');
      }

      if (isRegistered) {
        // Cancel RSVP
        const { error: deleteError } = await supabase
          .from('rsvps')
          .delete()
          .eq('user_id', userRow.user_id)
          .eq('event_id', activity.event_id);

        if (deleteError) throw deleteError;

        setIsRegistered(false);
        showMessage('RSVP Cancelled', 'You have been removed from this event.');
      } else {
        // Insert RSVP into public.rsvps
        const { error: insertError } = await supabase.from('rsvps').insert([
          {
            user_id: userRow.user_id,
            event_id: activity.event_id,
            status: 'Going',
          },
        ]);

        if (insertError) throw insertError;

        setIsRegistered(true);
        showMessage('Success', 'RSVP completed! You are marked as Going.');
      }
    } catch (err) {
      showMessage('Error', err.message || 'Could not update RSVP.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }

  if (!activity) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerBox}>
          <Text style={styles.emptyText}>Activity not found.</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
        <BottomNavigation />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Event Details"
        subtitle={activity.organizations?.name || 'Student-Hosted Event'}
        rightElement={
          canManageEvent ? (
            <TouchableOpacity
              style={{ backgroundColor: '#FDBB30', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}
              onPress={() =>
                router.push({ pathname: '/eventform', params: { id: activity.event_id } })
              }
            >
              <Text style={{ color: '#17233C', fontWeight: '800', fontSize: 12 }}>Edit Event</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()} style={styles.topBack}>
          <Text style={styles.topBackText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{activity.event_name}</Text>

        <Text style={styles.section}>Organization:</Text>
        <Text style={styles.bodyText}>
          {activity.organizations?.name || 'Campus Organization'}
        </Text>

        <Text style={styles.section}>Date & Time:</Text>
        <Text style={styles.bodyText}>
          {activity.event_date}
          {activity.event_time ? ` at ${activity.event_time.slice(0, 5)}` : ''}
        </Text>

        <Text style={styles.section}>Location:</Text>
        <Text style={styles.bodyText}>
          {activity.location || 'Location TBA'}
        </Text>

        <Text style={styles.section}>Description:</Text>
        <Text style={styles.bodyText}>
          {activity.description || 'No description provided.'}
        </Text>

        {activity.organizations?.contact_email ? (
          <>
            <Text style={styles.section}>Contact Email:</Text>
            <Text style={styles.bodyText}>
              {activity.organizations.contact_email}
            </Text>
          </>
        ) : null}

        {/* Organizer Check-In QR Code Card (Visible to Creator, Officers & Admins) */}
        {canManageEvent && (
          <View
            style={{
              marginTop: 20,
              padding: 16,
              backgroundColor: '#FFFBEB',
              borderRadius: 12,
              borderWidth: 2,
              borderColor: '#FDBB30',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#17233C', marginBottom: 4 }}>
              Organizer Check-In QR Code
            </Text>
            <Text style={{ fontSize: 12, color: '#4B5563', textAlign: 'center', marginBottom: 12 }}>
              Print or display this QR code at your event. Attendees scan it in the QR tab to check in.
            </Text>

            <View
              style={{
                padding: 12,
                backgroundColor: '#FFFFFF',
                borderRadius: 8,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <QRCode
                value={`event:${activity.event_id}`}
                size={176}
                color="#17233C"
                backgroundColor="#FFFFFF"
              />
            </View>

            <Text style={{ marginTop: 10, fontSize: 13, fontWeight: '700', color: '#17233C' }}>
              Manual Event Check-In ID: {activity.event_id}
            </Text>

            {Platform.OS === 'web' && (
              <TouchableOpacity
                style={{
                  marginTop: 12,
                  backgroundColor: '#17233C',
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 8,
                }}
                onPress={() => window.print()}
              >
                <Text style={{ color: '#FDBB30', fontWeight: '700', fontSize: 13 }}>
                  Print Check-In QR Poster
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.registerBtn,
            isRegistered && styles.registeredBtn,
            submitting && styles.disabledBtn,
          ]}
          onPress={registerForEvent}
          disabled={submitting}
        >
          <Text style={styles.btnText}>
            {submitting
              ? 'Updating...'
              : isRegistered
              ? '✓ Going (Tap to Cancel RSVP)'
              : 'RSVP / Register'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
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
    marginBottom: 12,
  },
  backBtn: {
    backgroundColor: '#111827',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 18,
    paddingBottom: 32,
  },
  topBack: {
    marginBottom: 10,
  },
  topBackText: {
    color: '#0066CC',
    fontSize: 15,
    fontWeight: '600',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
  },
  section: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  bodyText: {
    fontSize: 15,
    color: '#374151',
    marginTop: 4,
    lineHeight: 22,
  },
  registerBtn: {
    backgroundColor: '#0066CC',
    padding: 15,
    marginTop: 24,
    borderRadius: 10,
  },
  registeredBtn: {
    backgroundColor: '#15803D',
  },
  disabledBtn: {
    opacity: 0.7,
  },
  btnText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
  },
});

export default ActivityDetailsScreen;
