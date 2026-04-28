import React, { useEffect } from "react";
import {
  ActivityIndicator,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../src/contexts/AuthContext";
import { TRIPLY_HERO_IMAGE } from "../src/lib/triplyTheme";

export default function Index() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace("/(app)/trips");
  }, [user, loading, router]);

  function getStarted() {
    router.push({ pathname: "/(auth)/login", params: { mode: "signup" } });
  }

  function signIn() {
    router.push({ pathname: "/(auth)/login", params: { mode: "signin" } });
  }

  if (loading || user) {
    return (
      <SafeAreaView style={styles.loadingSafe}>
        <ActivityIndicator size="large" color="#148a84" />
      </SafeAreaView>
    );
  }

  return (
    <ImageBackground source={{ uri: TRIPLY_HERO_IMAGE }} style={styles.background} resizeMode="cover">
      <StatusBar style="light" />
      <View style={styles.overlay} />
      <SafeAreaView style={styles.safe}>
        <View style={styles.top}>
          <Text style={styles.brand}>Triply</Text>
        </View>

        <View style={styles.hero}>
          <Text style={styles.title}>EXPLORE{"\n"}THE WORLD</Text>
          <TouchableOpacity style={styles.button} onPress={getStarted} activeOpacity={0.88}>
            <Text style={styles.buttonText}>Get started</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.accountLink} onPress={signIn} activeOpacity={0.8}>
          <Text style={styles.accountText}>
            Already have an account? <Text style={styles.accountTextStrong}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: "#148a84" },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 126, 118, 0.34)",
  },
  safe: { flex: 1, paddingHorizontal: 26, paddingBottom: 24 },
  loadingSafe: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e7fbf8",
  },
  top: { paddingTop: 10 },
  brand: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "900",
    textShadowColor: "rgba(0,0,0,0.22)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  hero: { flex: 1, justifyContent: "flex-end", paddingBottom: 74 },
  title: {
    color: "#ffffff",
    fontSize: 55,
    lineHeight: 62,
    fontWeight: "900",
    letterSpacing: 0,
    marginBottom: 28,
    textShadowColor: "rgba(0,0,0,0.24)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
  button: {
    minHeight: 76,
    borderRadius: 22,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#053f3c",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  buttonText: { color: "#148a84", fontSize: 22, fontWeight: "900" },
  accountLink: { alignItems: "center", paddingVertical: 12 },
  accountText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 15,
    fontWeight: "500",
    textShadowColor: "rgba(0,0,0,0.26)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  accountTextStrong: { color: "#ffffff", fontWeight: "900" },
});
