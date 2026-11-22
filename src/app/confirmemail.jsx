import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { supabase } from '../lib/supabase';

export default function ConfirmEmail() {
  const url = Linking.useURL();
  const [status, setStatus] = useState('Verifying account...');

  useEffect(() => {
    const verifySession = async () => {
      if (url) {
        // Extract access_token & refresh_token from URL hash or query params
        const fragment = url.split('#')[1] || url.split('?')[1] || '';
        const params = new URLSearchParams(fragment);
        const access_token = params.get('access_token');
        const refresh_token = params.get('refresh_token');

        if (access_token && refresh_token) {
          const { error } = await supabase.auth.setSession({
            access_token,
            refresh_token,
          });
          if (error) {
            setStatus(error.message);
            return;
          }
        }
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        router.replace('/dashboard');
      } else {
        setStatus('Email verified! Redirecting to login...');
        setTimeout(() => router.replace('/login'), 1500);
      }
    };

    verifySession();
  }, [url]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#FDBB30" />
      <Text style={styles.text}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    gap: 12,
  },
  text: {
    fontSize: 16,
    color: '#111827',
  },
});
