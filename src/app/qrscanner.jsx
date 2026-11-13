// npx expo install expo-camera
// app/qr-scanner.jsx
// Add imports
/*import { CameraView, useCameraPermissions } from "expo-camera";
import { useState } from "react";
import { View, Text } from "react-native";
import BottomNavigation from "../components/BottomNavigation";
export default function QRScanner() {
  const [permission, requestPermission] =
	useCameraPermissions();
  const [scannedData, setScannedData] = useState("");
  if (!permission) {
	return <View />;
  }
  if (!permission.granted) {
	requestPermission();
	return <Text>Allow Camera Access</Text>;
  }
  const handleScan = ({ data }) => {
	setScannedData(data);
	// Validate QR via Supabase here
  };
  return (
	<View style={{ flex: 1 }}>
  	<CameraView
    	style={{ flex: 1 }}
    	barcodeScannerSettings={{
      	barcodeTypes: ["qr"],
    	}}
    	onBarcodeScanned={handleScan}
  	/>
  	<Text>{scannedData}</Text>
  	<BottomNavigation />
	</View>
  );
}
// Attendance Table
create table attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  activity_id uuid,
  scanned_at timestamptz default now()
);
// When QR scans
await supabase.from("attendance").insert({
  user_id: user.id,
  activity_id: activityId
});
*/