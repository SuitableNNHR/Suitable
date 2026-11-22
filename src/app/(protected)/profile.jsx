// Add imports
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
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

function StudentProfileScreen() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [orgCount, setOrgCount] = useState(0);
  const [rsvpCount, setRsvpCount] = useState(0);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) {
      router.replace('/login');
      return;
    }

    const { data: userRow } = await supabase
      .from('users')
      .select('user_id, first_name, last_name, email, role')
      .eq('email', user.email)
      .single();

    if (userRow) {
      setProfile(userRow);

      const [memRes, rsvpRes] = await Promise.all([
        supabase
          .from('memberships')
          .select('membership_id', { count: 'exact', head: true })
          .eq('user_id', userRow.user_id),

        supabase
          .from('rsvps')
          .select('rsvp_id', { count: 'exact', head: true })
          .eq('user_id', userRow.user_id)
          .eq('status', 'Going'),
      ]);

      setOrgCount(memRes.count || 0);
      setRsvpCount(rsvpRes.count || 0);
    }

    setLoading(false);
  };

  const executeSignOut = async () => {
    await supabase.auth.signOut();
    router.replace('/login');
  };

  const signOut = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out?')) {
        executeSignOut();
      }
      return;
    }

    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: executeSignOut },
    ]);
  };

  const menuItems = [
    {
      icon: 'people-outline',
      title: 'My Organizations',
      action: () => router.push('/organizations'),
    },
    {
      icon: 'calendar-outline',
      title: 'My Schedule & RSVPs',
      action: () => router.push('/activity'),
    },
    {
      icon: 'notifications-outline',
      title: 'Notifications',
      action: () => router.push('/notifications'),
    },
    {
      icon: 'qr-code-outline',
      title: 'Event QR Check-In',
      action: () => router.push('/qrscanner'),
    },
  ];

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }

  const fullName = profile
    ? `${profile.first_name} ${profile.last_name}`.trim()
    : 'KSU Student';

  const initials = profile
    ? `${profile.first_name?.[0] || ''}${profile.last_name?.[0] || ''}`.toUpperCase()
    : 'KS';

  // Calculate simple engagement points from RSVPs and Memberships
  const totalPoints = rsvpCount * 10 + orgCount * 25;

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Student Profile</Text>
        </View>

        {/* Student Card */}
        <View style={styles.student}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{fullName}</Text>
            <Text style={styles.school}>Kennesaw State University</Text>
            <Text style={styles.major}>
              {profile?.email} • {profile?.role || 'student'}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{orgCount}</Text>
            <Text style={styles.statLabel}>Organizations</Text>
          </View>

          <View style={styles.stat}>
            <Text style={styles.statNumber}>{rsvpCount}</Text>
            <Text style={styles.statLabel}>Events RSVPed</Text>
          </View>

          <View style={styles.stat}>
            <Text style={styles.statNumber}>{totalPoints}</Text>
            <Text style={styles.statLabel}>Total Points</Text>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menu}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.title}
              style={styles.menuItem}
              onPress={item.action}
            >
              <Ionicons name={item.icon} size={20} color="#374151" style={styles.menuIcon} />
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.signOut} onPress={signOut}>
            <Ionicons name="log-out-outline" size={20} color="#DC2626" style={styles.menuIcon} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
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
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 25,
    fontWeight: '700',
    color: '#111827',
  },
  student: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 18,
    marginTop: 10,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FDBB30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  name: {
    fontSize: 19,
    fontWeight: '700',
    color: '#111827',
  },
  school: {
    fontSize: 14,
    color: '#374151',
    marginTop: 2,
  },
  major: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  stats: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginTop: 10,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  menu: {
    backgroundColor: '#FFFFFF',
    marginTop: 12,
    marginBottom: 24,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuIcon: {
    marginRight: 14,
  },
  menuTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  signOutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#DC2626',
  },
});

export default StudentProfileScreen;
