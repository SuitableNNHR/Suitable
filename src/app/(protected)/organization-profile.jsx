// fix indentation and syntax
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
import AppHeader from '../../components/AppHeader';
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
  const orgId = Number(id);

  const [loading, setLoading] = useState(true);
  const [org, setOrg] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [orgEvents, setOrgEvents] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [tab, setTab] = useState('About');

  // Officer Panel states
  const [showOfficerPanel, setShowOfficerPanel] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editEmail, setEditEmail] = useState('');

  // Announcement + up to 5 media/resource links
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [mediaInputs, setMediaInputs] = useState(['']);

  // Custom role input per member
  const [customRoles, setCustomRoles] = useState({});

  const notify = (msg) =>
    Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Organization', msg);

  useEffect(() => {
    if (orgId) loadAll();
  }, [orgId]);

  const loadAll = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: userRow } = await supabase
      .from('users')
      .select('user_id, first_name, last_name, email, role')
      .eq('email', user?.email)
      .single();

    setCurrentUser(userRow || null);

    const today = new Date().toISOString().split('T');
    const [orgRes, memRes, evRes, updRes] = await Promise.all([
      supabase.from('organizations').select('*').eq('organization_id', orgId).single(),
      supabase
        .from('memberships')
        .select('membership_id, user_id, position, status, users(first_name, last_name, email)')
        .eq('organization_id', orgId)
        .order('membership_id', { ascending: true }),
      supabase
        .from('events')
        .select('event_id, event_name, event_date, event_time, location')
        .eq('organization_id', orgId)
        .gte('event_date', today)
        .order('event_date', { ascending: true }),
      supabase
        .from('organization_updates')
        .select('update_id, title, content, media_urls, created_at')
        .eq('organization_id', orgId)
        .order('created_at', { ascending: false }),
    ]);

    if (orgRes.data) {
      setOrg(orgRes.data);
      setEditName(orgRes.data.name || '');
      setEditDesc(orgRes.data.description || '');
      setEditEmail(orgRes.data.contact_email || '');
    }
    setMemberships(memRes.data || []);
    setOrgEvents(evRes.data || []);
    setUpdates(updRes.data || []);
    setLoading(false);
  };

  const myMembership = memberships.find((m) => m.user_id === currentUser?.user_id);
  const isOfficerOrAdmin =
    currentUser?.role === 'admin' ||
    (myMembership?.status === 'approved' && myMembership?.position !== 'Member');

  const approvedMembers = memberships.filter((m) => m.status === 'approved');
  const pendingRequests = memberships.filter((m) => m.status === 'pending');

  // Student: Request Membership / Leave
  const handleMembershipAction = async () => {
    if (!currentUser) return;
    if (myMembership) {
      await supabase.from('memberships').delete().eq('membership_id', myMembership.membership_id);
      notify(myMembership.status === 'pending' ? 'Request cancelled.' : 'You left the organization.');
    } else {
      await supabase.from('memberships').insert({
        user_id: currentUser.user_id,
        organization_id: orgId,
        position: 'Member',
        status: 'pending',
      });
      notify('Membership request sent to organization officers!');
    }
    loadAll();
  };

  // Officer: Save Organization Info
  const handleSaveOrgInfo = async () => {
    if (!editName.trim()) return notify('Organization name cannot be empty.');
    const { error } = await supabase
      .from('organizations')
      .update({
        name: editName.trim(),
        description: editDesc.trim(),
        contact_email: editEmail.trim(),
      })
      .eq('organization_id', orgId);

    if (error) return notify(error.message);
    notify('Organization details updated!');
    loadAll();
  };

  // Officer: Add media field (Max 5)
  const addMediaField = () => {
    if (mediaInputs.length >= 5) return notify('Maximum 5 media/resource links allowed.');
    setMediaInputs([...mediaInputs, '']);
  };

  const updateMediaField = (idx, val) => {
    const copy = [...mediaInputs];
    copy[idx] = val;
    setMediaInputs(copy);
  };

  const removeMediaField = (idx) => {
    const copy = mediaInputs.filter((_, i) => i !== idx);
    setMediaInputs(copy.length ? copy : ['']);
  };

  // Officer: Publish Announcement / Update
  const handlePublishUpdate = async () => {
    if (!postTitle.trim() || !postContent.trim()) {
      return notify('Enter both an announcement title and message.');
    }
    const cleanMedia = mediaInputs.map((u) => u.trim()).filter(Boolean).slice(0, 5);

    const { error } = await supabase.from('organization_updates').insert({
      organization_id: orgId,
      author_user_id: currentUser.user_id,
      title: postTitle.trim(),
      content: postContent.trim(),
      media_urls: cleanMedia,
    });

    if (error) return notify(error.message);
    setPostTitle('');
    setPostContent('');
    setMediaInputs(['']);
    notify('Announcement published!');
    loadAll();
  };

  // Officer: Approve / Decline / Assign Position
  const handleApproveMember = async (membershipId) => {
    await supabase.from('memberships').update({ status: 'approved' }).eq('membership_id', membershipId);
    loadAll();
  };

  const handleRemoveMember = async (membershipId) => {
    await supabase.from('memberships').delete().eq('membership_id', membershipId);
    loadAll();
  };

  const handleAssignPosition = async (membershipId, newPosition) => {
    if (!newPosition?.trim()) return;
    await supabase
      .from('memberships')
      .update({ position: newPosition.trim(), status: 'approved' })
      .eq('membership_id', membershipId);
    notify(`Updated position to ${newPosition.trim()}.`);
    loadAll();
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }

  if (!org) return null;

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader
        title="Organization Profile"
        subtitle={isOfficerOrAdmin ? `Officer Access (${myMembership?.position || 'Admin'})` : 'Student View'}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Banner */}
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{org.name}</Text>
        </View>

        {/* Logo + Header Info */}
        <View style={styles.profileSection}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>{getInitials(org.name)}</Text>
          </View>
          <View style={styles.nameArea}>
            <Text style={styles.name}>{org.name}</Text>
            <Text style={styles.tagline}>
              {approvedMembers.length} Members
              {myMembership ? ` • Your Status: ${myMembership.position} (${myMembership.status})` : ''}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttons}>
          <TouchableOpacity
            style={[
              styles.joinButton,
              myMembership?.status === 'approved' && styles.leaveButton,
              myMembership?.status === 'pending' && styles.pendingButton,
            ]}
            onPress={handleMembershipAction}
          >
            <Text
              style={[
                styles.joinText,
                myMembership?.status === 'approved' && styles.leaveText,
              ]}
            >
              {!myMembership
                ? 'Request Membership'
                : myMembership.status === 'pending'
                ? 'Pending Approval (Tap to Cancel)'
                : 'Leave Organization'}
            </Text>
          </TouchableOpacity>

          {isOfficerOrAdmin && (
            <TouchableOpacity
              style={styles.officerToggleBtn}
              onPress={() => setShowOfficerPanel(!showOfficerPanel)}
            >
              <Ionicons name="settings-outline" size={18} color="#FDBB30" />
              <Text style={styles.officerToggleText}>
                {showOfficerPanel ? 'Hide Officer Management Panel' : 'Open Officer Management Panel'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* INLINE OFFICER MANAGEMENT PANEL */}
        {isOfficerOrAdmin && showOfficerPanel && (
          <View style={styles.officerPanel}>
            <Text style={styles.panelHeader}>Officer Management Panel</Text>

            {/* Quick Create Org Event */}
            <Pressable
              style={styles.createEventBtn}
              onPress={() => router.push({ pathname: '/eventform', params: { orgId } })}
            >
              <Ionicons name="add-circle" size={20} color="#17233C" />
              <Text style={{ color: '#17233C', fontWeight: '700', marginLeft: 6 }}>
                Create Organization Event
              </Text>
            </Pressable>

            {/* A. Edit Organization Info */}
            <TextInput
              style={[styles.input, { height: 75, textAlignVertical: 'top', paddingTop: 8 }]}
              value={editDesc}
              onChangeText={setEditDesc}
              placeholder="Organization Description"
              multiline
            />

            {/* B. Post Announcement + Up to 5 Media/Resources */}
            {mediaInputs.map((urlVal, idx) => (
              <View key={idx} style={styles.mediaRow}>
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  value={urlVal}
                  onChangeText={(t) => updateMediaField(idx, t)}
                  placeholder={`Media / Resource URL #${idx + 1} (image, flyer, form)`}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => removeMediaField(idx)} style={styles.removeMediaBtn}>
                  <Ionicons name="trash-outline" size={18} color="#B91C1C" />
                </TouchableOpacity>
              </View>
            ))}
            {mediaInputs.length < 5 && (
              <TouchableOpacity onPress={addMediaField} style={styles.addMediaBtn}>
                <Text style={styles.addMediaText}>+ Add Media / Resource URL</Text>
              </TouchableOpacity>
            )}

            {/* C. Review Pending Membership Requests */}
            {pendingRequests.length === 0 ? (
              <Text style={styles.mutedText}>No pending membership requests.</Text>
            ) : (
              pendingRequests.map((req) => (
                <View key={req.membership_id} style={styles.memberCard}>
                  <Text style={styles.memberName}>
                    {req.full_name || req.email || 'Pending Member'}
                  </Text>
                  <View style={styles.memberActionRow}>
                    <Pressable
                      style={styles.approveBtn}
                      onPress={() => handleApproveMember(req.membership_id)}
                    >
                      <Text style={styles.approveText}>Approve</Text>
                    </Pressable>
                    <Pressable
                      style={styles.declineBtn}
                      onPress={() => handleRemoveMember(req.membership_id)}
                    >
                      <Text style={styles.declineText}>Decline</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}

            {/* D. Manage Members & Assign Positions */}
            {approvedMembers.map((mem) => (
              <View key={mem.membership_id} style={styles.memberCard}>
                <Text style={styles.memberName}>
                  {mem.full_name || mem.email || 'Member'} ({mem.position || 'Member'})
                </Text>

                {/* Preset Role Chips */}
                <View style={styles.presetRoleRow}>
                  {['President', 'Vice President', 'Secretary', 'Member', 'Advisor'].map((pos) => (
                    <Pressable
                      key={pos}
                      style={[styles.roleChip, mem.position === pos && styles.activeRoleChip]}
                      onPress={() => handleAssignPosition(mem.membership_id, pos)}
                    >
                      <Text style={[styles.roleChipText, mem.position === pos && styles.activeRoleChipText]}>
                        {pos}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {/* Custom Role Input + Set Button */}
                <View style={styles.customRoleRow}>
                  <TextInput
                    style={[styles.input, { flex: 1, marginBottom: 0, height: 38 }]}
                    placeholder="Custom role (e.g. Event Chair)"
                    value={customRoles[mem.membership_id] || ''}
                    onChangeText={(txt) =>
                      setCustomRoles((prev) => ({ ...prev, [mem.membership_id]: txt }))
                    }
                  />
                  <Pressable
                    style={styles.setRoleBtn}
                    onPress={() =>
                      handleAssignPosition(mem.membership_id, customRoles[mem.membership_id])
                    }
                  >
                    <Text style={styles.setRoleText}>Set</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Public Tabs */}
        <View style={styles.tabs}>
          {['About', 'Upcoming Events', 'Announcements'].map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.tab, tab === item && styles.activeTab]}
              onPress={() => setTab(item)}
            >
              <Text style={[styles.tabText, tab === item && styles.activeTabText]}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab 1: About */}
        {tab === 'About' && (
          <View style={styles.about}>
            {org.description ? <Text style={styles.description}>{org.description}</Text> : null}
            {org.contact_email ? <Text style={styles.info}>✉️ {org.contact_email}</Text> : null}
          </View>
        )}

        {/* Tab 2: Upcoming Events */}
        {tab === 'Upcoming Events' && (
          <View style={styles.about}>
            {orgEvents.length === 0 ? (
              <Text style={styles.mutedText}>No upcoming events scheduled.</Text>
            ) : (
              orgEvents.map((ev) => (
                <TouchableOpacity
                  key={ev.event_id}
                  style={styles.eventCard}
                  onPress={() =>
                    router.push({ pathname: '/activitydetails', params: { id: ev.event_id } })
                  }
                >
                  <Text style={styles.eventTitle}>{ev.title}</Text>
                  {ev.event_date ? <Text style={styles.eventMeta}>{ev.event_date}</Text> : null}
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        {/* Tab 3: Announcements */}
        {tab === 'Announcements' && (
          <View style={styles.about}>
            {updates.length === 0 ? (
              <Text style={styles.mutedText}>No announcements posted yet.</Text>
            ) : (
              updates.map((u) => (
                <View key={u.id || u.update_id} style={styles.updateCard}>
                  {u.title ? <Text style={styles.updateTitle}>{u.title}</Text> : null}
                  {u.created_at ? <Text style={styles.updateDate}>{u.created_at}</Text> : null}
                  <Text style={styles.description}>{u.content}</Text>

                  {(u.media_urls || []).map((link, i) => (
                    <TouchableOpacity key={i} onPress={() => Linking.openURL(link)}>
                      <Text style={styles.mediaLink}>📎 Resource #{i + 1}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FFFFFF' },
    loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    banner: { height: 100, backgroundColor: '#17233C', justifyContent: 'center', alignItems: 'center', padding: 16 },
    bannerText: { color: '#FDBB30', fontSize: 20, fontWeight: '800', textAlign: 'center' },
    profileSection: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, marginTop: -20 },
    logo: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#FDBB30',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    },
    logoText: { fontSize: 17, fontWeight: '800', color: '#17233C' },
    nameArea: { flex: 1, paddingTop: 22 },
    name: { fontSize: 19, fontWeight: '800', color: '#17233C' },
    tagline: { fontSize: 12, color: '#6B7280', marginTop: 2 },
    buttons: { paddingHorizontal: 18, marginTop: 14, gap: 10 },
    joinButton: { backgroundColor: '#FDBB30', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
    pendingButton: { backgroundColor: '#FEF3C7' },
    leaveButton: { backgroundColor: '#FEE2E2' },
    joinText: { color: '#17233C', fontWeight: '800', fontSize: 14 },
    leaveText: { color: '#B91C1C' },
    officerToggleBtn: {
    flexDirection: 'row',
    backgroundColor: '#17233C',
    paddingVertical: 12,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    },
    officerToggleText: { color: '#FDBB30', fontWeight: '700', fontSize: 14 },
    officerPanel: {
    margin: 16,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#17233C',
    },
    panelHeader: { fontSize: 18, fontWeight: '800', color: '#17233C', marginBottom: 12 },
    panelSubheader: { fontSize: 14, fontWeight: '800', color: '#E31837', marginTop: 16, marginBottom: 8 },
    createEventBtn: {
    flexDirection: 'row',
    backgroundColor: '#FDBB30',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    },
    createEventBtnText: { color: '#17233C', fontWeight: '800', fontSize: 14 },
    input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 8,
    fontSize: 14,
    },
    mediaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    removeMediaBtn: { padding: 8 },
    addMediaBtn: { alignSelf: 'flex-start', marginBottom: 10 },
    addMediaText: { color: '#17233C', fontWeight: '700', fontSize: 13 },
    navyBtn: { backgroundColor: '#17233C', paddingVertical: 11, borderRadius: 8, alignItems: 'center' },
    navyBtnText: { color: '#FDBB30', fontWeight: '700', fontSize: 14 },
    goldBtn: { backgroundColor: '#FDBB30', paddingVertical: 11, borderRadius: 8, alignItems: 'center' },
    goldBtnText: { color: '#17233C', fontWeight: '800', fontSize: 14 },
    mutedText: { fontSize: 13, color: '#6B7280', fontStyle: 'italic' },
    memberCard: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
    },
    memberName: { fontSize: 14, fontWeight: '700', color: '#111827', marginBottom: 8 },
    memberActionRow: { flexDirection: 'row', gap: 8 },
    approveBtn: { backgroundColor: '#15803D', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6 },
    approveText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
    declineBtn: { backgroundColor: '#FEE2E2', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6 },
    declineText: { color: '#B91C1C', fontWeight: '700', fontSize: 12 },
    presetRoleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
    roleChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, backgroundColor: '#F3F4F6' },
    activeRoleChip: { backgroundColor: '#17233C' },
    roleChipText: { fontSize: 11, fontWeight: '600', color: '#374151' },
    activeRoleChipText: { color: '#FDBB30' },
    customRoleRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
    setRoleBtn: { backgroundColor: '#E31837', paddingHorizontal: 14, height: 38, justifyContent: 'center', borderRadius: 8 },
    setRoleText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
    tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#E5E7EB', marginTop: 14 },
    tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
    activeTab: { borderBottomWidth: 3, borderBottomColor: '#E31837' },
    tabText: { fontSize: 13, color: '#6B7280', fontWeight: '600' },
    activeTabText: { color: '#E31837', fontWeight: '700' },
    about: { padding: 18 },
    description: { fontSize: 14, lineHeight: 21, color: '#374151', marginBottom: 12 },
    info: { fontSize: 14, color: '#17233C', marginBottom: 6, fontWeight: '600' },
    eventCard: { backgroundColor: '#F9FAFB', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 8 },
    eventTitle: { fontSize: 15, fontWeight: '700', color: '#17233C' },
    eventMeta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
    updateCard: { backgroundColor: '#FFFBEB', padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#FDE68A', marginBottom: 10 },
    updateTitle: { fontSize: 16, fontWeight: '800', color: '#17233C' },
    updateDate: { fontSize: 11, color: '#6B7280', marginBottom: 6 },
    mediaLink: { color: '#0066CC', fontSize: 13, fontWeight: '600', marginTop: 4 },
});


export default OrganizationProfile;
