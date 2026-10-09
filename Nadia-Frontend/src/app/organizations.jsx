import { router } from "expo-router";
import { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const organizations = [
  {
    id: 1,
    name: "ACM Student Chapter",
    category: "Academic",
    members: 245,
    initials: "ACM",
  },
  {
    id: 2,
    name: "Cinema Society",
    category: "Arts & Culture",
    members: 120,
    initials: "CS",
  },
  {
    id: 3,
    name: "Student Government Association",
    category: "Leadership",
    members: 310,
    initials: "SGA",
  },
  {
    id: 4,
    name: "OwlFit",
    category: "Health & Wellness",
    members: 500,
    initials: "OF",
  },
];

export default function OrganizationsScreen() {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("All");

  const results = organizations.filter((org) =>
    org.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Organizations</Text>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.input}
            placeholder="Search clubs, organizations..."
            value={search}
            onChangeText={setSearch}
          />

          <Text style={styles.filter}>☰</Text>
        </View>
      </View>

      <View style={styles.tabs}>
        {["All", "My Organizations", "Favorites"].map((item) => (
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

      <ScrollView style={styles.content}>
        {results.map((org) => (
          <TouchableOpacity
            key={org.id}
            style={styles.orgCard}
            onPress={() => router.push("/organization-profile")}
          >
            <View style={styles.orgLogo}>
              <Text style={styles.orgInitials}>{org.initials}</Text>
            </View>

            <View style={styles.orgInfo}>
              <Text style={styles.orgName}>{org.name}</Text>

              <View style={styles.detailsRow}>
                <Text style={styles.category}>{org.category}</Text>
                <Text style={styles.members}>▣ {org.members} members</Text>
              </View>
            </View>

            <Text style={styles.bookmark}>♡</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <BottomNavigation />
    </View>
  );
}

function BottomNavigation() {
  return (
    <View style={styles.bottomNav}>
      <Nav label="Home" icon="⌂" route="/" />
      <Nav label="Activities" icon="☷" route="/" />
      <Nav label="QR" icon="▦" route="/" />
      <Nav label="Notifications" icon="♧" route="/notifications" />
      <Nav label="Profile" icon="♙" route="/profile" />
    </View>
  );
}

function Nav({ label, icon, route }) {
  return (
    <TouchableOpacity
      style={styles.navItem}
      onPress={() => router.push(route)}
    >
      <Text style={styles.navIcon}>{icon}</Text>
      <Text style={styles.navText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F6F6F6",
  },

  header: {
    backgroundColor: "#FFFFFF",
    padding: 18,
  },

  title: {
    fontSize: 25,
    fontWeight: "700",
    marginBottom: 15,
  },

  searchBox: {
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F0F2F4",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },

  searchIcon: {
    fontSize: 20,
  },

  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    outlineStyle: "none",
  },

  filter: {
    fontSize: 18,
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
    paddingVertical: 13,
  },

  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: "#E31837",
  },

  tabText: {
    fontSize: 12,
  },

  activeTabText: {
    color: "#E31837",
    fontWeight: "700",
  },

  content: {
    flex: 1,
  },

  orgCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    padding: 14,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E6E6E6",
  },

  orgLogo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#17233C",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  orgInitials: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },

  orgInfo: {
    flex: 1,
  },

  orgName: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 7,
  },

  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  category: {
    backgroundColor: "#EEF1F4",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    fontSize: 10,
    marginRight: 10,
  },

  members: {
    fontSize: 10,
    color: "#666666",
  },

  bookmark: {
    fontSize: 25,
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
  },
});