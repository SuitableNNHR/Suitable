// First Page user sees
// Add imports
import { useEffect, useState } from 'react';
import { Link, Redirect } from 'expo-router';
import { ActivityIndicator, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { supabase } from '../lib/supabase';
import ksuWebp from '../assets/ksu.webp';

export default function Landing() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FDBB30" />
      </View>
    );
  }

  // Already logged in -> redirect to dashboard
  if (session) {
    return <Redirect href="/dashboard" />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header / Top Navigation */}
        <View style={styles.header}>
          <Link href="/" asChild>
            <Pressable style={styles.brandContainer}>
              <Image
                source={require('../assets/owl_logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
              <Text style={styles.brandText}>Suitable</Text>
            </Pressable>
          </Link>

          <View style={styles.navLinks}>
            <Link href="/login" style={styles.navLinkText}>
              Login
            </Link>
            <Link href="/register" asChild>
              <Pressable style={styles.navRegisterButton}>
                <Text style={styles.navRegisterText}>Register</Text>
              </Pressable>
            </Link>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          <Text style={styles.sectionLabel}>KSU CAMPUS COMPANION</Text>
          <Text style={styles.heading}>Connect to Campus Life</Text>
          <Text style={styles.description}>
            Suitable brings campus life closer by helping students discover
            activities, opportunities, events, and connections around Kennesaw
            State University.
          </Text>

          <View style={styles.buttonRow}>
            <Link href="/register" asChild>
              <Pressable style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Get Started</Text>
              </Pressable>
            </Link>

            <Link href="/login" asChild>
              <Pressable style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Sign In</Text>
              </Pressable>
            </Link>
          </View>

          <Image
            source={require('../assets/ksu.webp')}
            style={styles.campusImage}
            resizeMode="cover"
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Suitable • KSU Campus Connection
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'space-between',
    maxWidth: 1000,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 32,
    height: 32,
  },
  brandText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  navLinkText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  navRegisterButton: {
    backgroundColor: '#111827',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  navRegisterText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  mainContent: {
    marginVertical: 24,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#B45309',
    marginBottom: 8,
  },
  heading: {
    fontSize: 32,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4B5563',
    marginBottom: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  primaryButton: {
    backgroundColor: '#FDBB30',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  primaryButtonText: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  secondaryButtonText: {
    color: '#111827',
    fontWeight: '600',
    fontSize: 15,
  },
  campusImage: {
    width: '100%',
    height: 240,
    borderRadius: 12,
  },
  footer: {
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: '#6B7280',
  },
});

