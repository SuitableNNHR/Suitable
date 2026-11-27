// Add imports
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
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

function getInitials(name = '') {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words.slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w)
    .join('')
    .toUpperCase();
}

function OrganizationsScreen() {
  const [loading, setLoading] = useState(true);
  const [organizations, setOrganizations] = useState([]);
  const [myOrgIds, setMyOrgIds] = useState([]);
  const [dbUserId, setDbUserId] = useState(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('All');

  useEffect(() => {
    loadOrganizations();
  }, []);

  const loadOrganizations = async () => {
    setLoading(true);

    // 1. Fetch all organizations + live member count from memberships
    const { data: orgsData } = await supabase
      .from('organizations')
      .select('organization_id, name, description, contact_email, memberships(count)')
      .order('name', { ascending: true });

    setOrganizations(orgsData || []);

    // 2. Get current user's integer user_id and their memberships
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

        const { data: memberRows } = await supabase
          .from('memberships')
          .select('organization_id')
          .eq('user_id', userRow.user_id);

        setMyOrgIds((memberRows || []).map((m) => m.organization_id));
      }
    }

    setLoading(false);
  };

  const toggleMembership = async (orgId) => {
    if (!dbUserId) return;

    const isMember = myOrgIds.includes(orgId);

    if (isMember) {
      setMyOrgIds((prev) => prev.filter((id) => id !== orgId));
      await supabase
        .from('memberships')
        .delete()
        .eq('user_id', dbUserId)
        .eq('organization_id', orgId);
    } else {
      setMyOrgIds((prev) => [...prev, orgId]);
      await supabase.from('memberships').insert({
        user_id: dbUserId,
        organization_id: orgId,
        position: 'Member',
      });
    }

    // Refresh counts
    const { data: refreshed } = await supabase
      .from('organizations')
      .select('organization_id, name, description, contact_email, memberships(count)')
      .order('name', { ascending: true });

    if (refreshed) setOrganizations(refreshed);
  };

  const filteredOrgs = organizations.filter((org) => {
    const matchesSearch =
      org.name?.toLowerCase().includes(search.toLowerCase()) ||
      org.description?.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (tab === 'My Organizations') {
      return myOrgIds.includes(org.organization_id);
    }
    return true;
  });

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      {/* Header + Search */}
      <View style={styles.header}>
        <Text style={styles.title}>Organizations</Text>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#6B7280" />
          <TextInput
            style={styles.input}
            placeholder="Search clubs, organizations..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {['All', 'My Organizations'].map((item) => (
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

      {/* Organization List */}
      <ScrollView style={styles.content}>
        {filteredOrgs.length === 0 ? (
          <Text style={styles.emptyText}>
            {tab === 'My Organizations'
              ? 'You have not joined any organizations yet.'
              : 'No organizations found.'}
          </Text>
        ) : (
          filteredOrgs.map((org) => {
            const isMember = myOrgIds.includes(org.organization_id);
            const memberCount = org?.memberships?.count ?? 0;

            return (
              <TouchableOpacity
                key={org.organization_id}
                style={styles.orgCard}
                onPress={() =>
                  router.push({
                    pathname: '/organization-profile',
                    params: { id: org.organization_id },
                  })
                }
              >
                <View style={styles.orgLogo}>
                  <Text style={styles.orgInitials}>
                    {getInitials(org.name)}
                  </Text>
                </View>

                <View style={styles.orgInfo}>
                  <Text style={styles.orgName}>{org.name}</Text>

                  {org.description ? (
                    <Text style={styles.orgDesc} numberOfLines={1}>
                      {org.description}
                    </Text>
                  ) : null}

                  <View style={styles.detailsRow}>
                    <Ionicons name="people-outline" size={13} color="#666666" />
                    <Text style={styles.members}>
                      {' '}
                      {memberCount} {memberCount === 1 ? 'member' : 'members'}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.joinBtn, isMember && styles.joinedBtn]}
                  onPress={() => toggleMembership(org.organization_id)}
                >
                  <Text
                    style={[
                      styles.joinBtnText,
                      isMember && styles.joinedBtnText,
                    ]}
                  >
                    {isMember ? 'Joined' : 'Join'}
                  </Text>
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F6F6',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 18,
  },
  title: {
    fontSize: 25,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 15,
  },
  searchBox: {
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F0F2F4',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#111827',
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : {}),
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 13,
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#E31837',
  },
  tabText: {
    fontSize: 13,
    color: '#4B5563',
  },
  activeTabText: {
    color: '#E31837',
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 28,
    color: '#6B7280',
    fontSize: 14,
  },
  orgCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 14,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E6E6',
  },
  orgLogo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#17233C',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  orgInitials: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  orgInfo: {
    flex: 1,
    paddingRight: 8,
  },
  orgName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 3,
  },
  orgDesc: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 5,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  members: {
    fontSize: 11,
    color: '#666666',
  },
  joinBtn: {
    backgroundColor: '#FDBB30',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
  },
  joinedBtn: {
    backgroundColor: '#E5E7EB',
  },
  joinBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
  },
  joinedBtnText: {
    color: '#374151',
  },
});

export default OrganizationsScreen;
