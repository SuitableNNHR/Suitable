import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function AppHeader({ title, subtitle, showBack = true, rightElement = null }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.accentStrip} />
      <View style={styles.header}>
        {showBack ? (
          <TouchableOpacity onPress={() => (router.canGoBack() ? router.back() : router.replace('/dashboard'))} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color="#FDBB30" />
          </TouchableOpacity>
        ) : (
          <View style={styles.placeholder} />
        )}

        <View style={styles.titleBox}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
        </View>

        <View style={styles.rightBox}>{rightElement}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { backgroundColor: '#17233C' },
  accentStrip: { height: 4, backgroundColor: '#E31837' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: '#17233C',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: { width: 36 },
  titleBox: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  title: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  subtitle: { fontSize: 12, color: '#FDBB30', marginTop: 2, fontWeight: '600' },
  rightBox: { minWidth: 36, alignItems: 'flex-end' },
});
