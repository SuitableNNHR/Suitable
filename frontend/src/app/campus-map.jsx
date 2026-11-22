
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  FlatList,
  ImageBackground,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const CAMPUS_LOCATIONS = [
  {
    id: "1",
    name: "Student Center",
    category: "Student Services",
    address: "Kennesaw State University, Kennesaw, GA",
    description:
      "Student services, dining, meeting spaces, and campus activities.",
    top: "39%",
    left: "35%",
  },
  {
    id: "2",
    name: "KSU Library",
    category: "Academic",
    address: "Kennesaw State University, Kennesaw, GA",
    description:
      "Library resources, study spaces, computers, and research assistance.",
    top: "22%",
    left: "58%",
  },
  {
    id: "3",
    name: "Recreation and Wellness Center",
    shortName: "RWC",
    category: "Recreation",
    address: "Kennesaw State University, Kennesaw, GA",
    description:
      "Fitness equipment, recreation programs, and wellness resources.",
    top: "57%",
    left: "61%",
  },
  {
    id: "4",
    name: "University Village",
    category: "Housing",
    address: "Kennesaw State University, Kennesaw, GA",
    description:
      "On-campus student housing and residential services.",
    top: "72%",
    left: "12%",
  },
  {
    id: "5",
    name: "East Deck",
    category: "Parking",
    address: "Kennesaw State University, Kennesaw, GA",
    description:
      "Campus parking deck for students, faculty, and visitors.",
    top: "78%",
    left: "67%",
  },
];

export default function CampusMapScreen() {
  const [search, setSearch] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(
    CAMPUS_LOCATIONS[0]
  );

  const filteredLocations = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return [];

    return CAMPUS_LOCATIONS.filter(
      (location) =>
        location.name.toLowerCase().includes(query) ||
        location.category.toLowerCase().includes(query)
    );
  }, [search]);

  const selectLocation = (location) => {
    setSelectedLocation(location);
    setSearch("");
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Campus Map</Text>

        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.input}
            placeholder="Find buildings, parking, dining..."
            placeholderTextColor="#777777"
            value={search}
            onChangeText={setSearch}
          />

          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Text style={styles.clearButton}>×</Text>
            </TouchableOpacity>
          )}
        </View>

        {search.length > 0 && (
          <View style={styles.resultsBox}>
            {filteredLocations.length > 0 ? (
              <FlatList
                data={filteredLocations}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.resultItem}
                    onPress={() => selectLocation(item)}
                  >
                    <View>
                      <Text style={styles.resultName}>
                        {item.name}
                      </Text>
                      <Text style={styles.resultCategory}>
                        {item.category}
                      </Text>
                    </View>

                    <Text style={styles.resultArrow}>›</Text>
                  </TouchableOpacity>
                )}
              />
            ) : (
              <Text style={styles.noResults}>
                No campus locations found.
              </Text>
            )}
          </View>
        )}
      </View>

   <ImageBackground
  source={require("../../assets/images/ksu-campus-map.jpg")}
  style={styles.map}
  resizeMode="cover"
    >
      
        <View style={styles.mapHeading}>
          <Text style={styles.mapTitle}>Kennesaw Campus</Text>
          <Text style={styles.prototypeLabel}>
            Campus Map Prototype
          </Text>
        </View>

        {CAMPUS_LOCATIONS.map((location) => {
          const isSelected =
            selectedLocation.id === location.id;

          return (
            <TouchableOpacity
              key={location.id}
              style={[
                styles.location,
                {
                  top: location.top,
                  left: location.left,
                },
                isSelected && styles.selectedLocation,
              ]}
              onPress={() => selectLocation(location)}
            >
              <Text style={styles.locationText}>
                {location.shortName || location.name}
              </Text>
            </TouchableOpacity>
          );
        })}

        <View
          style={[
            styles.pin,
            {
              top: selectedLocation.top,
              left: selectedLocation.left,
            },
          ]}
          pointerEvents="none"
        >
          <Text style={styles.pinText}>●</Text>
        </View>
      </ImageBackground>

      <View style={styles.locationCard}>
        <View style={styles.locationInformation}>
          <Text style={styles.category}>
            {selectedLocation.category}
          </Text>

          <Text style={styles.locationName}>
            {selectedLocation.name}
          </Text>

          <Text style={styles.address}>
            {selectedLocation.address}
          </Text>

          <Text style={styles.description}>
            {selectedLocation.description}
          </Text>
        </View>

        <Text style={styles.arrow}>›</Text>
      </View>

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
    zIndex: 10,
    backgroundColor: "#FFFFFF",
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 12,
  },

  searchBar: {
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F0F2F4",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },

  searchIcon: {
    fontSize: 18,
  },

  input: {
    flex: 1,
    marginHorizontal: 10,
  },

  clearButton: {
    fontSize: 24,
    color: "#666666",
  },

  resultsBox: {
    position: "absolute",
    top: 112,
    left: 16,
    right: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DDDDDD",
    maxHeight: 220,
    zIndex: 20,
    elevation: 5,
  },

  resultItem: {
    padding: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  resultName: {
    fontSize: 14,
    fontWeight: "700",
  },

  resultCategory: {
    fontSize: 11,
    color: "#777777",
    marginTop: 3,
  },

  resultArrow: {
    fontSize: 24,
    color: "#777777",
  },
map: {
  flex: 1,
  width: "100%",
  minHeight: 350,
  position: "relative",
  overflow: "hidden",
  backgroundColor: "#E8ECE5",
},
  mapImage: {
    resizeMode: "cover",
  },

  mapHeading: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "rgba(255,255,255,0.9)",
    padding: 8,
    borderRadius: 6,
  },

  mapTitle: {
    fontWeight: "700",
    color: "#18253D",
  },

  prototypeLabel: {
    fontSize: 10,
    color: "#666666",
    marginTop: 3,
  },

  location: {
    position: "absolute",
    backgroundColor: "#18253D",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 5,
    zIndex: 2,
  },

  selectedLocation: {
    backgroundColor: "#E31837",
  },

  locationText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },

  pin: {
    position: "absolute",
    marginTop: 22,
    marginLeft: 8,
    zIndex: 3,
  },

  pinText: {
    color: "#E31837",
    fontSize: 24,
  },

  locationCard: {
    minHeight: 115,
    paddingHorizontal: 17,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
  },

  locationInformation: {
    flex: 1,
    paddingRight: 10,
  },

  category: {
    fontSize: 10,
    color: "#E31837",
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 3,
  },

  locationName: {
    fontSize: 16,
    fontWeight: "700",
  },

  address: {
    fontSize: 11,
    color: "#666666",
    marginTop: 3,
  },

  description: {
    fontSize: 11,
    color: "#444444",
    marginTop: 5,
    lineHeight: 15,
  },

  arrow: {
    fontSize: 28,
    color: "#555555",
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

  navIcon: {
    fontSize: 21,
  },

  navText: {
    fontSize: 10,
  },
});
