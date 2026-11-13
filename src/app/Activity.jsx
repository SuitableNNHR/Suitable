import React, { useEffect, useState } from "react";
import {
  View,
  TextInput,
  FlatList,
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";
import { supabase } from "../services/supabase";
import { Ionicons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";
export default function ActivitiesScreen ({ navigation }) {
  <View style={{ flex: 1 }}>
  const [activities, setActivities] = useState([]);
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState([]);
  useEffect(() => {
	loadActivities();
  }, []);
  const loadActivities = async () => {
	const { data } = await supabase
  	.from("activities")
  	.select("*")
  	.order("event_date");
	setActivities(data || []);
  };
  const toggleFavorite = async (activityId) => {
	const exists = favorites.includes(activityId);
	if (exists) {
  	setFavorites(favorites.filter((id) => id !== activityId));
	} else {
  	setFavorites([...favorites, activityId]);
	}
  };
  const filteredActivities = activities.filter((activity) =>
	activity.title.toLowerCase().includes(search.toLowerCase())
  );
  return (
	<View style={styles.container}>
  	<TextInput
    	placeholder="Search Activities..."
    	style={styles.search}
    	value={search}
    	onChangeText={setSearch}
  	/>
  	<FlatList
    	data={filteredActivities}
    	keyExtractor={(item) => item.id}
    	renderItem={({ item }) => (
      	<TouchableOpacity
        	style={styles.card}
        	onPress={() =>
          	navigation.navigate("ActivityDetails", {
            	activityId: item.id,
          	})
        	}
      	>
        	<View style={styles.row}>
          	<View style={{ flex: 1 }}>
            	<Text style={styles.title}>{item.title}</Text>
            	<Text>{item.organization_name}</Text>
            	<Text>
              	{new Date(item.event_date).toLocaleDateString()}
            	</Text>
            	<Text>{item.location}</Text>
          	</View>
          	<TouchableOpacity
            	onPress={() => toggleFavorite(item.id)}
          	>
            	<Ionicons
              	name={
                	favorites.includes(item.id)
                  	? "heart"
                  	: "heart-outline"
              	}
              	size={26}
              	color="red"
            	/>
          	</TouchableOpacity>
        	</View>
      	</TouchableOpacity>
    	)}
  	/>
	</View>
	<BottomNavigation />
  </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  search: {
	margin: 10,
	borderWidth: 1,
	borderRadius: 10,
	padding: 10,
  },
  card: {
	margin: 10,
	backgroundColor: "#fff",
	padding: 15,
	borderRadius: 10,
	elevation: 2,
  },
  row: {
	flexDirection: "row",
  },
  title: {
	fontSize: 18,
	fontWeight: "700",
  },
});
