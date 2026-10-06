import { router } from "expo-router";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function StudentProfileScreen() {
  const menuItems = [
    {
      icon: "♙",
      title: "My Organizations",
      action: () => router.push("/organizations"),
    },
    {
      icon: "♡",
      title: "Saved Activities",
      action: () => {},
    },
    {
      icon: "▣",
      title: "My Schedule",
      action: () => {},
    },
    {
      icon: "⚙",
      title: "Account Settings",
      action: () => {},
    },
    {
      icon: "ⓘ",
      title: "Help & Support",
      action: () => {},
    },
  ];

  const signOut = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Sign Out", style: "destructive" },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.title}>Student Profile</Text>
          <Text style={styles.settings}>⚙</Text>
        </View>

        <View style={styles.student}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>NA</Text>
          </View>

          <View>
            <Text style={styles.name}>Nadia Akpalu</Text>
            <Text style={styles.school}>Kennesaw State University</Text>
            <Text style={styles.major}>Computer Science</Text>
          </View>
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>1</Text>
            <Text style={styles.statLabel}>Level</Text>
          </View>

          <View style={styles.stat}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Achievements</Text>
          </View>

          <View style={styles.stat}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Total Points</Text>
          </View>
        </View>

        <View style={styles.menu}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.title}
              style={styles.menuItem}
              onPress={item.action}
            >
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.signOut} onPress={signOut}>
            <Text style={styles.signOutIcon}>⇥</Text>
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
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
          <Text
            style={[
              styles.navIcon,
              label === "Profile" && styles.activeNav,
            ]}
          >
            {icon}
          </Text>

          <Text
            style={[
              styles.navText,
              label === "Profile" && styles.activeNav,
            ]}
          >
            {label}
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
    padding: 18,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  title: {
    fontSize: 25,
    fontWeight: "700",
  },

  settings: {
    fontSize: 23,
  },

  student: {
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingBottom: 18,
  },

  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#999999",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },

  avatarText: {
    color: "#FFFFFF",
    fontSize: 22,
  },

  name: {
    fontSize: 18,
    fontWeight: "700",
  },

  school: {
    fontSize: 12,
    color: "#555555",
    marginTop: 4,
  },

  major: {
    fontSize: 12,
    color: "#555555",
    marginTop: 2,
  },

  stats: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E5E5E5",
  },

  stat: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRightWidth: 1,
    borderRightColor: "#EEEEEE",
  },

  statNumber: {
    color: "#E31837",
    fontSize: 19,
    fontWeight: "700",
  },

  statLabel: {
    fontSize: 10,
    marginTop: 3,
  },

  menu: {
    marginTop: 12,
    backgroundColor: "#FFFFFF",
  },

  menuItem: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },

  menuIcon: {
    width: 30,
    fontSize: 18,
  },

  menuTitle: {
    flex: 1,
    fontSize: 14,
  },

  chevron: {
    fontSize: 24,
    color: "#777777",
  },

  signOut: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
  },

  signOutIcon: {
    width: 30,
    color: "#E31837",
    fontSize: 20,
  },

  signOutText: {
    color: "#E31837",
    fontSize: 14,
    fontWeight: "600",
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

  activeNav: {
    color: "#E31837",
    fontWeight: "700",
  },
});