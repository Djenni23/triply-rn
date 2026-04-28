import React from "react";
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TRIPLY_HERO_IMAGE } from "../../lib/triplyTheme";

interface AuthHeroProps {
  onBack: () => void;
}

export default function AuthHero({ onBack }: AuthHeroProps) {
  return (
    <ImageBackground source={{ uri: TRIPLY_HERO_IMAGE }} style={styles.heroImage} resizeMode="cover">
      <View style={styles.heroOverlay} />
      <SafeAreaView edges={["top"]} style={styles.heroSafe}>
        <View style={styles.heroTop}>
          <TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.82}>
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.brand}>Triply</Text>
        </View>

        <View style={styles.heroCopy}>
          <Text style={styles.heroTitle}>Plan your next escape.</Text>
          <Text style={styles.heroSubtitle}>Trips, budgets and checklists ready before takeoff.</Text>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  heroImage: { height: 318, backgroundColor: "#148a84" },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 126, 118, 0.34)",
  },
  heroSafe: { flex: 1, paddingHorizontal: 22, paddingBottom: 42 },
  heroTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backButton: {
    minHeight: 42,
    borderRadius: 16,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.22)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.34)",
  },
  backButtonText: { color: "#ffffff", fontSize: 14, fontWeight: "900" },
  brand: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "900",
    textShadowColor: "rgba(0,0,0,0.24)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  heroCopy: { flex: 1, justifyContent: "flex-end", maxWidth: 300 },
  heroTitle: {
    color: "#ffffff",
    fontSize: 38,
    lineHeight: 43,
    fontWeight: "900",
    letterSpacing: 0,
    marginBottom: 10,
    textShadowColor: "rgba(0,0,0,0.24)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  heroSubtitle: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "700",
    textShadowColor: "rgba(0,0,0,0.22)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
});
