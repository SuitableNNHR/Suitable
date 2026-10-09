import { router } from "expo-router";
import { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function OrganizationProfile() {
  const [joined, setJoined] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [tab, setTab] = useState("About");

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.topTitle}>Organization Profile</Text>
        <Text style={styles.menu}>⋮</Text>
      </View>

      <ScrollView>
        <View style={styles.banner}>
          <Text style={styles.bannerText}>ACM Student Chapter</Text>
        </View>

        <View style={styles.profileSection}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>ACM</Text>
          </View>

          <View style={styles.nameArea}>
            <Text style={styles.name}>ACM Student Chapter</Text>
            <Text style={styles.tagline}>
              Advancing Computing, Building Community.
            </Text>
          </View>
        </View>

        <View style={styles.tags}>
          <Text style={styles.tag}>Technology</Text>
          <Text style={styles.tag}>Academic</Text>
          <Text style={styles.tag}>Professional Development</Text>
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.joinButton}
            onPress={() => setJoined(!joined)}
          >
            <Text style={styles.joinText}>
              {joined ? "Leave Organization" : "Join Organization"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={() => setFavorite(!favorite)}
          >
            <Text style={styles.favoriteText}>
              {favorite ? "★ Favorited" : "☆ Favorite"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabs}>
          {["About", "Upcoming Events", "Announcements"].map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.tab, tab === item && styles.activeTab]}
              onPress={() => setTab(item)}
            >
              <Text
                style={[
                  styles.tabText,
                  tab === item && styles.activeTabText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === "About" && (
          <View style={styles.about}>
            <Text style={styles.description}>
              ACM at KSU is a student organization dedicated to computing,
              technology, and professional growth. We organize workshops,
              guest speakers, and networking events for students interested
              in computer science and related fields.
            </Text>

            <Text style={styles.info}>♟ 245 members</Text>
            <Text style={styles.info}>⌂ Kennesaw State University</Text>
            <Text style={styles.info}>✉ acm@ksu.edu</Text>
          </View>
        )}

        {tab === "Upcoming Events" && (
          <View style={styles.about}>
            <Text style={styles.sectionTitle}>Upcoming Events</Text>
            <Text style={styles.description}>
              ACM Coding Workshop — October 8, 2026
            </Text>
          </View>
        )}

        {tab === "Announcements" && (
          <View style={styles.about}>
            <Text style={styles.sectionTitle}>Announcements</Text>
            <Text style={styles.description}>
              Welcome to the ACM Student Chapter. Check back for new
              organization announcements.
            </Text>
          </View>
        )}
      </ScrollView>

      <BottomNavigation />
    </View>
  );
}

function BottomNavigation() {
  return (
    <View style={styles.bottomNav}>
      {[
        ["⌂", "Home", "/"],
        ["☷", "Activities", "/"],
        ["▦", "QR", "/"],
        ["♧", "Notifications", "/notifications"],
        ["♙", "Profile", "/profile"],
      ].map(([icon, label, route]) => (
        <TouchableOpacity
          key={label}
          style={styles.navItem}
          onPress={() => router.push(route)}
        >
          <Text style={styles.navIcon}>{icon}</Text>
          <Text style={styles.navText}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },

  topBar: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#DDDDDD",
  },

  back: { fontSize: 34 },
  topTitle: { fontSize: 18, fontWeight: "700" },
  menu: { fontSize: 26 },

  banner: {
    height: 130,
    backgroundColor: "#D7D7D7",
    alignItems: "center",
    justifyContent: "center",
  },

  bannerText: {
    color: "#555555",
    fontWeight: "600",
  },

  profileSection: {
    flexDirection: "row",
    paddingHorizontal: 18,
    marginTop: -30,
    alignItems: "flex-end",
  },

  logo: {
    width: 75,
    height: 75,
    borderRadius: 38,
    backgroundColor: "#18253D",
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  logoText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },

  nameArea: {
    flex: 1,
    marginLeft: 12,
    paddingBottom: 5,
  },

  name: {
    fontSize: 19,
    fontWeight: "700",
  },

  tagline: {
    color: "#666666",
    fontSize: 11,
    marginTop: 3,
  },

  tags: {
    flexDirection: "row",
    padding: 15,
    flexWrap: "wrap",
  },

  tag: {
    backgroundColor: "#EEF1F4",
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
    marginRight: 6,
    fontSize: 10,
  },

  buttons: {
    flexDirection: "row",
    paddingHorizontal: 15,
    gap: 10,
  },

  joinButton: {
    flex: 1,
    backgroundColor: "#E31837",
    padding: 12,
    borderRadius: 5,
    alignItems: "center",
  },

  joinText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  favoriteButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E31837",
    padding: 12,
    borderRadius: 5,
    alignItems: "center",
  },

  favoriteText: {
    color: "#E31837",
    fontWeight: "600",
  },

  tabs: {
    flexDirection: "row",
    marginTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#DDDDDD",
  },

  tab: {
    flex: 1,
    paddingVertical: 13,
    alignItems: "center",
  },

  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: "#E31837",
  },

  tabText: {
    fontSize: 11,
  },

  activeTabText: {
    color: "#E31837",
    fontWeight: "700",
  },

  about: {
    padding: 18,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
  },

  description: {
    fontSize: 14,
    lineHeight: 21,
    color: "#444444",
    marginBottom: 15,
  },

  info: {
    marginVertical: 4,
    fontSize: 13,
  },

  bottomNav: {
    height: 68,
    borderTopWidth: 1,
    borderTopColor: "#DDDDDD",
    flexDirection: "row",
    alignItems: "center",
  },

  navItem: {
    flex: 1,
    alignItems: "center",
  },

  navIcon: { fontSize: 21, color: "#555555" },
  navText: { fontSize: 10, color: "#555555" },
});