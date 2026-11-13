// components/BottomNavigation.jsx
// Add imports
import { View, TouchableOpacity, Text } from "react-native";
import { router, usePathname } from "expo-router";
export default function BottomNavigation() {
  const pathname = usePathname();
  const Nav = ({ label, icon, route }) => {
	const active = pathname === route;
	return (
  	<TouchableOpacity
    	style={{ alignItems: "center" }}
    	onPress={() => router.push(route)}
  	>
    	<Text
      	style={{
        	fontSize: 24,
        	color: active ? "#FFCC00" : "#FFF",
      	}}
    	>
      	{icon}
    	</Text>
    	<Text
      	style={{
        	color: active ? "#FFCC00" : "#FFF",
        	fontSize: 12,
      	}}
    	>
      	{label}
    	</Text>
  	</TouchableOpacity>
	);
  };
  return (
	<View
  	style={{
    	height: 70,
    	flexDirection: "row",
    	justifyContent: "space-around",
    	alignItems: "center",
    	backgroundColor: "#111827",
  	}}
	>
  	<Nav label="Home" icon="⌂" route="/dashboard" />
  	<Nav label="Activities" icon="☷" route="/activities" />
  	<Nav label="QR" icon="▦" route="/qr-scanner" />
  	<Nav label="Notifications" icon="♧" route="/notifications" />
  	<Nav label="Profile" icon="♙" route="/profile" />
	</View>
  );
}
