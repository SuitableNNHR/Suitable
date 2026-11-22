import { router } from "expo-router";
import { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const notifications = [
  {
    id: 1,
    sender: "KSU Student Affairs",
    message: "Could Receive Up to $1,000 Through the Parent & Family Grant Program",
    category: "Announcements",
    date: "9/14/26",
    unread: true,
  },
  {
    id: 2,
    sender: "KSU Student Affairs",
    message: "Required: Complete the RSO Off-Campus Bank Account Compliance Survey",
    category: "Announcements",
    date: "9/9/26",
    unread: true,
  },
  {
    id: 3,
    sender: "KSU Student Affairs",
    message: "POSTPONED: Extreme Student Involvement Fairs (Marietta/Kennesaw)",
    category: "Activities",
    date: "8/27/26",
    unread: true,
  },
  {
    id: 4,
    sender: "KSU Student Affairs",
    message: "Update Your 2026-2027 RSO Officers",
    category: "Organizations",
    date: "8/24/26",
    unread: true,
  },
];

export default function NotificationsScreen() {
  const [selectedTab, setSelectedTab] = useState("All");

  const filteredNotifications =
    selectedTab === "All"
      ? notifications
      : notifications.filter((item) => item.category === selectedTab);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
      </View>

      <View style={styles.tabs}>
        {["All", "Announcements", "Activities", "Organizations"].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              selectedTab === tab && styles.activeTab,
            ]}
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

      <ScrollView style={styles.content}>
        {filteredNotifications.map((item) => (
          <TouchableOpacity key={item.id} style={styles.notificationCard}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>🦉</Text>
            </View>

            <View style={styles.notificationContent}>
              <Text style={styles.sender}>{item.sender}</Text>

              <Text style={styles.message}>{item.message}</Text>

              <Text style={styles.meta}>
                📣 News & Nudges · {item.date}
              </Text>
            </View>

            {item.unread && <View style={styles.unreadDot} />}
          </TouchableOpacity>
        ))}
      </ScrollView>

      <BottomNavigation active="Notifications" />
    </View>
  );
}

function BottomNavigation({ active }) {
  const items = [
    { label: "Home", icon: "⌂", route: "/" },
    { label: "Activities", icon: "☷", route: "/" },
    { label: "QR", icon: "▦", route: "/" },
    { label: "Notifications", icon: "♧", route: "/notifications" },
    { label: "Profile", icon: "♙", route: "/profile" },
  ];

  return (
    <View style={styles.bottomNav}>
      {items.map((item) => (
        <TouchableOpacity
          key={item.label}
          style={styles.navItem}
          onPress={() => router.push(item.route)}
        >
          <Text
            style={[
              styles.navIcon,
              active === item.label && styles.activeNav,
            ]}
          >
            {item.icon}
          </Text>

          <Text
            style={[
              styles.navText,
              active === item.label && styles.activeNav,
            ]}
          >
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F7F7F7",
  },

  header: {
    backgroundColor: "#FFFFFF",
    paddingTop: 18,
    paddingHorizontal: 18,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },

  headerTitle: {
    fontSize: 25,
    fontWeight: "700",
    color: "#111111",
  },

  tabs: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#DDDDDD",
  },

  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
  },

  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: "#E31837",
  },

  tabText: {
    fontSize: 12,
    color: "#444444",
  },

  activeTabText: {
    color: "#E31837",
    fontWeight: "700",
  },

  content: {
    flex: 1,
  },

  notificationCard: {
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E7E7E7",
    alignItems: "center",
  },

  logoBox: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#E31837",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  logoText: {
    fontSize: 25,
  },

  notificationContent: {
    flex: 1,
  },

  sender: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 3,
  },

  message: {
    fontSize: 13,
    lineHeight: 18,
    color: "#333333",
  },

  meta: {
    fontSize: 11,
    color: "#1674D1",
    marginTop: 4,
  },

  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#1683FF",
    marginLeft: 8,
  },

  bottomNav: {
    height: 68,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#DDDDDD",
    flexDirection: "row",
    alignItems: "center",
  },

  navItem: {
    flex: 1,
    alignItems: "center",
  },

  navIcon: {
    fontSize: 21,
    color: "#555555",
  },

  navText: {
    fontSize: 10,
    color: "#555555",
    marginTop: 2,
  },

  activeNav: {
    color: "#E31837",
    fontWeight: "700",
  },
});