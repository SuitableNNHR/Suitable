// First Page user sees
// Add imports
import 'expo-router/entry';
import { useEffect, useRef, useState } from 'react';
import { Link, Redirect } from 'expo-router';
import { ActivityIndicator, Animated, Image, ImageBackground, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { supabase } from '../lib/supabase';
//import ksuWebp from '../assets/ksu.webp';

export default function Landing() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [blurAmount, setBlurAmount] = useState(0);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    const listener = scrollY.addListener(({ value }) => {
      const nextBlur = Math.min(18, Math.max(0, Math.floor(value / 15)));
      setBlurAmount(nextBlur);
    });

    return () => {
      subscription.unsubscribe();
      scrollY.removeListener(listener);
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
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
      {/* Full-screen background image positioned cleanly in the bottom half, blurring on scroll */}
      <ImageBackground
        source={require('../assets/ksu.webp')}
        style={styles.bgContainer}
        imageStyle={styles.bgImage}
        resizeMode="contain"
        blurRadius={blurAmount}
      >
        {/* Top Navy + Gold + Red Header */}
        <View style={styles.redBar} />
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Image source={require('../assets/owl_logo.png')} style={styles.logo} resizeMode="contain" />
            <Text style={styles.brandText}>Suitable</Text>
          </View>
          <View style={styles.navRow}>
            <Link href="/login" style={styles.loginLink}>Login</Link>
            <Link href="/register" asChild>
              <Pressable style={styles.registerBtn}>
                <Text style={styles.registerBtnText}>Register</Text>
              </Pressable>
            </Link>
          </View>
        </View>

        <Animated.ScrollView
          contentContainerStyle={styles.scrollContent}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
            useNativeDriver: false,
          })}
          scrollEventThrottle={16}
        >
          {/* Top Hero Card */}
          <View style={styles.heroCard}>
            <Text style={styles.eyebrow}>KSU CAMPUS COMPANION</Text>
            <Text style={styles.heading}>Connect to Campus Life</Text>
            <Text style={styles.description}>
              Discover student organizations, campus events, dining menus, and Big Owl Bus routes across Kennesaw and Marietta.
            </Text>

            <View style={styles.buttonRow}>
              <Link href="/register" asChild>
                <Pressable style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Get Started</Text>
                </Pressable>
              </Link>
              <Link href="/login" asChild>
                <Pressable style={styles.secondaryBtn}>
                  <Text style={styles.secondaryBtnText}>Sign In</Text>
                </Pressable>
              </Link>
            </View>
          </View>

          {/* Transparent spacer so the full uncropped campus image shines in the bottom half */}
          <View style={styles.bottomImageWindow} />

          {/* Additional scrollable info cards that glide over the blurred image */}
          <View style={styles.featureCard}>
            <Text style={styles.featureTitle}>Student Organizations & Leadership</Text>
            <Text style={styles.featureBody}>
              Join clubs, track RSVPs, and manage campus events as an officer or president.
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Suitable • KSU Campus Connection</Text>
          </View>
        </Animated.ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#17233C' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#17233C' },
  bgContainer: { flex: 1, backgroundColor: '#F3F4F6' },
  bgImage: {
    width: '100%',
    height: '55%',
    top: undefined, // anchors image to the bottom half of the screen
    bottom: 0,
  },
  redBar: { height: 4, backgroundColor: '#E31837' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#17233C',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 30, height: 30 },
  brandText: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  navRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  loginLink: { color: '#FDBB30', fontWeight: '700', fontSize: 15 },
  registerBtn: { backgroundColor: '#E31837', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  registerBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  scrollContent: { padding: 18, paddingBottom: 40 },
  heroCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: '#E31837', marginBottom: 6 },
  heading: { fontSize: 28, fontWeight: '800', color: '#17233C', marginBottom: 10 },
  description: { fontSize: 15, lineHeight: 22, color: '#374151', marginBottom: 18 },
  buttonRow: { flexDirection: 'row', gap: 12 },
  primaryBtn: { backgroundColor: '#FDBB30', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  primaryBtnText: { color: '#17233C', fontWeight: '800', fontSize: 15 },
  secondaryBtn: { backgroundColor: '#17233C', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  secondaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  bottomImageWindow: { height: 280 },
  featureCard: {
    backgroundColor: 'rgba(23, 35, 60, 0.92)',
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
  },
  featureTitle: { fontSize: 17, fontWeight: '700', color: '#FDBB30', marginBottom: 6 },
  featureBody: { fontSize: 14, color: '#F9FAFB', lineHeight: 20 },
  footer: { alignItems: 'center', paddingVertical: 12 },
  footerText: { fontSize: 12, fontWeight: '700', color: '#17233C', backgroundColor: 'rgba(255,255,255,0.8)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
});