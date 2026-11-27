// npx expo install expo-camera
// npx expo install react-native-qrcode-svg react-native-svg
// Add imports
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../components/AppHeader';
import BottomNavigation from '../../components/BottomNavigation';
import { supabase } from '../../lib/supabase';

function QRScanner() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [manualCode, setManualCode] = useState('');

  const processEventCode = async (rawData) => {
    if (processing) return;
    setScanned(true);
    setProcessing(true);
    setIsError(false);
    setStatusMessage('Verifying event check-in...');

    try {
      // Supports QR values like "12" or "event:12"
      const cleaned = String(rawData).replace(/^event:/i, '').trim();
      const eventId = Number(cleaned);

      if (!Number.isInteger(eventId) || eventId <= 0) {
        throw new Error(`Invalid event QR code: "${rawData}"`);
      }

      // 1. Verify event exists in public.events
      const { data: eventRow, error: eventError } = await supabase
        .from('events')
        .select('event_id, event_name')
        .eq('event_id', eventId)
        .single();

      if (eventError || !eventRow) {
        throw new Error('Event not found.');
      }

      // 2. Get current user's integer user_id
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user?.email) {
        throw new Error('You must be logged in to check in.');
      }

      const { data: userRow, error: userError } = await supabase
        .from('users')
        .select('user_id')
        .eq('email', user.email)
        .single();

      if (userError || !userRow) {
        throw new Error('Student profile not found.');
      }

      // 3. Check if RSVP already exists in public.rsvps
      const { data: existingRsvp } = await supabase
        .from('rsvps')
        .select('rsvp_id')
        .eq('user_id', userRow.user_id)
        .eq('event_id', eventId)
        .maybeSingle();

      if (existingRsvp) {
        const { error: updateErr } = await supabase
          .from('rsvps')
          .update({ status: 'Attended' })
          .eq('rsvp_id', existingRsvp.rsvp_id);

        if (updateErr) throw updateErr;
      } else {
        const { error: insertErr } = await supabase.from('rsvps').insert({
          user_id: userRow.user_id,
          event_id: eventId,
          status: 'Attended',
        });

        if (insertErr) throw insertErr;
      }

      setStatusMessage(`Checked in to "${eventRow.event_name}"!`);
    } catch (err) {
      setIsError(true);
      setStatusMessage(err.message || 'Check-in failed.');
    } finally {
      setProcessing(false);
    }
  };

  const resetScanner = () => {
    setScanned(false);
    setStatusMessage('');
    setIsError(false);
    setManualCode('');
  };

  if (!permission) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader
        title="Event QR Check-In"
        subtitle="Scan Event Attendance Code"
      />

      {!permission.granted ? (
        <View style={styles.permissionBox}>
          <Ionicons name="camera-outline" size={48} color="#374151" />
          <Text style={styles.permissionText}>
            Camera access is required to scan event check-in QR codes.
          </Text>
          <Pressable style={styles.primaryBtn} onPress={requestPermission}>
            <Text style={styles.primaryBtnText}>Allow Camera Access</Text>
          </Pressable>

          {/* Fallback manual event ID entry (helpful on desktop/web) */}
          <View style={styles.manualBox}>
            <Text style={styles.manualLabel}>Or enter Event ID manually:</Text>
            <View style={styles.manualRow}>
              <TextInput
                style={styles.manualInput}
                placeholder="e.g. 1"
                keyboardType="numeric"
                value={manualCode}
                onChangeText={setManualCode}
              />
              <Pressable
                style={styles.manualBtn}
                onPress={() => processEventCode(manualCode)}
              >
                <Text style={styles.primaryBtnText}>Check In</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['qr'],
            }}
            onBarcodeScanned={scanned ? undefined : ({ data }) => processEventCode(data)}
          />

          {/* Overlay Frame */}
          <View style={styles.overlay}>
            <View style={styles.scanFrame} />
            <Text style={styles.hintText}>
              Point your camera at the event QR code
            </Text>
          </View>
        </View>
      )}

      {/* Result Banner */}
      {statusMessage ? (
        <View style={[styles.resultCard, isError && styles.errorCard]}>
          <Text style={[styles.resultText, isError && styles.errorText]}>
            {statusMessage}
          </Text>
          {scanned && !processing ? (
            <Pressable style={styles.scanAgainBtn} onPress={resetScanner}>
              <Text style={styles.scanAgainText}>Scan Another</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#111827',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  permissionBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  permissionText: {
    fontSize: 15,
    color: '#4B5563',
    textAlign: 'center',
    marginVertical: 16,
  },
  primaryBtn: {
    backgroundColor: '#FDBB30',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  primaryBtnText: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 15,
  },
  manualBox: {
    width: '100%',
    maxWidth: 340,
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  manualLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  manualRow: {
    flexDirection: 'row',
    gap: 8,
  },
  manualInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 15,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : {}),
  },
  manualBtn: {
    backgroundColor: '#FDBB30',
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 8,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  scanFrame: {
    width: 230,
    height: 230,
    borderWidth: 3,
    borderColor: '#FDBB30',
    borderRadius: 18,
    backgroundColor: 'transparent',
  },
  hintText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 16,
    backgroundColor: 'rgba(17,24,39,0.75)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  resultCard: {
    backgroundColor: '#ECFDF5',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#A7F3D0',
    alignItems: 'center',
    gap: 10,
  },
  errorCard: {
    backgroundColor: '#FEF2F2',
    borderTopColor: '#FCA5A5',
  },
  resultText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#065F46',
    textAlign: 'center',
  },
  errorText: {
    color: '#B91C1C',
  },
  scanAgainBtn: {
    backgroundColor: '#111827',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  scanAgainText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
});

export default QRScanner;