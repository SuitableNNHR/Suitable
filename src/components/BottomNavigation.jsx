// components/BottomNavigation.jsx
// Add imports
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

function BottomNavigation() {
  const pathname = usePathname();

  const NavItem = ({ label, iconName, route }) => {
    const active = pathname === route;
    const color = active ? '#FFCC00' : '#FFFFFF';

    return (
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => {
          if (pathname !== route) {
            router.push(route);
          }
        }}
      >
        <Ionicons name={iconName} size={22} color={color} />
        <Text style={[styles.label, { color }]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.bar}>
      <NavItem label="Home" iconName="home-outline" route="/dashboard" />
      <NavItem label="Activities" iconName="calendar-outline" route="/activity" />
      <NavItem label="QR" iconName="qr-code-outline" route="/qrscanner" />
      <NavItem
        label="Notifications"
        iconName="notifications-outline"
        route="/notifications"
      />
      <NavItem label="Profile" iconName="person-outline" route="/profile" />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 70,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#111827',
    borderTopWidth: 1,
    borderTopColor: '#1F2937',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default BottomNavigation;
