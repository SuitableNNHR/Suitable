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
import { router } from 'expo-router';
import AppHeader from '../../components/AppHeader';
import BottomNavigation from '../../components/BottomNavigation';
import { supabase } from '../../lib/supabase';

export default function AdminConsoleScreen() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [orgs, setOrgs] = useState([]);

  // Create Org state
  const [orgName, setOrgName] = useState('');
  const [orgDesc, setOrgDesc] = useState('');
  const [orgEmail, setOrgEmail] = useState('');

  // Assign Role state
  const [targetEmail, setTargetEmail] = useState('');
  const [selectedOrgId, setSelectedOrgId] = useState(null);
  const [positionTitle, setPositionTitle] = useState('President');

  const notify = (msg) =>
    Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Admin Console', msg);

  useEffect(() => {
    verifyAndLoad();
  }, []);

  const verifyAndLoad = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: me } = await supabase
      .from('users')
      .select('role')
      .eq('email', user?.email)
      .single();

    if (me?.role !== 'admin') {
      router.replace('/dashboard');
      return;
    }

    const [usersRes, orgsRes] = await Promise.all([
      supabase.from('users').select('user_id, first_name, last_name, email, role').order('user_id'),
      supabase.from('organizations').select('organization_id, name').order('name'),
    ]);

    setUsers(usersRes.data || []);
    setOrgs(orgsRes.data || []);
    if (orgsRes.data?.length > 0) setSelectedOrgId(orgsRes.data.organization_id);
    setLoading(false);
  };

  const toggleUserAdmin = async (u) => {
    const nextRole = u.role === 'admin' ? 'student' : 'admin';
    await supabase.from('users').update({ role: nextRole }).eq('user_id', u.user_id);
    notify(`${u.first_name} is now ${nextRole}.`);
    verifyAndLoad();
  };

  const handleCreateOrg = async () => {
    if (!orgName.trim()) return notify('Organization name is required.');
    const { error } = await supabase.from('organizations').insert({
      name: orgName.trim(),
      description: orgDesc.trim(),
      contact_email: orgEmail.trim(),
    });
    if (error) return notify(error.message);
    setOrgName('');
    setOrgDesc('');
    setOrgEmail('');
    notify('Organization created!');
    verifyAndLoad();
  };

  const handleAssignOfficer = async () => {
    const matchedUser = users.find(
      (u) => u.email.toLowerCase() === targetEmail.trim().toLowerCase()
    );
    if (!matchedUser) return notify('No user found with that email.');
    if (!selectedOrgId) return notify('Select an organization first.');

    const { data: existing } = await supabase
      .from('memberships')
      .select('membership_id')
      .eq('user_id', matchedUser.user_id)
      .eq('organization_id', selectedOrgId)
      .maybeSingle();

    if (existing) {
      await supabase
        .from('memberships')
        .update({ position: positionTitle.trim() || 'President', status: 'approved' })
        .eq('membership_id', existing.membership_id);
    } else {
      await supabase.from('memberships').insert({
        user_id: matchedUser.user_id,
        organization_id: selectedOrgId,
        position: positionTitle.trim() || 'President',
        status: 'approved',
      });
    }

    notify(`Assigned ${matchedUser.first_name} as ${positionTitle}!`);
    setTargetEmail('');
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
      <AppHeader title="Admin Console" subtitle="Manage Admins, Clubs & Presidents" />

      <ScrollView contentContainerStyle={styles.content}>
        {/* 1. Create Organization */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>1. Create New Organization</Text>
          <TextInput style={styles.input} placeholder="Organization Name" value={orgName} onChangeText={setOrgName} />
          <TextInput style={styles.input} placeholder="Description" value={orgDesc} onChangeText={setOrgDesc} />
          <TextInput style={styles.input} placeholder="Contact Email" value={orgEmail} onChangeText={setOrgEmail} autoCapitalize="none" />
          <Pressable style={styles.goldBtn} onPress={handleCreateOrg}>
            <Text style={styles.goldBtnText}>Create Organization</Text>
          </Pressable>
        </View>

        {/* 2. Assign President / Officer Role */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>2. Assign Organization President / Officer</Text>
          <TextInput
            style={styles.input}
            placeholder="Student Email (e.g. jane@students.kennesaw.edu)"
            value={targetEmail}
            onChangeText={setTargetEmail}
            autoCapitalize="none"
          />
          <Text style={styles.label}>Select Organization:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
            {orgs.map((o) => (
              <Pressable
                key={o.organization_id}
                style={[styles.chip, selectedOrgId === o.organization_id && styles.activeChip]}
                onPress={() => setSelectedOrgId(o.organization_id)}
              >
                <Text style={[styles.chipText, selectedOrgId === o.organization_id && styles.activeChipText]}>
                  {o.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <Text style={styles.label}>Position Title:</Text>
          <View style={styles.presetRow}>
            {['President', 'Vice President', 'Secretary', 'Treasurer', 'Advisor'].map((roleName) => (
              <Pressable
                key={roleName}
                style={[styles.chip, positionTitle === roleName && styles.activeChip]}
                onPress={() => setPositionTitle(roleName)}
              >
                <Text style={[styles.chipText, positionTitle === roleName && styles.activeChipText]}>
                  {roleName}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={styles.input}
            placeholder="Or type custom position..."
            value={positionTitle}
            onChangeText={setPositionTitle}
          />
          <Pressable style={styles.navyBtn} onPress={handleAssignOfficer}>
            <Text style={styles.navyBtnText}>Assign Role</Text>
          </Pressable>
        </View>

        {/* 3. Manage Multiple Admins */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>3. Manage System Admins ({users.length} Users)</Text>
          {users.map((u) => (
            <View key={u.user_id} style={styles.userRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{u.first_name} {u.last_name}</Text>
                <Text style={styles.userEmail}>{u.email}</Text>
              </View>
              <Pressable
                style={[styles.roleBtn, u.role === 'admin' ? styles.adminActive : styles.studentBtn]}
                onPress={() => toggleUserAdmin(u)}
              >
                <Text style={{ color: u.role === 'admin' ? '#FFF' : '#17233C', fontWeight: '700', fontSize: 12 }}>
                  {u.role === 'admin' ? 'Admin (Revoke)' : 'Make Admin'}
                </Text>
              </Pressable>
            </View>
          ))}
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
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 15, marginBottom: 14, borderWidth: 1, borderColor: '#E5E7EB' },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#17233C', marginBottom: 10 },
  label: { fontSize: 13, fontWeight: '700', color: '#374151', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, paddingHorizontal: 12, height: 42, marginBottom: 10, fontSize: 14 },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#F3F4F6', marginRight: 6 },
  activeChip: { backgroundColor: '#17233C' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#374151' },
  activeChipText: { color: '#FDBB30' },
  goldBtn: { backgroundColor: '#FDBB30', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  goldBtnText: { color: '#17233C', fontWeight: '800', fontSize: 14 },
  navyBtn: { backgroundColor: '#17233C', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  navyBtnText: { color: '#FDBB30', fontWeight: '800', fontSize: 14 },
  userRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  userName: { fontSize: 14, fontWeight: '700', color: '#111827' },
  userEmail: { fontSize: 12, color: '#6B7280' },
  roleBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  adminActive: { backgroundColor: '#E31837' },
  studentBtn: { backgroundColor: '#FDBB30' },
});