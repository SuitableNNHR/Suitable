// Add imports
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Linking from 'expo-linking';
import { Link, router } from 'expo-router';
import { GraduationCap, LockKeyhole, Mail, User } from 'lucide-react-native';
import { supabase } from '../lib/supabase';

function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const showMessage = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleRegister = async () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();

    try {
      // 1. Create Supabase Auth account
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: Linking.createURL('/confirmemail'),
          data: {
            first_name: cleanFirst,
            last_name: cleanLast,
          },
        },
      });

      if (signUpError) throw signUpError;

      // 2. Sync into public.users (upsert avoids duplicates if DB trigger also runs)
      const { error: profileError } = await supabase.from('users').upsert(
        {
          first_name: cleanFirst,
          last_name: cleanLast,
          email: cleanEmail,
          role: 'student',
        },
        { onConflict: 'email' }
      );

      if (profileError) {
        console.warn('Profile sync warning:', profileError.message);
      }

      // If email confirmation is disabled, session exists immediately -> go to dashboard
      if (data?.session) {
        router.replace('/dashboard');
        return;
      }

      showMessage(
        'Account Created',
        'Check your email to verify your account before logging in.'
      );
      router.replace('/login');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.card}>
            <Link href="/" asChild>
              <Pressable style={styles.brand}>
                <View style={styles.brandIcon}>
                  <GraduationCap size={24} color="#111827" />
                </View>
                <Text style={styles.brandText}>Suitable</Text>
              </Pressable>
            </Link>

            <View style={styles.headingContainer}>
              <Text style={styles.eyebrow}>KSU CAMPUS COMMUNITY</Text>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>
                Join your campus organizations and events.
              </Text>
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>First Name</Text>
            <View style={styles.inputWrap}>
              <User size={18} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder="First name"
                placeholderTextColor="#9CA3AF"
                value={firstName}
                onChangeText={setFirstName}
              />
            </View>

            <Text style={styles.label}>Last Name</Text>
            <View style={styles.inputWrap}>
              <User size={18} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder="Last name"
                placeholderTextColor="#9CA3AF"
                value={lastName}
                onChangeText={setLastName}
              />
            </View>

            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputWrap}>
              <Mail size={18} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder="you@students.kennesaw.edu"
                placeholderTextColor="#9CA3AF"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrap}>
              <LockKeyhole size={18} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder="Create a password"
                placeholderTextColor="#9CA3AF"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <Pressable
              style={[styles.submitButton, loading && styles.disabledButton]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#111827" />
              ) : (
                <Text style={styles.submitButtonText}>Register</Text>
              )}
            </Pressable>

            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Already have an account? </Text>
              <Link href="/login" asChild>
                <Pressable>
                  <Text style={styles.switchLink}>Log In</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
  brandIcon: { backgroundColor: '#FDBB30', padding: 6, borderRadius: 8 },
  brandText: { fontSize: 20, fontWeight: '700', color: '#111827' },
  headingContainer: { marginBottom: 20 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: '#B45309', marginBottom: 4 },
  title: { fontSize: 26, fontWeight: '800', color: '#111827', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#6B7280' },
  errorBox: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FCA5A5', padding: 12, borderRadius: 8, marginBottom: 16 },
  errorText: { color: '#B91C1C', fontSize: 13 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, paddingHorizontal: 12, marginBottom: 14, backgroundColor: '#FFFFFF', height: 46, gap: 10 },
  input: { flex: 1, fontSize: 15, color: '#111827', height: '100%' },
  submitButton: { backgroundColor: '#FDBB30', height: 46, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  disabledButton: { opacity: 0.7 },
  submitButtonText: { color: '#111827', fontWeight: '700', fontSize: 15 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  switchText: { fontSize: 14, color: '#6B7280' },
  switchLink: { fontSize: 14, fontWeight: '700', color: '#111827' },
});

export default RegisterPage;
