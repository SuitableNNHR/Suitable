// app/logout.jsx
// Add imports
import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { supabase } from "../lib/supabase";
export default function Logout() {
  useEffect(() => {
	handleLogout();
  }, []);
  const handleLogout = async () => {
	await supabase.auth.signOut();
	router.replace("/login");
  };
  return (
	<View
  	style={{
    	flex: 1,
    	justifyContent: "center",
    	alignItems: "center",
  	}}
	>
  	<ActivityIndicator size="large" />
	</View>
  );
}
