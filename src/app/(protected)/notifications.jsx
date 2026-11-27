// Add imports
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
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../components/AppHeader';
import BottomNavigation from '../../components/BottomNavigation';
import { supabase } from '../../lib/supabase';

function NotificationsScreen() {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [dbUserId, setDbUserId] = useState(null);
  const [selectedTab, setSelectedTab] = useState('All');

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);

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

        const { data: notifRows } = await supabase
          .from('notifications')
          .select(
            'notification_id, title, message, notification_type, is_read, created_at'
          )
          .eq('user_id', userRow.user_id)
          .order('created_at', { ascending: false });

        setNotifications(notifRows || []);
      }
    }

    setLoading(false);
  };

  const markAsRead = async (notificationId) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.notification_id === notificationId ? { ...n, is_read: true } : n
      )
    );

    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('notification_id', notificationId);
  };

  const markAllAsRead = async () => {
    if (!dbUserId) return;

    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));

    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', dbUserId)
      .eq('is_read', false);
  };

  const filteredNotifications = notifications.filter((item) => {
    if (selectedTab === 'All') return true;
    if (selectedTab === 'Unread') return !item.is_read;
    return (
      item.notification_type?.toLowerCase() === selectedTab.toLowerCase()
    );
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
      {/* Header */}
      <AppHeader
        title="Notifications"
        subtitle="Campus Updates & Alerts"
        rightElement={
          notifications.some((n) => !n.is_read) ? (
            <TouchableOpacity onPress={markAllAsRead}>
              <Text style={{ color: '#FDBB30', fontWeight: '700', fontSize: 12 }}>Mark Read</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      {/* Filter Tabs */}
      <View style={styles.tabs}>
        {['All', 'Unread', 'Announcements', 'Activities'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, selectedTab === tab && styles.activeTab]}
            onPress={() => setSelectedTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === tab && styles.activeTabText,
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Notifications List */}
      <ScrollView style={styles.content}>
        {filteredNotifications.length === 0 ? (
          <Text style={styles.emptyText}>No notifications to display.</Text>
        ) : (
          filteredNotifications.map((item) => (
            <TouchableOpacity
              key={item.notification_id}
              style={[
                styles.notificationCard,
                !item.is_read && styles.unreadCard,
              ]}
              onPress={() => markAsRead(item.notification_id)}
            >
              <View style={styles.logoBox}>
                <Ionicons
                  name="notifications"
                  size={20}
                  color="#111827"
                />
              </View>

              <View style={styles.notificationContent}>
                <Text style={styles.sender}>{item.title}</Text>
                <Text style={styles.message}>{item.message}</Text>
                <Text style={styles.meta}>
                  {item.notification_type || 'General'} ·{' '}
                  {item.created_at
                    ? new Date(item.created_at).toLocaleDateString()
                    : ''}
                </Text>
              </View>

              {!item.is_read && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          ))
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
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: '700',
    color: '#111827',
  },
  markAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0066CC',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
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
    fontSize: 12,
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
    marginTop: 32,
    color: '#6B7280',
    fontSize: 14,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    alignItems: 'center',
  },
  unreadCard: {
    backgroundColor: '#FFFBEB',
  },
  logoBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FDBB30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
    paddingRight: 8,
  },
  sender: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 3,
  },
  message: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
    marginBottom: 4,
  },
  meta: {
    fontSize: 11,
    color: '#6B7280',
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E31837',
  },
});

export default NotificationsScreen;