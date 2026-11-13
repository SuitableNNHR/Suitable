// Add imports
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import BottomNavigation from "../components/BottomNavigation";
import { supabase } from "../services/supabase";
import { Ionicons } from "@expo/vector-icons";
export default function DashboardPageScreen ({ navigation }) {
  <View style={{ flex: 1 }}>
  const [events, setEvents] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  useEffect(() => {
	fetchDashboardData();
  }, []);
  const fetchDashboardData = async () => {
	const { data: upcoming } = await supabase
  	.from("activities")
  	.select("")
  	.gte("event_date", new Date().toISOString())
  	.order("event_date", { ascending: true })
  	.limit(5);
	const { data: orgs } = await supabase
  	.from("organizations")
  	.select("")
  	.limit(5);
	setEvents(upcoming || []);
	setOrganizations(orgs || []);
  };

  return (
	<ScrollView style={styles.container}>
  	<Text style={styles.title}>Dashboard</Text>
  	{/ Achievements /}
  	<View style={styles.card}>
    	<Text style={styles.sectionTitle}>Achievements</Text>
    	<Text>🎯 50 Event Attendances</Text>
  	</View>
  	{/ Organizations /}
  	<View style={styles.card}>
    	<Text style={styles.sectionTitle}>My Organizations</Text>
    	{organizations.map((org) => (
      	<TouchableOpacity
        	key={org.id}
        	onPress={() =>
          	navigation.navigate("OrganizationDetails", {
            	organizationId: org.id,
          	})
        	}
      	>
        	<Text style={styles.link}>{org.name}</Text>
      	</TouchableOpacity>
    	))}
  	</View>
  	{/ Favorite Organizations /}
  	<View style={styles.card}>
    	<Text style={styles.sectionTitle}>Pinned Organizations</Text>
    	<Text>Association for Computing Machinery</Text>
    	<Text>Cyber Owls</Text>
  	</View>
  	{/ Upcoming Activities /}
  	<View style={styles.card}>
    	<Text style={styles.sectionTitle}>Upcoming Activities</Text>
    	{events.map((event) => (
      	<TouchableOpacity
        	key={event.id}
        	onPress={() =>
          	navigation.navigate("ActivityDetails", {
            	activityId: event.id,
          	})
        	}
      	>
        	<Text style={styles.link}>
          	{event.title} -{" "}
          	{new Date(event.event_date).toLocaleDateString()}
        	</Text>
      	</TouchableOpacity>
    	))}
  	</View>
  	{/ Notifications /}
  	<View style={styles.card}>
    	<Text style={styles.sectionTitle}>Announcements</Text>
    	<Text>Registration opens next week.</Text>
  	</View>
  	{/ Quick Actions */}
  	<View style={styles.card}>
    	<Text style={styles.sectionTitle}>Quick Actions</Text>
    	<View style={styles.actions}>
      	<TouchableOpacity
        	style={styles.actionBtn}
        	onPress={() => navigation.navigate("Activities")}
      	>
        	<Ionicons name="calendar" size={24} />
        	<Text>Events</Text>
      	</TouchableOpacity>
      	<TouchableOpacity
        	style={styles.actionBtn}
        	onPress={() => navigation.navigate("QRScanner")}
      	>
        	<Ionicons name="qr-code" size={24} />
        	<Text>Scan QR</Text>
      	</TouchableOpacity>
    	</View>
  	</View>
	</ScrollView>
	<BottomNavigation />
  </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  title: {
	fontSize: 26,
	fontWeight: "700",
	margin: 15,
  },
  card: {
	backgroundColor: "#f5f5f5",
	margin: 10,
	padding: 15,
	borderRadius: 10,
  },
  sectionTitle: {
	fontSize: 18,
	fontWeight: "700",
	marginBottom: 10,
  },
  link: {
	color: "#007AFF",
	marginVertical: 3,
  },
  actions: {
	flexDirection: "row",
	justifyContent: "space-around",
  },
  actionBtn: {
	alignItems: "center",
  },
});
