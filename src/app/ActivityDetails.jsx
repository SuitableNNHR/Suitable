// Add imports
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  StyleSheet,
  Alert,
} from "react-native";
import { supabase } from "../services/supabase";
import BottomNavigation from "../components/BottomNavigation";
export default function ActivityDetailsScreen ({ route }) {
  <View style={{ flex: 1 }}>
  const { activityId } = route.params;
  const [activity, setActivity] = useState(null);
  useEffect(() => {
	loadActivity();
  }, []);
  const loadActivity = async () => {
	const { data } = await supabase
  	.from("activities")
  	.select("*")
  	.eq("id", activityId)
  	.single();
	setActivity(data);
  };
  const registerForEvent = async () => {
	const {
  	data: { user },
	} = await supabase.auth.getUser();
	await supabase.from("registrations").insert([
  	{
    	user_id: user.id,
    	activity_id: activity.id,
  	},
	]);
	Alert.alert(
  	"Success",
  	"Registration completed. Confirmation email sent."
	);
  };
  if (!activity) return null;
  return (
	<ScrollView style={styles.container}>
  	<Text style={styles.title}>
    	{activity.title}
  	</Text>
  	<Text style={styles.section}>
    	Organization:
  	</Text>
  	<Text>{activity.organization_name}</Text>
  	<Text style={styles.section}>
    	Date & Time:
  	</Text>
  	<Text>
    	{new Date(
      	activity.event_date
    	).toLocaleString()}
  	</Text>
  	<Text style={styles.section}>
    	Location:
  	</Text>
  	<Text>{activity.location}</Text>
  	<Text style={styles.section}>
    	Description:
  	</Text>
  	<Text>{activity.description}</Text>
  	<Text style={styles.section}>
    	Additional Information:
  	</Text>
  	<Text>
    	{activity.additional_info ||
      	"No additional information available."}
  	</Text>
  	<TouchableOpacity
    	style={styles.registerBtn}
    	onPress={registerForEvent}
  	>
    	<Text style={styles.btnText}>
      	Register
    	</Text>
  	</TouchableOpacity>
  	{activity.registration_link && (
    	<TouchableOpacity
      	style={styles.linkBtn}
      	onPress={() =>
        	Linking.openURL(
          	activity.registration_link
        	)
      	}
    	>
      	<Text style={styles.btnText}>
        	Open Registration Website
      	</Text>
    	</TouchableOpacity>
  	)}
	</ScrollView>
	<BottomNavigation />
  </View>
  );
}
const styles = StyleSheet.create({
  container: {
	flex: 1,
	padding: 15,
  },
  title: {
	fontSize: 26,
	fontWeight: "700",
  },
  section: {
	marginTop: 15,
	fontSize: 18,
	fontWeight: "600",
  },
  registerBtn: {
	backgroundColor: "#0066CC",
	padding: 15,
	marginTop: 20,
	borderRadius: 10,
  },
  linkBtn: {
	backgroundColor: "#28A745",
	padding: 15,
	marginTop: 10,
	borderRadius: 10,
  },
  btnText: {
	color: "#fff",
	textAlign: "center",
	fontWeight: "700",
  },
});
