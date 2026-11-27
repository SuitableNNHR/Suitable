import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import AppHeader from '../../components/AppHeader';
import BottomNavigation from '../../components/BottomNavigation';
import { supabase } from '../../lib/supabase';

export default function EventFormScreen() {
  const { id } = useLocalSearchParams(); // if present, editing existing event
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [allowedOrgs, setAllowedOrgs] = useState([]);
  const [organizationId, setOrganizationId] = useState(null);
  const [eventName, setEventName] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T'));
  const [eventTime, setEventTime] = useState('17:00');
  const [location, setLocation] = useState('');

  const notify = (msg) =>
    Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Event', msg);

  useEffect(() => {
    initForm();
  }, [id]);

  const initForm = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: userRow } = await supabase
      .from('users')
      .select('user_id, role')
      .eq('email', user?.email)
      .single();

    if (!userRow) {
      router.replace('/login');
      return;
    }

    let orgOptions = [{ organization_id: null, name: 'Independent / Student Event (No Club)' }];
    if (userRow.role === 'admin') {
      const { data } = await supabase.from('organizations').select('organization_id, name').order('name');
      // orgOptions = data || []; original
      orgOptions = [...orgOptions, ...(data || [])];
    } else {
      const { data } = await supabase
        .from('memberships')
        .select('position, status, organizations(organization_id, name)')
        .eq('user_id', userRow.user_id)
        .eq('status', 'approved')
        .neq('position', 'Member');
      //orgOptions = (data || []).map((m) => m.organizations).filter(Boolean); original
      const officerOrgs = (data || []).map((m) => m.organizations).filter(Boolean);
      orgOptions = [...orgOptions, ...officerOrgs];
    }

    if (orgOptions.length === 0) {
      notify('Only Admins, Organization Officers, or Event Creators can create/edit events.');
      router.back();
      return;
    }

    setAllowedOrgs(orgOptions);
    //setOrganizationId(orgOptions.organization_id); original
    setOrganizationId(orgId ? Number(orgId) : orgOptions.organization_id);

    if (isEditing) {
      const { data: ev } = await supabase
        .from('events')
        .select('*')
        .eq('event_id', Number(id))
        .single();

      if (ev) {
        setOrganizationId(ev.organization_id);
        setEventName(ev.event_name || '');
        setDescription(ev.description || '');
        setEventDate(ev.event_date || '');
        setEventTime(ev.event_time ? ev.event_time.slice(0, 5) : '17:00');
        setLocation(ev.location || '');
      }
    }

    setLoading(false);
  };

  const handleSave = async () => {
    if (!eventName.trim() || !eventDate.trim() || !organizationId) {
      return notify('Please enter event name, date (YYYY-MM-DD), and organization.');
    }

    setSaving(true);
    const payload = {
      organization_id: organizationId || null,
      created_by_user_id: currentUserId,
      event_name: eventName.trim(),
      description: description.trim(),
      event_date: eventDate.trim(),
      event_time: eventTime.trim() ? `${eventTime.trim()}:00` : null,
      location: location.trim(),
    };

    /*const { error } = isEditing
      ? await supabase.from('events').update(payload).eq('event_id', Number(id))
      : await supabase.from('events').insert(payload);

    setSaving(false);

    if (error) return notify(error.message);

    notify(isEditing ? 'Event updated!' : 'Event created!');
    router.replace('/activity'); original*/

    if (isEditing) {
      const { error } = await supabase.from('events').update(payload).eq('event_id', Number(id));
      if (error) return notify(error.message);
      notify('Event updated!');
      router.replace({ pathname: '/activitydetails', params: { id: Number(id) } });
    } else {
      const { data: created, error } = await supabase
        .from('events')
        .insert(payload)
        .select('event_id')
        .single();
      if (error) return notify(error.message);
      notify('Event created! Your check-in QR code is ready.');
      router.replace({ pathname: '/activitydetails', params: { id: created.event_id } });
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader
        title={isEditing ? 'Edit Event' : 'Create Event'}
        subtitle="Publish to KSU Campus Feed"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.label}>Host Organization</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            {allowedOrgs.map((org) => (
              <Pressable
                key={org.organization_id}
                style={[styles.chip, organizationId === org.organization_id && styles.activeChip]}
                onPress={() => setOrganizationId(org.organization_id)}
              >
                <Text style={[styles.chipText, organizationId === org.organization_id && styles.activeChipText]}>
                  {org.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <Text style={styles.label}>Event Title *</Text>
          <TextInput style={styles.input} placeholder="e.g. Fall Hackathon Kickoff" value={eventName} onChangeText={setEventName} />

          <Text style={styles.label}>Date (YYYY-MM-DD) *</Text>
          <TextInput style={styles.input} placeholder="2026-11-25" value={eventDate} onChangeText={setEventDate} />

          <Text style={styles.label}>Start Time (HH:MM, 24-hour)</Text>
          <TextInput style={styles.input} placeholder="17:30" value={eventTime} onChangeText={setEventTime} />

          <Text style={styles.label}>Location</Text>
          <TextInput style={styles.input} placeholder="e.g. Atrium Building Room 101" value={location} onChangeText={setLocation} />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Event details, agenda, and notes..."
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <Pressable style={styles.saveBtn} onPress={handleSave} disabled={saving}>
            <Text style={styles.saveBtnText}>
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Event'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F4F6' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 14, paddingBottom: 30 },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#E5E7EB' },
  label: { fontSize: 13, fontWeight: '700', color: '#17233C', marginBottom: 6 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, backgroundColor: '#F3F4F6', marginRight: 8 },
  activeChip: { backgroundColor: '#17233C' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#374151' },
  activeChipText: { color: '#FDBB30' },
  input: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, paddingHorizontal: 12, height: 44, marginBottom: 12, fontSize: 14 },
  textArea: { height: 100, textAlignVertical: 'top', paddingTop: 10 },
  saveBtn: { backgroundColor: '#FDBB30', paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 6 },
  saveBtnText: { color: '#17233C', fontWeight: '800', fontSize: 15 },
});
