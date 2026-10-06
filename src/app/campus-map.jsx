import { router } from "expo-router";
import { useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function CampusMapScreen() {
  const [search, setSearch] = useState("");

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Campus Map</Text>

        <View style={styles.search}>
          <Text>⌕</Text>

          <TextInput
            style={styles.input}
            placeholder="Find buildings, parking, dining..."
            value={search}
            onChangeText={setSearch}
          />

          <Text>☰</Text>
        </View>
      </View>

      <View style={styles.map}>
        <Text style={styles.mapTitle}>Kennesaw Campus</Text>

        <View style={[styles.location, { top: "25%", right: "15%" }]}>
          <Text style={styles.locationText}>KSU Library</Text>
        </View>

        <View style={[styles.locationRed, { top: "40%", left: "38%" }]}>
          <Text style={styles.locationText}>Student Center</Text>
        </View>

        <View style={styles.pin}>
          <Text style={styles.pinText}>●</Text>
        </View>

        <View style={[styles.location, { top: "58%", right: "12%" }]}>
          <Text style={styles.locationText}>RWC</Text>
        </View>

        <View style={[styles.location, { bottom: "15%", left: "20%" }]}>
          <Text style={styles.locationText}>University Village</Text>
        </View>

        <View style={[styles.location, { bottom: "7%", right: "10%" }]}>
          <Text style={styles.locationText}>East Deck</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.locationCard}>
        <View>
          <Text style={styles.locationName}>Student Center</Text>
          <Text style={styles.address}>
            1000 Chastain Rd, Kennesaw, GA 30144
          </Text>
        </View>

        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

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
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  header: {
    padding: 16,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 12,
  },

  search: {
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F0F2F4",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },

  input: {
    flex: 1,
    marginHorizontal: 10,
    outlineStyle: "none",
  },

  map: {
    flex: 1,
    backgroundColor: "#CBD5C1",
    position: "relative",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#BBBBBB",
  },

  mapTitle: {
    position: "absolute",
    top: 15,
    left: 15,
    fontWeight: "700",
    color: "#56614E",
  },

  location: {
    position: "absolute",
    backgroundColor: "#18253D",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 4,
  },

  locationRed: {
    position: "absolute",
    backgroundColor: "#E31837",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 4,
  },

  locationText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },

  pin: {
    position: "absolute",
    top: "48%",
    left: "48%",
  },

  pinText: {
    color: "#E31837",
    fontSize: 38,
  },

  locationCard: {
    height: 78,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  locationName: {
    fontSize: 15,
    fontWeight: "700",
  },

  address: {
    fontSize: 11,
    color: "#666666",
    marginTop: 4,
  },

  arrow: {
    fontSize: 28,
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

  navIcon: { fontSize: 21 },
  navText: { fontSize: 10 },
});